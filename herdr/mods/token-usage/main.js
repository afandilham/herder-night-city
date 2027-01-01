// NIGHT CITY token usage dashboard.
// Data comes read-only from OpenCode's local SQLite session store via collect.js.
import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { exec, home, appHome, theme, checking, window, settings, notify, openOverlay, nextCommand } from "herdr";

const PERIODS = [
  { id: "today", label: "Today", title: "Today" },
  { id: "7d", label: "7 Days", title: "Last 7 days" },
  { id: "30d", label: "30 Days", title: "Last 30 days" },
  { id: "all", label: "All Time", title: "All time" },
];
const REFRESH_MS = 20000;
const UNIT_LABEL = { hour: "hourly", day: "daily", month: "monthly" };

const pad = (n) => String(n).padStart(2, "0");
const fmt = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const fmtCost = (n) => "$" + Number(n || 0).toFixed(4);
const fmtDate = (ts) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const fmtClock = (ts) => {
  const d = new Date(ts);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};
const share = (part, whole) => (whole > 0 ? (part / whole) * 100 : 0);
const pctText = (part, whole) => `${share(part, whole).toFixed(1)}%`;

// One role scale for the whole panel: title 13 > heading 12 > item 12 / body 11.5 > meta 10.5, metric 16.
const dataFont = () => settings().font_family ?? "JetBrains Mono";
const titleText = (el) => el.text_size(13).font_semibold().line_height(1.2);
const headingText = (el) => el.text_size(12).font_semibold().line_height(1.25);
const itemText = (el) => el.text_size(12).line_height(1.35);
const bodyText = (el) => el.text_size(11.5).line_height(1.45);
const metaText = (el) => el.text_size(10.5).line_height(1.4);
const metricText = (el) => el.font_family(dataFont()).text_size(16).font_semibold().line_height(1.15);
// Numerals and timestamps use the terminal face so digits align column to column.
const dataText = (el) => el.font_family(dataFont());

function collectCommand() {
  return {
    script: `${appHome()}/mods/token-usage/collect.js`,
    db: `${home()}/.local/share/opencode/opencode.db`,
  };
}

async function runCollector(args = []) {
  const { script, db } = collectCommand();
  let lastErr = null;
  // Prefer the installed Node (node:sqlite); fall back to Bun (bun:sqlite).
  for (const [cmd, prefix] of [["node", ["--no-warnings"]], ["bun", []]]) {
    try {
      const r = await exec(cmd, [...prefix, script, db, ...args], { timeout: 15000 });
      if (r.code === 0 && r.stdout) return JSON.parse(r.stdout);
      const msg = (r.stderr || r.stdout || `exited ${r.code}`).trim().split(/\r?\n/)[0];
      lastErr = new Error(msg.slice(0, 240));
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("no usable JavaScript runtime (node/bun) found");
}

function errorText(err) {
  const msg = String(err && err.message ? err.message : err);
  if (msg === "no-db") return "OpenCode database not found at ~/.local/share/opencode/opencode.db";
  if (msg === "unsupported-schema") return "Unsupported OpenCode database schema";
  return msg;
}

function totalsLine(t) {
  return `in ${fmt(t.input)} · out ${fmt(t.output)} · reasoning ${fmt(t.reasoning)} · cache read ${fmt(t.cacheRead)} · cache write ${fmt(t.cacheWrite)} · total ${fmt(t.total)}`;
}

export default class TokenUsage extends View {
  init(_props, cx) {
    this.period = "7d";
    this.bucket = null;
    this.selSession = null;
    this.showAllSessions = false;
    this.data = null;
    this.error = null;
    this.loading = false;
    this.clearing = false;
    this.seq = 0;
    this.width = 350;
    this.updatedAt = 0;
    this.alive = true;
    if (checking()) return;
    cx.spawn(async (cx) => this.reload(cx));
    cx.spawn(async (cx) => {
      for (;;) {
        const cmd = await nextCommand();
        if (cmd === "clear") await this.clearUsage(cx);
      }
    });
    cx.timer.every(REFRESH_MS, (cx) => {
      // Skip polling while hidden; the next visible tick catches up.
      if (this.alive && window()?.visible !== false) this.reload(cx);
    });
  }

  async close() {
    this.alive = false;
  }

  async reload(cx) {
    if (this.loading || this.clearing) return;
    this.loading = true;
    const seq = ++this.seq;
    try {
      const out = await runCollector();
      if (seq !== this.seq) return;
      if (!out || out.ok !== true) {
        const code = out && out.code ? out.code : "db-error";
        throw new Error(code === "no-db" || code === "unsupported-schema" ? code : out?.error || "collector failed");
      }
      this.data = out;
      this.error = null;
      this.updatedAt = Date.now();
    } catch (e) {
      if (seq !== this.seq) return;
      this.error = errorText(e);
    }
    this.loading = false;
    if (this.alive && cx) cx.notify();
  }

  confirmClear() {
    openOverlay({
      mod: "confirm",
      kind: "dialog",
      modal: true,
      width: 420,
      height: 200,
      props: {
        title: "Clear token usage?",
        detail:
          "This permanently deletes all recorded token and cost history from the local OpenCode database. " +
          "Chat messages, sessions, settings, and credentials are not deleted. This cannot be undone.",
        command: { name: "token-usage.clear" },
      },
    });
  }

  async clearUsage(cx) {
    if (this.clearing) return;
    this.clearing = true;
    // Invalidate any in-flight reload so old data cannot overwrite the cleared state.
    this.seq++;
    this.loading = false;
    if (this.alive && cx) cx.notify();
    try {
      const out = await runCollector(["--clear"]);
      if (!out || out.ok !== true) {
        const code = out && out.code ? out.code : "db-error";
        throw new Error(code === "no-db" || code === "unsupported-schema" ? code : out?.error || "clear failed");
      }
      this.selSession = null;
      this.bucket = null;
      this.showAllSessions = false;
      this.clearing = false;
      notify({ title: "Token usage cleared", body: `Removed usage history from ${fmt(out.messages)} messages.`, level: "success" });
      await this.reload(cx);
    } catch (e) {
      this.clearing = false;
      notify({ title: "Clear token usage failed", body: errorText(e), level: "error" });
      if (this.alive && cx) cx.notify();
    }
  }

  render(cx) {
    const t = theme();
    const root = v_flex()
      .id("tu-root")
      .size_full()
      .bg(t.background)
      .p(10)
      .gap(8)
      .text_size(11.5)
      .line_height(1.4)
      .overflow_y_scrollbar()
      .on_size_change((size, cx) => {
        const w = Math.round(size.width);
        if (w > 0 && w !== this.width) {
          this.width = w;
          cx.notify();
        }
      });

    root.child(this.renderHeader(t, cx));

    if (!this.data && this.error) {
      root.child(
        v_flex().bg(t.surface).border(1).border_color(t.blocked).rounded(6).p(10).gap(6)
          .child(headingText(div()).text_color(t.blocked).child("Usage data unavailable"))
          .child(bodyText(div()).text_color(t.muted).child(this.error))
          .child(bodyText(div()).id("tu-retry").self_start().px(8).py(4).rounded(5).bg(t.raised).border(1).border_color(t.border)
            .text_color(t.accent).cursor_pointer().hover((s) => s.bg(t.hover))
            .on_click((_e, cx) => this.reload(cx)).child("Retry")),
      );
      return root;
    }
    if (!this.data) {
      root.child(bodyText(div()).text_color(t.muted).child("Loading OpenCode usage..."));
      return root;
    }

    root.child(this.renderPeriods(t, cx));
    if (this.error) {
      root.child(
        h_flex().justify_between().items_center().gap(6).bg(t.surface).border(1).border_color(t.blocked).rounded(5).px(8).py(5)
          .child(bodyText(div()).flex_1().min_w(0).truncate().text_color(t.blocked).child(`Refresh failed: ${this.error} (showing last good data)`))
          .child(bodyText(div()).id("tu-retry-inline").flex_none().text_color(t.accent).cursor_pointer().on_click((_e, cx) => this.reload(cx)).child("Retry")),
      );
    }

    const period = this.data.periods && this.data.periods[this.period];
    if (!period) {
      root.child(bodyText(div()).text_color(t.muted).child("No usage data for this period."));
      return root;
    }

    root.child(this.renderCards(t, period));
    root.child(this.renderComparison(t, period));
    root.child(
      metaText(div()).text_color(t.dim).child(
        period.totals.cost > 0
          ? `Recorded cost: ${fmtCost(period.totals.cost)}`
          : "Cost: unavailable - providers recorded no pricing",
      ),
    );

    if (period.totals.count === 0) {
      root.child(
        v_flex().bg(t.surface).border(1).border_color(t.border).rounded(6).p(10).gap(4)
          .child(headingText(div()).text_color(t.foreground).child("No usage in this period"))
          .child(bodyText(div()).text_color(t.muted).child("No OpenCode assistant messages with token data fall in this range.")),
      );
      root.child(this.renderFooter(t));
      return root;
    }

    root.child(this.renderChart(t, period, cx));
    root.child(this.renderBreakdowns(t, period, cx));
    for (const child of this.renderRecentSessions(t, period, cx)) root.child(child);
    root.child(this.renderFooter(t));
    return root;
  }

  renderHeader(t, cx) {
    const updated = this.updatedAt ? `Updated ${fmtClock(this.updatedAt)}` : this.loading ? "Loading..." : "Not loaded";
    return h_flex().justify_between().items_center().gap(6)
      .child(titleText(div()).flex_1().min_w(0).truncate().text_color(t.accent).child("TOKEN USAGE"))
      .child(metaText(dataText(div())).flex_none().text_color(t.dim).child(updated))
      .child(
        bodyText(div()).id("tu-clear").flex_none().px(7).py(3).rounded(5).bg(t.surface).border(1).border_color(t.blocked)
          .text_color(t.blocked).cursor_pointer().hover((s) => s.bg(t.hover).text_color(t.foreground))
          .tooltip("Permanently delete all recorded token usage history")
          .on_click((_e, _cx) => this.confirmClear()).child("Clear"),
      )
      .child(
        bodyText(div()).id("tu-refresh").flex_none().px(7).py(3).rounded(5).bg(t.surface).border(1).border_color(t.border)
          .text_color(t.muted).cursor_pointer().hover((s) => s.bg(t.hover).text_color(t.foreground))
          .tooltip("Reload usage from the local OpenCode database")
          .on_click((_e, cx) => this.reload(cx)).child(this.loading ? "..." : "Refresh"),
      );
  }

  renderPeriods(t, cx) {
    return h_flex().gap(4).children(
      PERIODS.map((p) => {
        const on = this.period === p.id;
        return bodyText(div()).id(`tu-period-${p.id}`).flex_1().px(8).py(6).rounded(5).items_center()
          .bg(on ? t.selected : t.surface).border(1).border_color(on ? t.accent : t.border)
          .text_color(on ? t.accent : t.muted).when(on, (el) => el.font_semibold()).cursor_pointer()
          .hover((s) => s.bg(on ? t.selected : t.hover))
          .tooltip(p.title)
          .on_click((_e, cx) => {
            if (this.period === p.id) return;
            this.period = p.id;
            this.bucket = null;
            this.showAllSessions = false;
            cx.notify();
          })
          .child(p.label);
      }),
    );
  }

  renderCards(t, period) {
    const totals = period.totals;
    const sessions = new Set(period.sessions.map((s) => s.id)).size;
    const card = (label, value, color, id, tip) =>
      v_flex().flex_1().min_w(0).bg(t.surface).border(1).border_color(t.border).rounded(6).p(8).gap(2)
        .tooltip(tip)
        .child(metaText(div()).text_color(t.muted).child(label))
        .child(metricText(div()).id(id).min_w(0).truncate().text_color(color).child(value));
    return v_flex().gap(6).children([
      h_flex().gap(6).children([
        card("Total tokens", fmt(totals.total), t.accent, "tu-card-total", "Input + Output + Reasoning + Cache read + Cache write"),
        card("Input", fmt(totals.input), t.working, "tu-card-input", "Input tokens across assistant messages in this period"),
      ]),
      h_flex().gap(6).children([
        card("Output", fmt(totals.output), t.accent, "tu-card-output", `Output tokens (reasoning ${fmt(totals.reasoning)} counted separately in total)`),
        card("Cache read", fmt(totals.cacheRead), t.blocked, "tu-card-cache-read", "Cached input tokens read in this period"),
      ]),
      h_flex().gap(6).children([
        card("Cache write", fmt(totals.cacheWrite), t.ansi5, "tu-card-cache-write", "Tokens written to provider cache in this period"),
        card("Total sessions", fmt(sessions), t.foreground, "tu-card-sessions", "Sessions with at least one counted assistant message in this period"),
      ]),
    ]);
  }

  renderComparison(t, period) {
    const cur = period.totals;
    const cmp = period.comparison;
    let text;
    let color = t.dim;
    if (!cmp) {
      text = this.data.firstTs ? `History starts ${fmtDate(this.data.firstTs)}` : "No recorded history";
    } else if (!cmp.sufficient) {
      text = `History starts ${fmtDate(this.data.firstTs)} - previous period incomplete`;
    } else if (cmp.count === 0 || cmp.total === 0) {
      text = "Previous period had no recorded usage";
    } else {
      const diff = cur.total - cmp.total;
      const pct = cmp.pct === null || cmp.pct === undefined ? null : cmp.pct;
      text = pct === null
        ? `${diff >= 0 ? "+" : ""}${fmt(diff)} tokens vs previous (${fmt(cmp.total)})`
        : `${diff >= 0 ? "+" : ""}${pct}% vs previous period (${fmt(cmp.total)} tokens)`;
      color = diff > 0 ? t.done : diff < 0 ? t.blocked : t.muted;
    }
    return h_flex().items_center().gap(4)
      .child(metaText(div()).text_color(t.dim).child("vs prior:"))
      .child(metaText(div()).id("tu-comparison").flex_1().min_w(0).text_color(color).child(text));
  }

  renderChart(t, period, cx) {
    const buckets = period.buckets;
    const max = Math.max(1, ...buckets.map((b) => b.total));
    const chartH = 84;
    const legend = (label, color) =>
      h_flex().items_center().gap(4)
        .child(div().size(7).rounded(2).bg(color))
        .child(bodyText(div()).text_color(t.muted).child(label));
    const seg = (id, value, color) => {
      if (value <= 0) return null;
      const h = Math.max(1, Math.round((value / max) * chartH));
      return div().id(id).w_full().h(h).bg(color);
    };

    const bars = buckets.map((b) => {
      const active = this.bucket === b.key;
      const tip = `${b.key} · Total ${fmt(b.total)} | In ${fmt(b.input)} | Out ${fmt(b.output)} | Reasoning ${fmt(b.reasoning)} | Cache read ${fmt(b.cacheRead)} | Cache write ${fmt(b.cacheWrite)}${b.cost > 0 ? ` | Cost ${fmtCost(b.cost)}` : ""}`;
      const children = [];
      const cache = b.cacheRead + b.cacheWrite;
      const parts = [
        ["cache", cache, t.blocked],
        ["reason", b.reasoning, t.idle],
        ["out", b.output, t.accent],
        ["in", b.input, t.working],
      ];
      for (const [name, value, color] of parts) {
        const s = seg(`tu-seg-${this.period}-${b.key}-${name}`, value, color);
        if (s) children.push(s);
      }
      if (children.length === 0) children.push(div().w_full().h(1).bg(t.border));
      return v_flex().id(`tu-bar-${this.period}-${b.key}`)
        .flex_1().min_w(0).h(chartH + 2).justify_end().overflow_hidden().rounded(2)
        .bg(active ? t.selected : t.background)
        .hover((s) => s.bg(active ? t.selected : t.hover))
        .cursor_pointer()
        .tooltip(tip)
        .on_click((_e, cx) => {
          this.bucket = this.bucket === b.key ? null : b.key;
          cx.notify();
        })
        .children(children);
    });

    const axis = (label, align) =>
      h_flex().flex_1().min_w(0)
        .when(align === "left", (el) => el.justify_start())
        .when(align === "right", (el) => el.justify_end())
        .when(align === "center", (el) => el.justify_center())
        .child(metaText(dataText(div())).text_color(t.dim).child(label));
    const axisLabels = buckets.length
      ? h_flex().gap(0).children([
          axis(buckets[0].label, "left"),
          ...(buckets.length > 2 ? [axis(buckets[Math.floor((buckets.length - 1) / 2)].label, "center")] : []),
          axis(buckets[buckets.length - 1].label, "right"),
        ])
      : div();

    const card = v_flex().bg(t.surface).border(1).border_color(t.border).rounded(6).p(8).gap(6)
      .child(
        h_flex().justify_between().items_center().gap(6)
          .child(headingText(div()).text_color(t.foreground).child(`Usage over time · ${UNIT_LABEL[period.unit] || period.unit}`))
          .child(metaText(div()).text_color(t.dim).child("click a bar to pin")),
      )
      .child(
        h_flex().gap(10).children([
          legend("Input", t.working),
          legend("Output", t.accent),
          legend("Reasoning", t.idle),
          legend("Cache", t.blocked),
        ]),
      )
      .child(h_flex().items_end().gap(1).h(chartH + 2).children(bars))
      .child(axisLabels);

    const pinned = this.bucket ? buckets.find((b) => b.key === this.bucket) : null;
    if (pinned) {
      card.child(
        v_flex().bg(t.canvas).border(1).border_color(t.border).rounded(5).p(7).gap(2)
          .child(
            h_flex().justify_between().items_baseline().gap(6)
              .child(dataText(itemText(div())).font_semibold().text_color(t.accent).child(pinned.key))
              .child(
                h_flex().items_baseline().gap(4)
                  .child(dataText(itemText(div())).font_semibold().text_color(t.foreground).child(fmt(pinned.total)))
                  .child(metaText(div()).text_color(t.muted).child("tokens")),
              ),
          )
          .child(dataText(bodyText(div())).text_color(t.muted).child(`Input ${fmt(pinned.input)} · Output ${fmt(pinned.output)} · Reasoning ${fmt(pinned.reasoning)}`))
          .child(dataText(bodyText(div())).text_color(t.muted).child(`Cache read ${fmt(pinned.cacheRead)} · Cache write ${fmt(pinned.cacheWrite)} · ${fmt(pinned.count)} msgs`))
          .when(pinned.cost > 0, (el) => el.child(bodyText(div()).text_color(t.done).child(`Recorded cost ${fmtCost(pinned.cost)}`))),
      );
    }
    return card;
  }

  renderBreakdowns(t, period, cx) {
    const totals = period.totals;
    const avail = Math.max(80, this.width - 38);
    const box = (title, extra) =>
      v_flex().bg(t.surface).border(1).border_color(t.border).rounded(6).p(8).gap(6)
        .child(
          h_flex().justify_between().items_center().gap(6)
            .child(headingText(div()).text_color(t.foreground).child(title))
            .when(Boolean(extra), (el) => el.child(metaText(div()).text_color(t.dim).child(extra))),
        );
    const bar = (width, color) =>
      div().w_full().h(4).rounded(2).bg(t.border)
        .child(div().h(4).w(Math.max(2, Math.round(width))).rounded(2).bg(color));
    const row = (name, tokens, color, tip) => {
      const pct = share(tokens, totals.total);
      return v_flex().gap(2).when(Boolean(tip), (el) => el.tooltip(tip))
        .child(
          h_flex().justify_between().items_center().gap(6)
            .child(itemText(div()).flex_1().min_w(0).truncate().text_color(t.foreground).child(name))
            .child(dataText(itemText(div())).flex_none().text_color(t.muted).child(`${fmt(tokens)} · ${pct.toFixed(1)}%`)),
        )
        .child(bar(avail * (pct / 100), color));
    };

    const out = [];

    const modelBox = box("By model", `${period.byModel.length} in period`);
    if (period.byModel.length === 0) modelBox.child(bodyText(div()).text_color(t.muted).child("No model data."));
    for (const m of period.byModel) {
      modelBox.child(row(`${m.provider}/${m.model}`, m.total, t.accent, totalsLine(m)));
    }
    out.push(modelBox);

    const providerBox = box("By provider", `${period.byProvider.length} in period`);
    if (period.byProvider.length === 0) providerBox.child(bodyText(div()).text_color(t.muted).child("No provider data."));
    for (const p of period.byProvider) {
      providerBox.child(row(p.provider, p.total, t.working, totalsLine(p)));
    }
    out.push(providerBox);

    const sessionBox = box("By session", `${period.sessions.length} in period`);
    if (period.sessions.length === 0) sessionBox.child(bodyText(div()).text_color(t.muted).child("No session data."));
    const topSessions = period.sessions.slice(0, 8);
    for (const s of topSessions) sessionBox.child(row(s.title || s.id, s.total, t.done, `${s.title || s.id} (${s.id}) · ${totalsLine(s)}`));
    if (period.sessions.length > topSessions.length) {
      sessionBox.child(bodyText(div()).text_color(t.muted).child(`+${period.sessions.length - topSessions.length} more sessions`));
    }
    out.push(sessionBox);

    // Input vs output (reasoning is shown as a separate detail; total includes it).
    const io = totals.input + totals.output;
    const ioBox = box("Input vs output", io > 0 ? `${fmt(io)} input + output tokens` : "none");
    const inW = io > 0 ? Math.round(avail * (totals.input / io)) : 0;
    const outW = io > 0 ? Math.max(0, avail - inW) : 0;
    ioBox.child(
      h_flex().w_full().h(8).rounded(2).overflow_hidden().bg(t.border).children([
        ...(inW > 0 ? [div().h(8).w(inW).bg(t.working)] : []),
        ...(outW > 0 ? [div().h(8).w(outW).bg(t.accent)] : []),
      ]),
    );
    ioBox.child(
      h_flex().gap(10).children([
        h_flex().items_center().gap(4).child(div().size(7).rounded(2).bg(t.working)).child(metaText(div()).text_color(t.muted).child(`Input ${fmt(totals.input)} (${pctText(totals.input, io)})`)),
        h_flex().items_center().gap(4).child(div().size(7).rounded(2).bg(t.accent)).child(metaText(div()).text_color(t.muted).child(`Output ${fmt(totals.output)} (${pctText(totals.output, io)})`)),
      ]),
    );
    ioBox.child(metaText(div()).text_color(t.dim).child(`Reasoning ${fmt(totals.reasoning)} (counted in total)`));
    out.push(ioBox);

    // Cache read vs write.
    const cacheTotal = totals.cacheRead + totals.cacheWrite;
    const cacheBox = box("Cache", `${pctText(cacheTotal, totals.total)} of total tokens`);
    const readW = cacheTotal > 0 ? Math.round(avail * (totals.cacheRead / cacheTotal)) : 0;
    const writeW = cacheTotal > 0 ? Math.max(0, avail - readW) : 0;
    cacheBox.child(
      h_flex().w_full().h(8).rounded(2).overflow_hidden().bg(t.border).children([
        ...(readW > 0 ? [div().h(8).w(readW).bg(t.blocked)] : []),
        ...(writeW > 0 ? [div().h(8).w(writeW).bg(t.ansi5)] : []),
      ]),
    );
    cacheBox.child(
      h_flex().gap(10).children([
        h_flex().items_center().gap(4).child(div().size(7).rounded(2).bg(t.blocked)).child(metaText(div()).text_color(t.muted).child(`Read ${fmt(totals.cacheRead)}`)),
        h_flex().items_center().gap(4).child(div().size(7).rounded(2).bg(t.ansi5)).child(metaText(div()).text_color(t.muted).child(`Write ${fmt(totals.cacheWrite)}`)),
      ]),
    );
    out.push(cacheBox);

    return v_flex().gap(6).children(out);
  }

  renderRecentSessions(t, period, cx) {
    const out = [];
    const sessions = [...period.sessions].sort((a, b) => b.lastTs - a.lastTs);
    out.push(
      h_flex().justify_between().items_center().gap(6)
        .child(headingText(div()).text_color(t.foreground).child("Recent sessions"))
        .child(metaText(div()).text_color(t.dim).child(`${sessions.length} in period · click to inspect`)),
    );
    if (sessions.length === 0) {
      out.push(bodyText(div()).text_color(t.muted).child("No sessions with usage in this period."));
      return out;
    }
    const limit = this.showAllSessions ? sessions.length : Math.min(8, sessions.length);
    for (const s of sessions.slice(0, limit)) {
      const selected = this.selSession === s.id;
      const models = s.models || [];
      const names = models.map((m) => `${m.provider}/${m.model}`);
      const modelLabel = names.length === 0
        ? "unknown model"
        : names.length <= 2 ? names.join(", ") : `${names[0]} +${names.length - 1} more`;
      const totalsInfo = `Total ${fmt(s.total)} · Input ${fmt(s.input)} · Output ${fmt(s.output)} · Reasoning ${fmt(s.reasoning)} · Cache read ${fmt(s.cacheRead)} · Cache write ${fmt(s.cacheWrite)} · ${fmt(s.count)} msgs`;
      out.push(
        v_flex().id(`tu-session-${s.id}`)
          .bg(selected ? t.raised : t.surface).border(1).border_color(selected ? t.accent : t.border).rounded(6).p(7).gap(3)
          .cursor_pointer().hover((el) => el.bg(selected ? t.raised : t.hover))
          .tooltip(totalsInfo)
          .on_click((_e, cx) => {
            this.selSession = selected ? null : s.id;
            cx.notify();
          })
          .child(
            h_flex().justify_between().items_center().gap(6)
              .child(itemText(div()).flex_1().min_w(0).truncate().font_semibold().text_color(t.foreground).child(s.title || s.id))
              .child(dataText(itemText(div())).font_semibold().text_color(t.accent).child(fmt(s.total))),
          )
          .child(
            h_flex().justify_between().items_center().gap(6)
              .child(metaText(div()).flex_1().min_w(0).truncate().text_color(t.muted).child(modelLabel))
              .child(metaText(dataText(div())).flex_none().text_color(t.dim).child(fmtDate(s.lastTs))),
          )
          .child(dataText(metaText(div())).text_color(t.dim).truncate().child(`in ${fmt(s.input)} · out ${fmt(s.output)} · cache ${fmt(s.cacheRead + s.cacheWrite)}`)),
      );
      if (selected) {
        const detail = v_flex().bg(t.canvas).border(1).border_color(t.border).rounded(6).p(8).gap(3)
          .child(metaText(dataText(div())).text_color(t.dim).child(`Session ${s.id}`));
        const kv = (k, v, color) =>
          h_flex().justify_between().items_center().gap(6)
            .child(bodyText(div()).text_color(t.muted).child(k))
            .child(dataText(bodyText(div())).flex_none().text_color(color || t.foreground).child(v));
        detail.child(kv("Input", fmt(s.input), t.working));
        detail.child(kv("Output", fmt(s.output), t.accent));
        detail.child(kv("Reasoning", fmt(s.reasoning), t.idle));
        detail.child(kv("Cache read", fmt(s.cacheRead), t.blocked));
        detail.child(kv("Cache write", fmt(s.cacheWrite), t.ansi5));
        detail.child(kv("Total", fmt(s.total), t.accent));
        detail.child(kv("Messages", fmt(s.count)));
        if (s.cost > 0) detail.child(kv("Recorded cost", fmtCost(s.cost), t.done));
        detail.child(metaText(div()).text_color(t.dim).child(`First ${fmtDate(s.firstTs)} · Last ${fmtDate(s.lastTs)}`));
        if (models.length) {
          detail.child(metaText(div()).font_medium().text_color(t.muted).child("Models in session"));
          for (const m of models) {
            detail.child(
              h_flex().justify_between().items_center().gap(6)
                .child(metaText(div()).flex_1().min_w(0).truncate().text_color(t.muted).child(`${m.provider}/${m.model}`))
                .child(dataText(metaText(div())).flex_none().text_color(t.dim).child(`${fmt(m.total)} · ${fmt(m.count)} msgs`)),
            );
          }
        }
        out.push(detail);
      }
    }
    if (sessions.length > 8) {
      out.push(
        bodyText(div()).id("tu-sessions-toggle").self_center().px(8).py(3).rounded(5).bg(t.surface).border(1).border_color(t.border)
          .text_color(t.accent).cursor_pointer().hover((el) => el.bg(t.hover))
          .on_click((_e, cx) => { this.showAllSessions = !this.showAllSessions; cx.notify(); })
          .child(this.showAllSessions ? "Show fewer" : `Show all ${sessions.length} sessions`),
      );
    }
    return out;
  }

  renderFooter(t) {
    const d = this.data;
    return metaText(div()).text_color(t.dim).child(
      `Source: OpenCode local database · ${fmt(d.messages)} token-bearing messages` +
        (d.missingTokenMessages > 0 ? ` · ${fmt(d.missingTokenMessages)} without token data skipped` : "") +
        ` · ${d.lastTs ? `latest ${fmtDate(d.lastTs)}` : "no messages"}`,
    );
  }
}
