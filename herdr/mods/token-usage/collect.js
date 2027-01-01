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

function openWriteDb(dbPath) {
  let DatabaseSync;
  try {
    ({ DatabaseSync } = require("node:sqlite"));
  } catch (_) {
    DatabaseSync = null;
  }
  if (DatabaseSync) {
    const db = new DatabaseSync(dbPath);
    return {
      all: (sql) => db.prepare(sql).all(),
      run: (sql) => db.prepare(sql).run(),
      exec: (sql) => db.exec(sql),
      close: () => db.close(),
    };
  }
  const { Database } = require("bun:sqlite");
  const db = new Database(dbPath);
  return {
    all: (sql) => db.query(sql).all(),
    run: (sql) => db.run(sql),
    exec: (sql) => db.exec(sql),
    close: () => db.close(),
  };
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

// Removes token/cost usage fields without deleting messages, sessions, or other data.
// Runs in one transaction so a failure leaves the database unchanged.
function clearStorage(db) {
  const tables = new Set(db.all("select name from sqlite_master where type='table'").map((r) => r.name));
  if (!tables.has("session_v2") || !tables.has("session_message")) {
    const e = new Error("Unsupported OpenCode storage schema (expected session_v2/session_message)");
    e.code = "unsupported-schema";
    throw e;
  }
  const clearJson = (table) => {
    if (!tables.has(table)) return 0;
    const r = db.run(
      `update ${table} set data = json_remove(data,'$.tokens','$.cost')
       where json_valid(data) and (json_extract(data,'$.tokens') is not null or json_extract(data,'$.cost') is not null)`,
    );
    return Number(r.changes || 0);
  };
  const clearSessionTotals = (table) => {
    if (!tables.has(table)) return 0;
    const r = db.run(
      `update ${table} set cost=0, tokens_input=0, tokens_output=0, tokens_reasoning=0,
        tokens_cache_read=0, tokens_cache_write=0
       where coalesce(cost,0)<>0 or coalesce(tokens_input,0)<>0 or coalesce(tokens_output,0)<>0
        or coalesce(tokens_reasoning,0)<>0 or coalesce(tokens_cache_read,0)<>0 or coalesce(tokens_cache_write,0)<>0`,
    );
    return Number(r.changes || 0);
  };
  db.exec("BEGIN IMMEDIATE");
  try {
    const counts = {
      messages: clearJson("session_message"),
      legacyMessages: clearJson("message"),
      parts: clearJson("part"),
      sessionParts: clearJson("session_part"),
      sessions: clearSessionTotals("session_v2"),
      legacySessions: clearSessionTotals("session"),
    };
    db.exec("COMMIT");
    return counts;
  } catch (e) {
    try { db.exec("ROLLBACK"); } catch (_) {}
    throw e;
  }
}

function clearTokenUsage(dbPath) {
  const db = openWriteDb(dbPath);
  try {
    db.exec("PRAGMA busy_timeout = 5000");
    return clearStorage(db);
  } finally {
    db.close();
  }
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

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tu-clear-test-"));
  const dbPath = path.join(dir, "opencode.db");
  try {
    const db = openWriteDb(dbPath);
    try {
      db.exec(`
        create table session_v2 (id text primary key, title text, cost real, tokens_input int, tokens_output int,
          tokens_reasoning int, tokens_cache_read int, tokens_cache_write int);
        create table session_message (id text primary key, session_id text, type text, time_created int, data text);
        create table message (id text primary key, data text);
        create table part (id text primary key, data text);
        create table session_part (message_id text, data text);
        create table session (id text primary key, cost real, tokens_input int, tokens_output int,
          tokens_reasoning int, tokens_cache_read int, tokens_cache_write int);
        create table kv (key text primary key, value text);
        insert into session_v2 values ('s1','Keep title',1.25,10,20,30,40,50),('s2','Untouched',0,0,0,0,0,0);
        insert into session_message values
          ('m1','s1','assistant',1,'{"content":"keep me","tokens":{"input":10,"output":20},"cost":1.25}'),
          ('m2','s1','user',2,'{"content":"user message"}'),
          ('m3','s1','assistant',3,'{"content":"no usage"}');
        insert into message values ('lm1','{"role":"assistant","tokens":{"input":5},"cost":0.5}');
        insert into part values ('prt1','{"type":"step-finish","reason":"stop","tokens":{"input":5},"cost":0.5}');
        insert into session_part values ('lm1','{"tokens":{"input":5},"cost":0.5}');
        insert into session values ('ls1',0.5,5,0,0,0,0);
        insert into kv values ('keep','value');
      `);
      const counts = clearStorage(db);
      assert(counts.messages === 1 && counts.legacyMessages === 1 && counts.parts === 1, "clear row counts");
      assert(counts.sessionParts === 1 && counts.sessions === 1 && counts.legacySessions === 1, "clear session counts");
      const m1 = JSON.parse(db.all("select data from session_message where id='m1'")[0].data);
      const m2 = db.all("select data from session_message where id='m2'")[0].data;
      const m3 = db.all("select data from session_message where id='m3'")[0].data;
      assert(m1.content === "keep me" && !m1.tokens && !("cost" in m1), "message content kept, usage removed");
      assert(m2 === '{"content":"user message"}', "user message untouched");
      assert(m3 === '{"content":"no usage"}', "usage-free assistant untouched");
      const prt = JSON.parse(db.all("select data from part where id='prt1'")[0].data);
      assert(prt.type === "step-finish" && prt.reason === "stop" && !prt.tokens && !("cost" in prt), "part metadata kept");
      const s1 = db.all("select * from session_v2 where id='s1'")[0];
      const s2 = db.all("select * from session_v2 where id='s2'")[0];
      assert(s1.title === "Keep title" && s1.cost === 0 && s1.tokens_input === 0 && s1.tokens_cache_write === 0, "session totals zeroed");
      assert(s2.title === "Untouched", "usage-free session untouched");
      assert(db.all("select value from kv where key='keep'")[0].value === "value", "unrelated table untouched");
      assert(db.all("select count(*) c from session_message where json_valid(data) and json_extract(data,'$.tokens') is not null")[0].c === 0, "no tokens remain");
    } finally {
      db.close();
    }
    const check = openDb(dbPath);
    try {
      assert(check.all("select count(*) c from session where tokens_input=0 and cost=0")[0].c === 1, "legacy session totals zeroed");
    } finally {
      check.close();
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log("collect.js self-test passed");
}

function main() {
  if (process.argv.includes("--self-test")) return selfTest();
  const args = process.argv.slice(2);
  const clear = args.includes("--clear");
  const dbPath = args.find((a) => !a.startsWith("--")) || path.join(os.homedir(), ".local/share/opencode/opencode.db");
  let out;
  try {
    if (!fs.existsSync(dbPath)) {
      out = { ok: false, code: "no-db", error: "OpenCode database not found" };
    } else if (clear) {
      out = { ok: true, cleared: true, ...clearTokenUsage(dbPath) };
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
module.exports = { summarize, readStorage, openDb, clearStorage, clearTokenUsage, selfTest };
