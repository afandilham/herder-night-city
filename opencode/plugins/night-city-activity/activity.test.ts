// Self-check for the NIGHT CITY activity state machine. Run: bun run opencode/plugins/night-city-activity/activity.test.ts
import assert from "node:assert/strict";
import {
  ActivityTracker, INDICATORS, normalizeOptions, toolKind, isTestCommand,
  DEFAULT_INTERVAL_MS, MIN_INTERVAL_MS, MAX_INTERVAL_MS,
} from "./activity.ts";

const S = "ses_test";
const t = new ActivityTracker();
let passed = 0;
function check(name: string, fn: () => void) {
  fn();
  passed++;
  console.log("ok " + name);
}

check("palette tokens are NIGHT CITY colors", () => {
  const allowed = new Set(["#FCE300", "#00E5FF", "#FF3DCB", "#FFF066", "#2EE6A6", "#FF2E63"]);
  for (const def of Object.values(INDICATORS)) assert.ok(allowed.has(def.color), def.color);
});

check("required glyphs and labels", () => {
  assert.equal(INDICATORS.thinking.glyph, "\u25C8");
  assert.equal(INDICATORS.searching.glyph, "\u2315");
  assert.equal(INDICATORS.reading.glyph, "\u25C7");
  assert.equal(INDICATORS.editing.glyph, "\u2318");
  assert.equal(INDICATORS.planning.glyph, "\u229E");
  assert.equal(INDICATORS.executing.glyph, "\u2699");
  assert.equal(INDICATORS.tests.glyph, "\u25B0");
  assert.equal(INDICATORS.completed.glyph, "\u2713");
  assert.equal(INDICATORS.warning.glyph, "\u26A0");
  assert.equal(INDICATORS.failed.glyph, "\u2715");
  assert.equal(INDICATORS.tests.label, "Running tests");
  assert.equal(INDICATORS.executing.label, "Executing tools");
  for (const def of Object.values(INDICATORS)) {
    assert.ok(/^[\x20-\x7E]+$/.test(def.ascii), "ascii fallback is printable ASCII: " + def.ascii);
  }
});

check("options: defaults, disable animation, clamp speed", () => {
  assert.deepEqual(normalizeOptions(undefined), { animation: true, intervalMs: DEFAULT_INTERVAL_MS, ascii: false });
  assert.equal(normalizeOptions({ animation: false }).animation, false);
  assert.equal(normalizeOptions({ intervalMs: 10 }).intervalMs, MIN_INTERVAL_MS);
  assert.equal(normalizeOptions({ intervalMs: 99999 }).intervalMs, MAX_INTERVAL_MS);
  assert.equal(normalizeOptions({ intervalMs: "abc" }).intervalMs, DEFAULT_INTERVAL_MS);
  assert.equal(normalizeOptions({ ascii: true }).ascii, true);
});

check("tool mapping", () => {
  assert.equal(toolKind("read"), "reading");
  assert.equal(toolKind("glob"), "searching");
  assert.equal(toolKind("grep"), "searching");
  assert.equal(toolKind("edit"), "editing");
  assert.equal(toolKind("write"), "editing");
  assert.equal(toolKind("apply_patch"), "editing");
  assert.equal(toolKind("todowrite"), "planning");
  assert.equal(toolKind("shell", { command: "Get-ChildItem" }), "executing");
  assert.equal(toolKind("shell", { command: "npm test" }), "tests");
  assert.equal(toolKind("shell", { command: "bun test" }), "tests");
  assert.equal(toolKind("shell", { command: "pytest -q" }), "tests");
  assert.equal(toolKind("shell", { command: "cargo test" }), "tests");
  assert.equal(toolKind("bash", { command: "pnpm run test" }), "tests");
  assert.equal(toolKind("task", { subagent_type: "plan" }), "planning");
  assert.equal(toolKind("execute"), "executing");
  assert.equal(toolKind("unknown_tool"), "executing");
  assert.equal(isTestCommand("echo pytest"), true); // heuristic match; documented limitation
  assert.equal(isTestCommand("echo hello"), false);
});

check("read flow: thinking -> reading -> thinking -> completed", () => {
  const tr = new ActivityTracker();
  assert.equal(tr.kind(S), null);
  tr.handle("session.execution.started", { sessionID: S });
  assert.equal(tr.kind(S), "thinking");
  assert.equal(tr.hasThinking(), true);
  tr.handle("session.reasoning.started", { sessionID: S });
  assert.equal(tr.kind(S), "thinking");
  tr.handle("session.tool.input.started", { sessionID: S, id: "c1", name: "read" });
  assert.equal(tr.kind(S), "reading");
  assert.equal(tr.hasThinking(), false);
  tr.handle("session.tool.called", { sessionID: S, id: "c1", input: { path: "a.txt" } });
  assert.equal(tr.kind(S), "reading");
  tr.handle("session.tool.success", { sessionID: S, id: "c1" });
  assert.equal(tr.kind(S), "thinking");
  tr.handle("session.execution.succeeded", { sessionID: S });
  assert.equal(tr.kind(S), "completed");
  assert.equal(tr.hasThinking(), false);
});

check("search/edit/execute/tests flow", () => {
  const tr = new ActivityTracker();
  tr.handle("session.execution.started", { sessionID: S });
  tr.handle("session.tool.input.started", { sessionID: S, id: "g", name: "glob" });
  assert.equal(tr.kind(S), "searching");
  tr.handle("session.tool.success", { sessionID: S, id: "g" });
  tr.handle("session.tool.input.started", { sessionID: S, id: "e", name: "edit" });
  assert.equal(tr.kind(S), "editing");
  tr.handle("session.tool.success", { sessionID: S, id: "e" });
  tr.handle("session.tool.input.started", { sessionID: S, id: "s", name: "shell" });
  assert.equal(tr.kind(S), "executing");
  tr.handle("session.tool.called", { sessionID: S, id: "s", input: { command: "Write-Output hi" } });
  assert.equal(tr.kind(S), "executing");
  tr.handle("session.tool.success", { sessionID: S, id: "s" });
  tr.handle("session.tool.input.started", { sessionID: S, id: "s2", name: "shell" });
  tr.handle("session.tool.called", { sessionID: S, id: "s2", input: { command: "npm test" } });
  assert.equal(tr.kind(S), "tests");
  tr.handle("session.tool.success", { sessionID: S, id: "s2" });
  tr.handle("session.execution.succeeded", { sessionID: S });
  assert.equal(tr.kind(S), "completed");
});

check("plan agent shows planning", () => {
  const tr = new ActivityTracker();
  tr.handle("session.execution.started", { sessionID: S });
  tr.handle("session.step.started", { sessionID: S, agent: "plan" });
  assert.equal(tr.kind(S), "planning");
  tr.handle("session.tool.input.started", { sessionID: S, id: "r", name: "read" });
  assert.equal(tr.kind(S), "reading");
  tr.handle("session.tool.success", { sessionID: S, id: "r" });
  assert.equal(tr.kind(S), "planning");
});

check("tool failure shows failed, then completion clears", () => {
  const tr = new ActivityTracker();
  tr.handle("session.execution.started", { sessionID: S });
  tr.handle("session.tool.input.started", { sessionID: S, id: "r", name: "read" });
  tr.handle("session.tool.called", { sessionID: S, id: "r", input: {} });
  tr.handle("session.tool.failed", { sessionID: S, id: "r", error: { type: "tool.execution", message: "File not found" } });
  assert.equal(tr.kind(S), "failed");
  tr.handle("session.reasoning.started", { sessionID: S });
  assert.equal(tr.kind(S), "failed");
  tr.handle("session.execution.succeeded", { sessionID: S });
  assert.equal(tr.kind(S), "completed");
});

check("execution failure shows failed", () => {
  const tr = new ActivityTracker();
  tr.handle("session.execution.started", { sessionID: S });
  tr.handle("session.execution.failed", { sessionID: S });
  assert.equal(tr.kind(S), "failed");
  tr.handle("session.execution.started", { sessionID: S });
  assert.equal(tr.kind(S), "thinking");
});

check("retry shows warning then clears on next step", () => {
  const tr = new ActivityTracker();
  tr.handle("session.execution.started", { sessionID: S });
  tr.handle("session.retry.scheduled", { sessionID: S, attempt: 2 });
  assert.equal(tr.kind(S), "warning");
  assert.equal(tr.hasThinking(), false);
  tr.handle("session.step.started", { sessionID: S, agent: "build" });
  assert.equal(tr.kind(S), "thinking");
});

check("user cancellation stops immediately and never leaves failed/active", () => {
  const tr = new ActivityTracker();
  tr.handle("session.execution.started", { sessionID: S });
  tr.handle("session.tool.input.started", { sessionID: S, id: "s", name: "shell" });
  tr.handle("session.tool.called", { sessionID: S, id: "s", input: { command: "Start-Sleep -Seconds 50" } });
  assert.equal(tr.kind(S), "executing");
  tr.handle("session.tool.failed", {
    sessionID: S, id: "s",
    error: { type: "tool.execution", message: "Command interrupted by the user (shell ID: sh_1)." },
    metadata: { interrupted: true },
  });
  assert.equal(tr.kind(S), null);
  tr.handle("session.step.failed", { sessionID: S, error: { type: "aborted", message: "Step interrupted" } });
  assert.equal(tr.kind(S), null);
  tr.handle("session.execution.interrupted", { sessionID: S, reason: "user" });
  assert.equal(tr.kind(S), null);
  assert.equal(tr.hasThinking(), false);
});

check("idle safety net clears in-progress state, keeps terminal state", () => {
  const tr = new ActivityTracker();
  tr.handle("session.execution.started", { sessionID: S });
  tr.handle("session.idle", { sessionID: S });
  assert.equal(tr.kind(S), null);
  tr.handle("session.execution.started", { sessionID: S });
  tr.handle("session.execution.succeeded", { sessionID: S });
  tr.handle("session.idle", { sessionID: S });
  assert.equal(tr.kind(S), "completed");
});

check("sessions are isolated", () => {
  const tr = new ActivityTracker();
  tr.handle("session.execution.started", { sessionID: "a" });
  tr.handle("session.tool.input.started", { sessionID: "a", id: "x", name: "read" });
  assert.equal(tr.kind("a"), "reading");
  assert.equal(tr.kind("b"), null);
  assert.equal(tr.kind(undefined), null);
  tr.handle("session.execution.started", { sessionID: "b" });
  assert.equal(tr.kind("b"), "thinking");
  assert.equal(tr.hasThinking(), true);
  tr.handle("session.execution.interrupted", { sessionID: "b" });
  assert.equal(tr.hasThinking(), false);
});

console.log(`\n${passed} checks passed`);
