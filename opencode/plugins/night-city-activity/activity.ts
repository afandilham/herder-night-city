// NIGHT CITY v1.1 activity state machine. No runtime imports: pure logic, testable outside OpenCode.

export type ActivityKind =
  | "thinking"
  | "searching"
  | "reading"
  | "editing"
  | "planning"
  | "executing"
  | "tests"
  | "completed"
  | "warning"
  | "failed";

export interface IndicatorDef {
  glyph: string;
  ascii: string;
  frames?: string[];
  asciiFrames?: string[];
  label: string;
  color: string;
}

// Colors are existing NIGHT CITY palette tokens only (docs/DESIGN_SYSTEM.md).
// amber = bright yellow #FFF066, the closest existing palette token to amber.
export const INDICATORS: Record<ActivityKind, IndicatorDef> = {
  thinking: {
    glyph: "\u25C8", ascii: "[~]",
    frames: ["\u25C8", "\u25C7", "\u25C6", "\u25C7"],
    asciiFrames: ["[~]", "[=]", "[-]", "[=]"],
    label: "Thinking", color: "#FCE300",
  },
  searching: { glyph: "\u2315", ascii: "[?]", label: "Searching", color: "#00E5FF" },
  reading: { glyph: "\u25C7", ascii: "[r]", label: "Reading", color: "#00E5FF" },
  editing: { glyph: "\u2318", ascii: "[e]", label: "Editing", color: "#FCE300" },
  planning: { glyph: "\u229E", ascii: "[p]", label: "Planning", color: "#FCE300" },
  executing: { glyph: "\u2699", ascii: "[>]", label: "Executing tools", color: "#FF3DCB" },
  tests: { glyph: "\u25B0", ascii: "[t]", label: "Running tests", color: "#FFF066" },
  completed: { glyph: "\u2713", ascii: "[ok]", label: "Completed", color: "#2EE6A6" },
  warning: { glyph: "\u26A0", ascii: "[!]", label: "Warning", color: "#FFF066" },
  failed: { glyph: "\u2715", ascii: "[x]", label: "Failed", color: "#FF2E63" },
};

export interface ActivityOptions {
  animation: boolean;
  intervalMs: number;
  ascii: boolean;
}

export const DEFAULT_INTERVAL_MS = 160;
export const MIN_INTERVAL_MS = 60;
export const MAX_INTERVAL_MS = 5000;

export function normalizeOptions(raw: unknown): ActivityOptions {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const n = Number(o.intervalMs);
  const intervalMs = Number.isFinite(n) ? Math.min(MAX_INTERVAL_MS, Math.max(MIN_INTERVAL_MS, Math.round(n))) : DEFAULT_INTERVAL_MS;
  return { animation: o.animation !== false, intervalMs, ascii: o.ascii === true };
}

const READ_TOOLS = new Set(["read"]);
const SEARCH_TOOLS = new Set(["grep", "glob", "list", "ls", "websearch", "codesearch", "search"]);
const EDIT_TOOLS = new Set(["edit", "write", "multiedit", "patch", "apply_patch", "applypatch"]);
const PLAN_TOOLS = new Set(["todowrite", "todoread", "todo", "plan", "update_plan", "updateplan"]);
const SHELL_TOOLS = new Set(["shell", "bash"]);

// Heuristic over the real shell command string; it labels a real running tool, it does not invent progress.
const TEST_COMMAND = new RegExp(
  [
    "(?:^|[\\s;&|()])(?:npm|pnpm|yarn|bun)\\s+(?:run\\s+)?test\\b",
    "(?:^|[\\s;&|()])(?:npx|pnpm|yarn|bunx)\\s+(?:jest|vitest|mocha|playwright|cypress)\\b",
    "\\b(?:pytest|py\\.test|jest|vitest|mocha|phpunit|rspec|ctest|tox|nox)\\b",
    "\\b(?:go|cargo|dotnet|mvn|gradle|gradlew|make|just|mix|rake|swift|zig)\\s+test\\b",
    "(?:Invoke-Pester|\\bPester\\b|-File\\s+\\S*test\\S*\\.ps1)",
  ].join("|"),
  "i",
);

export function isTestCommand(command: unknown): boolean {
  return typeof command === "string" && TEST_COMMAND.test(command);
}

export function toolKind(name: string, input?: Record<string, unknown> | null): ActivityKind {
  const n = String(name || "").toLowerCase();
  const inp = input && typeof input === "object" ? input : {};
  if (READ_TOOLS.has(n)) return "reading";
  if (SEARCH_TOOLS.has(n)) return "searching";
  if (EDIT_TOOLS.has(n)) return "editing";
  if (PLAN_TOOLS.has(n)) return "planning";
  if (SHELL_TOOLS.has(n)) return isTestCommand(inp.command ?? inp.cmd ?? inp.script) ? "tests" : "executing";
  if (n === "task") {
    const sub = String(inp.subagent_type ?? inp.agent ?? inp.subagent ?? "").toLowerCase();
    if (sub === "plan" || sub === "planner") return "planning";
  }
  return "executing";
}

type Phase = "busy" | "warning" | "failed" | "completed";

interface SessionState {
  phase: Phase;
  agent: string;
  activeToolId: string | null;
  tools: Map<string, { name: string; kind: ActivityKind }>;
}

function newState(): SessionState {
  return { phase: "busy", agent: "", activeToolId: null, tools: new Map() };
}

// Maps the verified OpenCode 2.6.7 TUI event stream (ctx.data.listen) to a per-session indicator kind.
// Every state comes from a real event; no timers advance state and no progress percentages exist.
export class ActivityTracker {
  private sessions = new Map<string, SessionState>();

  handle(type: string, data: any): void {
    const d = data && typeof data === "object" ? data : {};
    const sid = typeof d.sessionID === "string" ? d.sessionID : "";
    switch (type) {
      case "session.execution.started": {
        if (!sid) return;
        const s = newState();
        s.agent = typeof d.agent === "string" ? d.agent : "";
        this.sessions.set(sid, s);
        return;
      }
      case "session.step.started": {
        if (!sid) return;
        const s = this.ensure(sid);
        // A failed tool stays visible while the model reacts to it; new work clears other terminal phases.
        if (s.phase !== "failed") s.phase = "busy";
        if (typeof d.agent === "string" && d.agent) s.agent = d.agent;
        return;
      }
      case "session.reasoning.started":
      case "session.reasoning.ended":
      case "session.text.started":
      case "session.text.delta":
      case "session.text.ended":
      case "session.step.first-token":
      case "session.step.streamed":
      case "session.step.ended": {
        if (!sid) return;
        const s = this.sessions.get(sid);
        if (!s) return;
        if (s.phase === "warning" || s.phase === "completed") s.phase = "busy";
        return;
      }
      case "session.tool.input.started": {
        if (!sid || !d.id) return;
        const s = this.ensure(sid);
        const name = String(d.name || "");
        s.phase = "busy";
        s.tools.set(d.id, { name, kind: toolKind(name) });
        s.activeToolId = d.id;
        return;
      }
      case "session.tool.called": {
        if (!sid || !d.id) return;
        const s = this.ensure(sid);
        const known = s.tools.get(d.id);
        const name = known ? known.name : String(d.name || "");
        if (!name) return;
        s.phase = "busy";
        s.tools.set(d.id, { name, kind: toolKind(name, d.input) });
        s.activeToolId = d.id;
        return;
      }
      case "session.tool.progress":
        return;
      case "session.tool.success": {
        if (!sid || !d.id) return;
        const s = this.sessions.get(sid);
        if (!s) return;
        s.tools.delete(d.id);
        if (s.activeToolId === d.id) s.activeToolId = lastKey(s.tools);
        return;
      }
      case "session.tool.failed": {
        if (!sid || !d.id) return;
        const s = this.sessions.get(sid);
        if (!s) return;
        s.tools.delete(d.id);
        if (s.activeToolId === d.id) s.activeToolId = lastKey(s.tools);
        const err = d.error || {};
        const interrupted =
          d.metadata?.interrupted === true ||
          err.type === "aborted" ||
          /interrupted by the user|\baborted\b/i.test(String(err.message || ""));
        if (interrupted) {
          // Cancellation: stop immediately; do not flash Failed for a user interrupt.
          this.sessions.delete(sid);
        } else {
          s.phase = "failed";
          s.activeToolId = null;
          s.tools.clear();
        }
        return;
      }
      case "session.step.failed": {
        if (!sid) return;
        const s = this.sessions.get(sid);
        if (!s) return;
        if (d.error?.type === "aborted") {
          this.sessions.delete(sid);
        } else {
          s.phase = "failed";
          s.activeToolId = null;
          s.tools.clear();
        }
        return;
      }
      case "session.retry.scheduled": {
        if (!sid) return;
        const s = this.ensure(sid);
        s.phase = "warning";
        return;
      }
      case "session.execution.succeeded": {
        if (!sid) return;
        const s = this.ensure(sid);
        s.phase = "completed";
        s.activeToolId = null;
        s.tools.clear();
        return;
      }
      case "session.execution.failed": {
        if (!sid) return;
        const s = this.ensure(sid);
        s.phase = "failed";
        s.activeToolId = null;
        s.tools.clear();
        return;
      }
      case "session.execution.interrupted": {
        if (sid) this.sessions.delete(sid);
        return;
      }
      case "session.error": {
        const esid = sid || (typeof d.session?.id === "string" ? d.session.id : "");
        if (!esid) return;
        const s = this.ensure(esid);
        s.phase = "failed";
        s.activeToolId = null;
        s.tools.clear();
        return;
      }
      case "session.idle": {
        if (sid) this.settleIdle(sid);
        return;
      }
      case "session.status": {
        if (sid && (d.status?.type === "idle" || d.status === "idle")) this.settleIdle(sid);
        return;
      }
      default:
        return;
    }
  }

  kind(sessionID: string | undefined | null): ActivityKind | null {
    if (!sessionID) return null;
    const s = this.sessions.get(sessionID);
    if (!s) return null;
    if (s.phase !== "busy") return s.phase;
    if (s.activeToolId) {
      const t = s.tools.get(s.activeToolId);
      if (t) return t.kind;
    }
    return s.agent === "plan" ? "planning" : "thinking";
  }

  hasThinking(): boolean {
    for (const sid of this.sessions.keys()) {
      if (this.kind(sid) === "thinking") return true;
    }
    return false;
  }

  private ensure(sid: string): SessionState {
    let s = this.sessions.get(sid);
    if (!s) {
      s = newState();
      this.sessions.set(sid, s);
    }
    return s;
  }

  // Safety net: if an idle signal arrives with no terminal event, never leave an in-progress indicator active.
  private settleIdle(sid: string): void {
    const s = this.sessions.get(sid);
    if (!s) return;
    if (s.phase === "busy" || s.phase === "warning") this.sessions.delete(sid);
  }
}

function lastKey(map: Map<string, unknown>): string | null {
  let last: string | null = null;
  for (const k of map.keys()) last = k;
  return last;
}
