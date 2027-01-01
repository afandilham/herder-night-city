// NIGHT CITY token usage collector.
// Reads OpenCode's local session database read-only and prints aggregated usage JSON.
// Usage: node --no-warnings collect.js [opencode.db]   (or: bun collect.js [opencode.db])
// Canonical record: session_message rows with type='assistant' and a tokens object.
// Their sums match `opencode stats --all` (compaction/synthetic rows are not billable steps).
"use strict";

const path = require("path");
const os = require("os");
const fs = require("fs");

const DAY = 86400000;
const pad = (n) => String(n).padStart(2, "0");
const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const blank = () => ({ input: 0, output: 0, reasoning: 0, cacheRead: 0, cacheWrite: 0, cost: 0, count: 0, total: 0 });
const add = (t, m) => {
  t.input += m.input;
  t.output += m.output;
  t.reasoning += m.reasoning;
  t.cacheRead += m.cacheRead;
  t.cacheWrite += m.cacheWrite;
  t.cost += m.cost;
  t.count += 1;
  t.total += m.total;
};
const dayStart = (ts) => {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};
const addDays = (ts, n) => {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime();
};
const dateKey = (ts) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

function openDb(dbPath) {
  let DatabaseSync;
  try {
    ({ DatabaseSync } = require("node:sqlite"));
  } catch (_) {
    DatabaseSync = null;
  }
  if (DatabaseSync) {
    const db = new DatabaseSync(dbPath, { readOnly: true });
    return { all: (sql) => db.prepare(sql).all(), close: () => db.close() };
  }
  const { Database } = require("bun:sqlite");
  const db = new Database(dbPath, { readonly: true });
  return { all: (sql) => db.query(sql).all(), close: () => db.close() };
}

function readStorage(db) {
  const tables = new Set(db.all("select name from sqlite_master where type='table'").map((r) => r.name));
  if (!tables.has("session_v2") || !tables.has("session_message")) {
    const e = new Error("Unsupported OpenCode storage schema (expected session_v2/session_message)");
    e.code = "unsupported-schema";
    throw e;
  }
  const titles = new Map();
  for (const s of db.all("select id, title from session_v2")) titles.set(s.id, s.title || s.id);
  const msgs = db.all(
    `select m.session_id as sid, m.time_created as ts,
      coalesce(json_extract(m.data,'$.model.providerID'), json_extract(s.model,'$.providerID'), 'unknown') as provider,
      coalesce(json_extract(m.data,'$.model.id'), json_extract(s.model,'$.id'), 'unknown') as model,
      coalesce(json_extract(m.data,'$.tokens.input'),0) as input,
      coalesce(json_extract(m.data,'$.tokens.output'),0) as output,
      coalesce(json_extract(m.data,'$.tokens.reasoning'),0) as reasoning,
      coalesce(json_extract(m.data,'$.tokens.cache.read'),0) as cacheRead,
      coalesce(json_extract(m.data,'$.tokens.cache.write'),0) as cacheWrite,
      coalesce(json_extract(m.data,'$.cost'),0) as cost
     from session_message m left join session_v2 s on s.id = m.session_id
     where m.type='assistant' and json_valid(m.data) and json_extract(m.data,'$.tokens') is not null
     order by m.time_created asc`,
  );
  const missing = db.all(
    "select count(*) as c from session_message where type='assistant' and (not json_valid(data) or json_extract(data,'$.tokens') is null)",
  )[0].c;
  return {
    titles,
    missing: num(missing),
    messages: msgs.map((r) => {
      const input = num(r.input), output = num(r.output), reasoning = num(r.reasoning);
      const cacheRead = num(r.cacheRead), cacheWrite = num(r.cacheWrite);
      return {
        sid: String(r.sid), ts: num(r.ts), provider: String(r.provider || "unknown"), model: String(r.model || "unknown"),
        input, output, reasoning, cacheRead, cacheWrite, cost: num(r.cost),
        total: input + output + reasoning + cacheRead + cacheWrite,
      };
    }),
  };
}

function clean(t, extra) {
  const { input, output, reasoning, cacheRead, cacheWrite, cost, count, total } = t;
  return { ...extra, input, output, reasoning, cacheRead, cacheWrite, cost, count, total };
}

function aggregate(msgs, titles) {
  const totals = blank();
  const models = new Map();
  const providers = new Map();
  const sessions = new Map();
  for (const m of msgs) {
    add(totals, m);
    const mk = `${m.provider}/${m.model}`;
    if (!models.has(mk)) models.set(mk, { t: blank(), provider: m.provider, model: m.model });
    add(models.get(mk).t, m);
    if (!providers.has(m.provider)) providers.set(m.provider, { t: blank(), provider: m.provider });
    add(providers.get(m.provider).t, m);
    let s = sessions.get(m.sid);
    if (!s) {
      s = { t: blank(), id: m.sid, title: titles.get(m.sid) || m.sid, firstTs: m.ts, lastTs: m.ts, models: new Map() };
      sessions.set(m.sid, s);
    }
    add(s.t, m);
    if (m.ts < s.firstTs) s.firstTs = m.ts;
    if (m.ts > s.lastTs) s.lastTs = m.ts;
    if (!s.models.has(mk)) s.models.set(mk, { t: blank(), provider: m.provider, model: m.model });
    add(s.models.get(mk).t, m);
  }
  const byTotal = (a, b) => b.total - a.total;
  const sessionList = [...sessions.values()].map((s) => ({
    ...clean(s.t, { id: s.id, title: s.title, firstTs: s.firstTs, lastTs: s.lastTs }),
    models: [...s.models.values()].map((x) => clean(x.t, { provider: x.provider, model: x.model })).sort(byTotal),
  })).sort(byTotal);
  return {
    totals: clean(totals, {}),
    byModel: [...models.values()].map((x) => clean(x.t, { provider: x.provider, model: x.model })).sort(byTotal),
    byProvider: [...providers.values()].map((x) => clean(x.t, { provider: x.provider })).sort(byTotal),
    sessions: sessionList,
  };
}

const inRange = (m, from, to, inclusive) => m.ts >= from && (inclusive ? m.ts <= to : m.ts < to);

function bucketsFor(period, def, now, firstTs, msgs) {
  const buckets = new Map();
  const get = (key, label) => {
    if (!buckets.has(key)) buckets.set(key, clean(blank(), { key, label }));
    return buckets.get(key);
  };
  let unit;
  if (period === "today") {
    unit = "hour";
    for (let h = 0; h < 24; h++) get(`${pad(h)}:00`, `${pad(h)}:00`);
    for (const m of msgs) add(get(`${pad(new Date(m.ts).getHours())}:00`), m);
  } else if (period === "7d" || period === "30d" || !firstTs || addDays(dayStart(firstTs), 90) >= def.to) {
    unit = "day";
    const start = period === "all" ? dayStart(firstTs || def.to) : def.from;
    for (let d = start; d <= dayStart(def.to); d = addDays(d, 1)) {
      const k = dateKey(d);
      get(k, k.slice(5));
    }
    for (const m of msgs) add(get(dateKey(m.ts), ""), m);
  } else {
    unit = "month";
    const start = new Date(firstTs), end = new Date(def.to);
    for (let y = start.getFullYear(), mo = start.getMonth(); y < end.getFullYear() || (y === end.getFullYear() && mo <= end.getMonth()); ) {
      const k = `${y}-${pad(mo + 1)}`;
      get(k, k);
      mo++;
      if (mo > 11) { mo = 0; y++; }
    }
    for (const m of msgs) {
      const d = new Date(m.ts);
      add(get(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`, ""), m);
    }
  }
  const list = [...buckets.values()].map((b) => {
    if (b.label === "") b.label = unit === "day" ? b.key.slice(5) : b.key;
    return b;
  });
  return { unit, buckets: list };
}

function summarize(raw, now) {
  const msgs = raw.messages || [];
  const titles = raw.titles || new Map();
  const firstTs = msgs.length ? msgs[0].ts : null;
  const lastTs = msgs.length ? msgs[msgs.length - 1].ts : null;
  const today = dayStart(now);
  const defs = {
    today: { label: "Today", from: today, to: now, prevFrom: today - DAY, prevTo: now - DAY },
    "7d": { label: "Last 7 days", from: addDays(today, -6), to: now, prevFrom: addDays(today, -13), prevTo: addDays(today, -6) },
    "30d": { label: "Last 30 days", from: addDays(today, -29), to: now, prevFrom: addDays(today, -59), prevTo: addDays(today, -29) },
    all: { label: "All time", from: 0, to: now, prevFrom: null, prevTo: null },
  };
  const periods = {};
  for (const [id, def] of Object.entries(defs)) {
    const inWindow = msgs.filter((m) => inRange(m, def.from, def.to, true));
    const agg = aggregate(inWindow, titles);
    let comparison = null;
    if (def.prevFrom != null) {
      const prevMsgs = msgs.filter((m) => inRange(m, def.prevFrom, def.prevTo, false));
      const prev = aggregate(prevMsgs, titles).totals;
      const sufficient = firstTs !== null && firstTs <= def.prevFrom;
      comparison = {
        sufficient,
        count: prev.count,
        total: prev.total,
        pct: sufficient && prev.total > 0 ? Math.round(((agg.totals.total - prev.total) / prev.total) * 100) : null,
      };
    }
    const { unit, buckets } = bucketsFor(id, def, now, firstTs, inWindow);
    periods[id] = {
      label: def.label,
      from: def.from,
      to: def.to,
      unit,
      totals: agg.totals,
      comparison,
      buckets,
      byModel: agg.byModel,
      byProvider: agg.byProvider,
      sessions: agg.sessions,
    };
  }
  return {
    generatedAt: now,
    firstTs,
    lastTs,
    messages: msgs.length,
    missingTokenMessages: raw.missing || 0,
    periods,
  };
}

function selfTest() {
  const assert = (ok, msg) => { if (!ok) throw new Error("self-test failed: " + msg); };
  const now = new Date(2026, 11, 31, 10, 0, 0).getTime();
  const at = (daysAgo, hour) => {
    const d = new Date(now);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - daysAgo, hour, 0, 0).getTime();
  };
  const mk = (sid, ts, input, output, reasoning, cacheRead, cacheWrite, cost = 0) => ({
    sid, ts, provider: "p", model: "m", input, output, reasoning, cacheRead, cacheWrite, cost,
    total: input + output + reasoning + cacheRead + cacheWrite,
  });
  const messages = [
    mk("s1", at(20, 9), 100, 20, 0, 0, 0),
    mk("s2", at(10, 9), 60, 40, 5, 15, 0),
    mk("s1", at(1, 9), 4, 1, 0, 2, 0),
    mk("s2", at(0, 9), 10, 2, 1, 5, 0, 0.25),
  ];
  const res = summarize({ messages, titles: new Map([["s1", "One"], ["s2", "Two"]]), missing: 3 }, now);
  const today = res.periods.today;
  assert(today.totals.input === 10 && today.totals.output === 2 && today.totals.total === 18, "today totals");
  assert(today.totals.count === 1 && today.totals.cost === 0.25, "today count/cost");
  assert(today.buckets.length === 24, "today hourly buckets");
  assert(today.comparison.sufficient === true && today.comparison.total === 7 && today.comparison.pct === 157, "today comparison");
  const week = res.periods["7d"];
  assert(week.buckets.length === 7, "7d daily buckets");
  assert(week.buckets.reduce((s, b) => s + b.total, 0) === week.totals.total, "chart equals summary");
  assert(week.byModel.reduce((s, b) => s + b.total, 0) === week.totals.total, "model breakdown");
  assert(week.byProvider.reduce((s, b) => s + b.total, 0) === week.totals.total, "provider breakdown");
  assert(week.sessions.reduce((s, b) => s + b.total, 0) === week.totals.total, "session breakdown");
  assert(week.comparison.sufficient === true && week.comparison.count === 1 && week.comparison.total === 120, "7d comparison sufficient");
  const month = res.periods["30d"];
  assert(month.totals.total === 265, "30d totals");
  assert(month.comparison.sufficient === false, "30d comparison insufficient");
  const all = res.periods.all;
  assert(all.totals.total === 265 && all.comparison === null, "all totals");
  assert(all.buckets.reduce((s, b) => s + b.total, 0) === all.totals.total, "all chart equals summary");
  assert(res.missingTokenMessages === 3, "missing count");
  console.log("collect.js self-test passed");
}

function main() {
  if (process.argv.includes("--self-test")) return selfTest();
  const dbPath = process.argv[2] || path.join(os.homedir(), ".local/share/opencode/opencode.db");
  let out;
  try {
    if (!fs.existsSync(dbPath)) {
      out = { ok: false, code: "no-db", error: "OpenCode database not found" };
    } else {
      const db = openDb(dbPath);
      try {
        out = { ok: true, ...summarize(readStorage(db), Date.now()) };
      } finally {
        db.close();
      }
    }
  } catch (e) {
    out = { ok: false, code: e && e.code ? e.code : "db-error", error: String(e && e.message ? e.message : e) };
  }
  process.stdout.write(JSON.stringify(out));
}

if (require.main === module) main();
module.exports = { summarize, readStorage, openDb, selfTest };
