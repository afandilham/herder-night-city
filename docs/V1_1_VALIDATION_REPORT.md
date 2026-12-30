# NIGHT CITY v1.1 - Validation Report

Date: 2026-12-30 (implementation and isolated evidence captured 2026-12-29/30 local)
Scope: OpenCode 2.6.7 TUI activity indicators on Windows 11. Companion guide: `docs/V1_1_ACTIVITY_INDICATORS.md`; API contract: `docs/API_CONTRACTS.md` section 12.

## 1. Result

PASS for the required validation flows: prompt submission, Thinking (animated frames), Reading, Searching, Editing, Executing tools, Running tests, Planning, Completed, Failed, and user cancellation. The indicator was observed cleared immediately and remained cleared after cancellation, and it was observed static after completion. Warning was observed in live footer polling but was too transient to capture as a PNG. ASCII fallback and animation-disabled behavior were verified in clean isolated runs.

No OpenCode source, binary, theme, Herdr, PowerShell, or Starship file was modified. The active integration is limited to `${OPENCODE_CONFIG_DIR}\cli.json` plus the new `night-city-activity` plugin directory.

## 2. Environment and method

| Item | Value |
|---|---|
| OS | Windows 11 |
| OpenCode | 2.6.7 |
| Herdr | 0.1.21 (isolated app home; night-city layout; errors `[]`) |
| Normal test model | `opencode/flint-v1.1-free` |
| Failure test model | `opencode/deepseek-v4.1-flash-free` (provider free quota exhausted) |
| Isolation | Test-only `HERDR_APP_HOME`, `HC_SESSION`, and XDG config/data/state/cache directories under `<temp>\opencode\`; copied auth for the test process only |
| Capture | Hidden Herdr test terminal driven with `hc send` / `hc keys` / `hc read`; whole-window PNG via `herdr-app shot` |
| Indicator readout | Last footer line polled every 70-100 ms; glyph checked as Unicode code point (or ASCII bracket token) plus label, not by color alone |
| User sessions | Pre-existing active Herdr/OpenCode terminals and layout were left running and untouched |

Live event names, payload fields, tool names, and cancellation sequence were verified separately against the installed 2.6.7 runtime before the final run and are recorded in `docs/API_CONTRACTS.md` section 12.

## 3. Static and self-check results

| Check | Command | Result |
|---|---|---|
| State machine self-check | `bun run opencode\plugins\night-city-activity\activity.test.ts` | **13 checks passed**, exit 0 |
| Repository validator | `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1` | **27 PASS, 0 FAIL**, `VALIDATION PASSED`, exit 0 |
| Validator self-test | `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1 -SelfTest` | **35 PASS, 0 FAIL**, `SELFTEST PASSED`, exit 0 |

The 13 self-checks cover palette tokens (only existing NIGHT CITY hexes), required glyphs/labels/ASCII forms, option defaults/clamping/disable, tool and test-command mapping, read/search/edit/execute/tests flows, Plan agent, tool failure then completion, execution failure, retry Warning clear, cancellation clearing, idle safety net, and per-session isolation.

Static checks also confirm both plugin files exist, use only allowed NIGHT CITY palette hexes, and pass the secret scan. The validator now includes `activity.ts`, `tui.tsx`, and `activity.test.ts`.

## 4. Live isolated TUI validation

Raw logs: `docs/evidence/v1.1/log-live-main.txt` (main flow) and `docs/evidence/v1.1/log-ascii-static.txt` (clean ASCII/static runs).

| Required behavior | Real action / prompt | Observed footer state (actual token + label) | Evidence |
|---|---|---|---|
| Prompt submission + Thinking | Prompt `Reply with exactly 42. Do not use tools.` | `25C8 Thinking` -> `25C6 Thinking` -> `25C8 Thinking` at ~170 ms capture spacing; then `2713 Completed` | `v11-thinking-1.png`, `v11-thinking-2.png`, `v11-thinking-3.png` |
| File reading | Ask model to use `read` on `sample.txt` and reply DONE | Poll sequence `Thinking > Reading > Completed`; `25C7 Reading`; `2713 Completed` | `v11-reading.png`, `v11-completed.png` |
| Code searching | Ask model to use `glob *.txt` and `grep 'sample'` in `sample.txt`, no edits | Poll sequence `Thinking > Searching > Completed`; `2315 Searching` | `v11-searching.png` |
| File editing | Ask model to replace `sample line two` with `sample line 2` using `edit` | Poll sequence `Thinking > Editing > Completed`; `2318 Editing` | `v11-editing.png` |
| Tool execution | Ask model to run `Start-Sleep -Seconds 5; Write-Output done` via shell | Poll sequence included `Thinking > Executing tools > ... > Completed`; `2699 Executing tools` captured; Warning observed in separate live probe as `Thinking > Executing tools > Warning > Completed` | `v11-executing.png`; Warning in live probe log only |
| Running tests | Real `bun test` in project containing `sample.test.ts` (`Bun.sleep(2500)` test) via shell | Poll sequence `Thinking > Executing tools > Running tests > Completed`; `25B0 Running tests` | `v11-tests.png` |
| Planning | Switch to real Plan agent (`shift+tab`, footer showed `Plan auto`), ask for a three-step plan with no tools | Plan agent selected=True; poll sequence `Thinking > Planning > Completed`; `229E Planning` | `v11-planning.png` |
| User cancellation | Start 40 s shell sleep, wait for Executing tools, press Esc twice | Before: `2699 Executing tools`; after interrupt: `indicator cleared=True`, `footerToken=none`; stayed cleared across 15 further polls (~2.25 s) | `v11-cancelled.png` |
| Failed execution | Switch to `opencode/deepseek-v4.1-flash-free` and submit a prompt; provider free quota was exhausted | `2715 Failed`; footer `✕ Failed  shift+tab agents  ctrl+p commands`; Free limit reached modal visible | `v11-failed.png` |
| Missing-file tool failure (earlier probe) | Ask model to read `missing-does-not-exist.txt` | `Thinking > Warning > Reading > Failed > Completed`; non-interrupt tool failure showed Failed, then real completion replaced it | Live probe log text; also self-check "tool failure shows failed, then completion clears" |
| Indicator not left active after completion | Wait after Completed and re-read footer | Completed remained static (`✓ Completed`); no return to Thinking and no animation frames | `v11-completed.png`, `v11-static-completed.png`, `log-ascii-static.txt` |
| Indicator not left active after cancellation | Re-read footer repeatedly after double Esc | No indicator; TUI returned to idle; no Failed flash | `v11-cancelled.png`, main log |

Cancellation event sequence observed live: `session.tool.failed` (`metadata.interrupted: true`, message "Command interrupted by the user ...") -> `session.step.failed` (`error.type: "aborted"`) -> `session.execution.interrupted` (`reason: "user"`). The plugin clears the session immediately on the interrupted tool failure and again on the aborted step/execution interrupted events.

## 5. Configuration customization validation

Two clean isolated runs used fresh Herdr and OpenCode homes (no reused session), `opencode/flint-v1.1-free`, and `plugins[0].options` in `cli.json`:

| Run | Options | Observed | Evidence |
|---|---|---|---|
| ASCII + animation disabled | `ascii: true`, `animation: false`, `intervalMs: 140` | `Thinking` token `[~]`; recheck 350 ms later still `[~]` (stable=True); `Reading` token `[r]`; `Completed` token `[ok]`; recheck 900 ms later still `[ok]` (stable=True); flow `Thinking > Reading > Completed` | `v11-ascii-thinking.png`, `v11-ascii-reading.png`, `v11-ascii-completed.png`, `log-ascii-static.txt` |
| Unicode + animation disabled | `ascii: false`, `animation: false`, `intervalMs: 140` | `Thinking` token `25C8`; recheck 350 ms later still `25C8` (stable=True); `Completed` token `2713`; recheck 900 ms later still `2713` (stable=True); flow `Thinking > Completed` | `v11-static-thinking.png`, `v11-static-completed.png`, `log-ascii-static.txt` |

The first animated run used `animation: true`, `intervalMs: 140`; captured Thinking frames changed (`25C8` -> `25C6` -> `25C8`), confirming the configured timer drives the frame cycle. `intervalMs` default/clamp behavior (60..5000 ms, default 160) and invalid-value fallback are covered by the state-machine self-check. The timer exists only while a tracked session is Thinking; there is no timer in Completed, Warning, Failed, or idle.

An initial ASCII capture attempt in the mixed main run was not usable (it had reused stale terminal/session state and did not reach Completed). It was discarded, and the clean isolated runs above replaced the screenshot files. The raw main log is kept for transparency; the clean log is the authoritative ASCII/static log.

## 6. Active integration verification

| Target | Verification |
|---|---|
| `${OPENCODE_CONFIG_DIR}\cli.json` | Preserves `$schema` and `theme`; adds only the `plugins` entry with `animation: true`, `intervalMs: 160`; SHA-256 `882F6F3B501F33A6115FBA69725E982D03A05AFF7B56D31117937B212A2DAB77` |
| `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\activity.ts` | Created; SHA-256 matches repo staged file `FCB34E55CE76886446BB4054367AEC54FACAACE3744F2383A6CD8FB895E99144` |
| `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\tui.tsx` | Created; SHA-256 matches repo staged file `C921119B28B9E09CF24B6B1193E39D6398FB7C4BC741356F34BB9BC649B2CA9B` |
| Protected files | `opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `package-lock.json`, `bun.lock` still match `${NIGHT_CITY_BACKUP_DIR}/20261229-163800/baseline-opencode-v11-sha256.txt` |
| `opencode debug config` | Loaded, 28,704 chars, 0 error/failed/invalid lines |
| `opencode plugin list` | Lists `ponytail 5.3.3` and local `night-city-activity` |
| Pre-existing active OpenCode TUI | Not restarted; it predates the plugin and will load it on next restart/new TUI. All live plugin behavior above was verified in new isolated TUIs. |
| 2026-12-30 path-preserving backup + idempotent redeployment | Backup `${NIGHT_CITY_BACKUP_DIR}/20261230-171113/files/C/Users/<user>/.config/opencode/cli.json` verified against `SHA256SUMS.txt` (`1E913DB3...`). Staged plugin and `cli.json` re-applied; post-deploy hashes unchanged. `opencode debug config` error-free, `opencode plugin list` shows local plugin + ponytail, validator 27 PASS/0 FAIL, self-test 35 PASS/0 FAIL, activity self-check 13 checks passed; protected files and active NIGHT CITY theme remain byte-identical. |

## 7. Screenshot evidence

17 PNGs and two raw logs are in `docs/evidence/v1.1/`; see `docs/evidence/v1.1/README.md` for the per-file map. Summary: Thinking frames (3), Reading, Completed, Searching, Editing, Executing tools, Running tests, Cancelled, Planning, Failed, ASCII Thinking/Reading/Completed (3), static Thinking/Completed (2).

Some images show Herdr's "Updated to 0.1.21" toast at the lower-right. It is the test Herdr app's updater notice, not a NIGHT CITY element; it does not cover the indicator. The Failed image shows OpenCode's "Free limit reached" modal above the TUI; the red `✕ Failed` footer remains visible below it.

## 8. Known limitations and unverified items

- Warning was observed live only as transient text polling; no Warning PNG was captured in the final evidence run.
- `todowrite` planning was not exposed by the tested model/free provider. Planning is live-verified through the real Plan agent; todo-tool mapping is covered only by the self-check.
- Live tools exercised: `read`, `edit`, `glob`, `grep`, `shell` (plus `execute` observed in earlier payload probing). Mapping for `write`, `multiedit`, `patch`, `apply_patch`, `list`, `ls`, `websearch`, `codesearch`, `search`, `bash`, and `task` is implemented but only unit-tested.
- Running-tests detection is a command-string heuristic, not a test-runner protocol. A command such as `echo pytest` also matches; this is documented in the guide and self-check.
- No todo tool, progress percentage, or per-tool customization UI was invented. Colors are fixed existing NIGHT CITY palette hexes; no theme-JSON animation schema was found or assumed.
- Active OpenCode TUI was not restarted to visually inspect the active profile live; isolated 2.6.7 loads and the active config/plugin listing checks cover the active installation.
- Free hosted models can emit transient retries or quota limits; those appear honestly as Warning/Failed rather than being suppressed.
- CPU usage was not benchmarked. The timer is a single `setInterval` (default 160 ms, configurable 60..5000 ms) that exists only while a tracked session is Thinking and is cleared on every other state.

## 9. Rollback

See `docs/V1_1_ACTIVITY_INDICATORS.md` sections 4-5 and `docs/INTEGRATION_LOG.md` v1.1 section 4. In short: verify `${NIGHT_CITY_BACKUP_DIR}\20261230-171113\files\C\Users\<user>\.config\opencode\cli.json` against `${NIGHT_CITY_BACKUP_DIR}\20261230-171113\SHA256SUMS.txt`, restore it over `${OPENCODE_CONFIG_DIR}\cli.json` (the older `${NIGHT_CITY_BACKUP_DIR}\20261229-163800\cli.json.bak` has the same bytes), delete `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\`, and restart the OpenCode TUI. No theme, Herdr, shell, or prompt files are involved.
