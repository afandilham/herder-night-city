# NIGHT CITY v1.1 - OpenCode Activity Indicators

Date: 2026-12-29
Scope: OpenCode 2.6.7 TUI on Windows 11. v1.0 theme, Herdr layout/theme/preview, PowerShell prompt, and Starship (Branch B) are unchanged.

## 1. What it does

A local TUI-only plugin adds one activity indicator to the OpenCode prompt footer. Every state comes from a real OpenCode 2.6.7 event (`ctx.data.listen`); there are no synthetic states, progress percentages, or elapsed timers. The only timer cycles the Thinking glyph while a session is genuinely Thinking and is cleared on every other state, completion, or cancellation.

| State | Glyph | ASCII fallback | Label | Color | Real trigger |
|---|---|---|---|---|---|
| Thinking | ◈ (cycles ◈ ◇ ◆ ◇) | `[~]` / `[=]` / `[-]` | Thinking | `#FCE300` yellow | execution/step/reasoning/text work, no active tool |
| Searching | ⌕ | `[?]` | Searching | `#00E5FF` cyan | `glob`, `grep`, `list`, `ls`, `websearch`, `codesearch`, `search` |
| Reading | ◇ | `[r]` | Reading | `#00E5FF` cyan | `read` |
| Editing | ⌘ | `[e]` | Editing | `#FCE300` yellow | `edit`, `write`, `multiedit`, `patch`, `apply_patch` |
| Planning | ⊞ | `[p]` | Planning | `#FCE300` yellow | Plan agent step, or `todowrite`/`todoread`/`todo`/`plan`/`update_plan`, or plan `task` subagent |
| Executing tools | ⚙ | `[>]` | Executing tools | `#FF3DCB` magenta | `shell`/`bash` non-test command, or any other tool |
| Running tests | ▰ | `[t]` | Running tests | `#FFF066` amber-family bright yellow | `shell`/`bash` command matching the test heuristic (npm/pnpm/yarn/bun test, pytest, jest, vitest, go/cargo/dotnet test, Pester, etc.) |
| Completed | ✓ | `[ok]` | Completed | `#2EE6A6` green | `session.execution.succeeded` |
| Warning | ⚠ | `[!]` | Warning | `#FFF066` amber-family bright yellow | `session.retry.scheduled` |
| Failed | ✕ | `[x]` | Failed | `#FF2E63` red | execution failure, session error, non-interrupt tool failure, non-abort step failure |

Color is never the only carrier: every indicator shows a glyph plus an English label.

State rules that matter for safety:

- Cancellation (double Esc in the TUI; events `session.tool.failed` with `metadata.interrupted: true` / aborted step / `session.execution.interrupted`) clears the indicator immediately and does not flash Failed.
- A real tool failure shows Failed until the next tool call or terminal execution event; successful completion then shows Completed.
- Completed and Failed are static terminal states retained for that session until a new execution starts. Warning is cleared by the next work event.
- `session.idle` / idle `session.status` clears any in-progress or warning state as a safety net, so an indicator cannot stay active if a terminal event is missed. Completed/Failed are kept.
- State is isolated per `sessionID`; the footer renders only for the session shown in `prompt.footer.status`.

Normative API/event contract: `docs/API_CONTRACTS.md` section 12.

## 2. Files

| Path | Role |
|---|---|
| `opencode/plugins/night-city-activity/activity.ts` | Pure state machine, indicator table, options parser, tool/test mapping. No runtime imports. |
| `opencode/plugins/night-city-activity/tui.tsx` | OpenCode TUI plugin entry (`Plugin.define`), event subscription, animation timer, `prompt.footer.status` slot. |
| `opencode/plugins/night-city-activity/activity.test.ts` | Assert-based self-check (13 checks). |
| `docs/V1_1_ACTIVITY_INDICATORS.md` | This guide. |
| `docs/V1_1_VALIDATION_REPORT.md` | Validation evidence and results. |
| `docs/API_CONTRACTS.md` | Section 12 verified plugin/event contract and indicator mapping. |
| `docs/evidence/v1.1/*.png` | Real isolated OpenCode 2.6.7 TUI screenshots captured through the isolated Herdr window. |
| `docs/evidence/v1.1/README.md` | Evidence map, capture notes, and the clean ASCII/static run explanation. |
| `docs/evidence/v1.1/log-live-main.txt`, `log-ascii-static.txt` | Raw footer-polling logs for the main flow and the clean ASCII/static runs. |
| `${NIGHT_CITY_BACKUP_DIR}/20261230-171113/*` | Primary path-preserving backup: `files/C/Users/<user>/.config/opencode/cli.json`, `SHA256SUMS.txt`, `MANIFEST.txt` (verified SHA-256). |
| `${NIGHT_CITY_BACKUP_DIR}/20261229-163800/*` | Retained initial pre-change capture: manifest, `cli.json.bak`, protected baseline hashes, staged source hashes. |
| `tools/validate-night-city.ps1` | Extended to validate plugin existence, NIGHT CITY palette hexes, and secret scan. |

## 3. Configuration and customization

The plugin lives in the global OpenCode config directory:

```
${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\tui.tsx
${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\activity.ts
```

It is auto-discovered from that directory. Options are passed through `${OPENCODE_CONFIG_DIR}\cli.json` (verified for 2.6.7):

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "theme": {
    "name": "night-city",
    "mode": "dark"
  },
  "plugins": [
    {
      "package": "./plugins/night-city-activity",
      "options": {
        "animation": true,
        "intervalMs": 160,
        "ascii": false
      }
    }
  ]
}
```

| Option | Default | Use |
|---|---|---|
| `animation` | `true` | Set `false` to stop the Thinking frame cycle. No timer is created while false. |
| `intervalMs` | `160` | Thinking frame interval; clamped to 60..5000 ms. Invalid values use 160. |
| `ascii` | `false` | Set `true` to force printable-ASCII glyphs for every state. |

Common changes:

- Disable animation only: set `"animation": false`.
- Slower/faster thinking: set `"intervalMs": 250` or `"intervalMs": 90`.
- ASCII terminal fallback: set `"ascii": true`.
- Change colors/labels/glyphs: edit `INDICATORS` in `activity.ts` (staged copy) and copy it to the config plugin directory. Colors are fixed NIGHT CITY palette tokens and validated by `tools/validate-night-city.ps1`; there is no theme-JSON option for indicator colors or animation. Keep to existing palette hexes or update the validator palette deliberately.

Notes and unsupported customization:

- Top-level `cli.json` `animations` (OpenCode interface motion) is not automatically visible to plugin code; use this plugin's own `animation` option. No undocumented global is read.
- Removing the `plugins` entry from `cli.json` still leaves the plugin auto-discovered with defaults; remove the plugin directory to disable it fully.
- No per-session or per-tool color options, no sound/toast integration, and no progress bar/percentage exist.
- Running-tests detection is a heuristic on the real shell command string; it does not inspect test-runner internals. Wrap or rename commands if a custom test command should be recognized.
- Unknown tool names are reported honestly as Executing tools.
- The animation timer runs only while a tracked session is Thinking; it is cleared on completion, cancellation, failure, or idle and is not used for any other state.
- The existing OpenCode TUI process must be restarted (or a new TUI/terminal started) to load the plugin; the live pre-existing TUI was not restarted during validation.

## 4. Installation / re-integration

1. Copy `opencode\plugins\night-city-activity\activity.ts` and `tui.tsx` to `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\`.
2. Update `${OPENCODE_CONFIG_DIR}\cli.json` as in section 3, preserving `$schema` and `theme`.
3. Do not edit `opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `package-lock.json`, `bun.lock`, or the active theme file.
4. Check: `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1` and `bun run opencode\plugins\night-city-activity\activity.test.ts`.

Active integration performed on 2026-12-29 and idempotently re-applied after verified path-preserving backup on 2026-12-30 (primary backup `${NIGHT_CITY_BACKUP_DIR}/20261230-171113/`; retained initial capture `${NIGHT_CITY_BACKUP_DIR}/20261229-163800/`):

| Target | State | SHA-256 |
|---|---|---|
| `${OPENCODE_CONFIG_DIR}\cli.json` | modified (theme preserved, `plugins` entry added) | `882F6F3B501F33A6115FBA69725E982D03A05AFF7B56D31117937B212A2DAB77` |
| `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\activity.ts` | created | `FCB34E55CE76886446BB4054367AEC54FACAACE3744F2383A6CD8FB895E99144` |
| `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\tui.tsx` | created | `C921119B28B9E09CF24B6B1193E39D6398FB7C4BC741356F34BB9BC649B2CA9B` |

`opencode debug config` loaded with no error lines; `opencode plugin list` shows `ponytail 5.3.3` plus the local `night-city-activity` entry.

## 5. Backup and rollback

Primary path-preserving backup (repo): `${NIGHT_CITY_BACKUP_DIR}/20261230-171113/`

- `files/C/Users/<user>/.config/opencode/cli.json` - byte-verified copy of the original active `cli.json` with its original directory structure preserved (114 bytes, SHA-256 `1E913DB39A201431474B483F95463CF073332BFE7E7EF8893B66565A6461F2D8`).
- `SHA256SUMS.txt` - checksum covering the backed-up file; integrity verified before redeployment.
- `MANIFEST.txt` - scope, original absolute path, excluded protected files, absent-before-deploy plugin files, no-credentials statement, restore command.
- Only `cli.json` existed and was modified; `plugins/night-city-activity/` was absent before deployment. No credentials, API keys, or tokens are included.
- `${NIGHT_CITY_BACKUP_DIR}/20261229-163800/` is the retained initial pre-change capture (`cli.json.bak`, baseline hashes, manifest, staged source hashes) and was not deleted or altered.

Rollback (no admin rights needed):

1. Verify `${NIGHT_CITY_BACKUP_DIR}\20261230-171113\files\C\Users\<user>\.config\opencode\cli.json` against `${NIGHT_CITY_BACKUP_DIR}\20261230-171113\SHA256SUMS.txt` (`1E913DB39A201431474B483F95463CF073332BFE7E7EF8893B66565A6461F2D8`).
2. Restore `${OPENCODE_CONFIG_DIR}\cli.json` from that file (or delete the `plugins` key and keep `$schema`/`theme`). `${NIGHT_CITY_BACKUP_DIR}\20261229-163800\cli.json.bak` contains the same bytes as a fallback.
3. Delete `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\` (created by v1.1; it was absent before).
4. Verify `opencode debug config` has no errors and `opencode plugin list` again lists `ponytail 5.3.3` without the local plugin.
5. Restart the OpenCode TUI to drop the loaded plugin. No theme, Herdr, shell, or prompt files are touched by rollback.

To roll back only the animation/speed customization, edit the `options` object in `cli.json` and restart the TUI; the plugin remains usable with defaults.

## 6. Modified-files summary

Repo:

- Added `opencode/plugins/night-city-activity/activity.ts`, `tui.tsx`, `activity.test.ts`.
- Added `docs/V1_1_ACTIVITY_INDICATORS.md`, `docs/V1_1_VALIDATION_REPORT.md`, `docs/evidence/v1.1/` (17 PNGs, README, two raw logs).
- Added `${NIGHT_CITY_BACKUP_DIR}/20261230-171113/*` (path-preserving verified backup) and retained `${NIGHT_CITY_BACKUP_DIR}/20261229-163800/*` (initial pre-change capture).
- Modified `docs/API_CONTRACTS.md` (appended section 12), `tools/validate-night-city.ps1` (plugin checks), `docs/INTEGRATION_LOG.md` (v1.1 integration entry), `README.md` (v1.1 pointer).
- Unchanged: `opencode/themes/night-city.json`, `herdr/*`, `powershell/profile.ps1`, `SPEC.md`, v1.0 reports.

Active machine:

- Modified `${OPENCODE_CONFIG_DIR}\cli.json` (theme preserved; `plugins` entry added).
- Created `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\activity.ts` and `tui.tsx`.
- Everything else in the active OpenCode/Herdr homes was left untouched by integration; validation ran in isolated Herdr/OpenCode homes under the temp directory.

## 7. Known limitations

- Live validation used the free `opencode/flint-v1.1-free` model for normal flows after `opencode/deepseek-v4.1-flash-free` hit its free-usage quota; the quota failure itself was used as real Failed evidence.
- ASCII fallback with animation disabled and Unicode with animation disabled were captured in separate clean isolated runs; the earlier mixed-run ASCII attempt was discarded (see `docs/evidence/v1.1/README.md`).
- The pre-existing active OpenCode TUI/service was not restarted; fresh isolated TUI launches proved plugin behavior. The active config is loaded cleanly.
- `Warning` is driven only by real `session.retry.scheduled`; it is transient and may not appear in every run.
- Planning is demonstrated by the real Plan agent (`agent: "plan"`); the tested model exposed no todo tool, so todo-tool planning was verified by the state-machine self-check only.
- Reading/Searching/Editing are fast real tool states; screenshot capture relied on the tool state being visible at capture time (see validation report for what was captured).
- Free hosted models can emit retries and rate limits; those are surfaced honestly as Warning/Failed rather than hidden.
