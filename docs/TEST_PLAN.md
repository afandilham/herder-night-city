# NIGHT CITY — Test Plan

Status: Phase 2. No test is executed in Phase 2; this plan defines what Phase 3 (prototype) and Phase 4/5 (integration/validation) must run.
Test levels: **[P]** prototype gate (repo only, zero active writes), **[I]** integration gate (approved, backup-first).
Tooling: PowerShell 5.1 built-ins and Herdr/OpenCode/Starship CLIs only. No test framework or package is installed. The only project-authored test harness is `tools/validate-night-city.ps1` (PS 5.1, read-only), which carries the unit tests and configuration validation.
Pass/fail authority: `docs/ACCEPTANCE_CRITERIA.md`. Traceability below maps each test to an acceptance ID.

## 1. Test Environment Baseline

| Item | Verified value | Required for |
|---|---|---|
| PowerShell | Windows PowerShell 5.1.26100.7019; `pwsh` absent | All PS tests |
| Herdr app / core | 0.1.21 / 0.1.23 | [I] tests |
| OpenCode | 2.6.7 | M5 tests |
| Starship | Absent | Branch A precondition |
| Git | ``git.exe` on PATH` | Prompt Git tests; use a temp repo under temp dir |
| Display / window | Not captured | Record actual window sizes achieved |

Screenshots go under `${NIGHT_CITY_BACKUP_DIR}/<timestamp>/shots/` or a temp path (never inside shipped/app dirs). Test artifacts (temp git repo) are created under `<temp>\` or `<temp>` and cleaned up.

## 2. Unit Tests — Validator Script (`tools/validate-night-city.ps1`)

The script is pure PowerShell 5.1, reads files only, exits 0/1, and supports `-SelfTest` for built-in fixtures in a temp folder.

| ID | Test | Fixture / action | Pass condition | AC |
|---|---|---|---|---|
| UT-01 | JSON parse | Valid and malformed JSON | Malformed fails with file+reason, exit 1 | NFR-006 |
| UT-02 | Hex validation | `#0B0F14`, `#0b0f14`, `#0B0F1`, `0B0F14`, `#0B0F14FF` | Only 6-digit hex with `#` passes | FR-001, NFR-006 |
| UT-03 | ANSI length | 16 entries vs 15/17 | Only exactly 16 passes | FR-001 |
| UT-04 | Theme color names | Documented names vs `ring`/invented name | Unknown key fails (allowlist from API_CONTRACTS §1) | FR-001 |
| UT-05 | Layout node ids | Missing `sidebar`, duplicate ids, unknown mod `foo`, allowed `tabs` | Missing/duplicate/unknown fail; allowed pass | FR-002, FR-003 |
| UT-06 | Forbidden layout fields | `titlebar`, `window_blur`, `shadow`, `corners`, raw `#hex` colors | Each fails | FR-002 |
| UT-07 | Reference integrity | `theme` value ≠ `night-city`; `preview` ≠ `layouts/night-city.svg`; missing preview file | Fails | FR-002, FR-011 |
| UT-08 | SVG safety | Valid SVG; SVG with `<script>` / external `href` / `url(http…)` | Valid passes; unsafe fails | FR-011, NFR-007 |
| UT-09 | Contrast calculation | Known pairs from Design System §1.4 | Computed ratios match published values within ±0.05 and meet thresholds | NFR-004 |
| UT-10 | Secret scan | Temp file containing a synthetic `"password": "..."` pattern / normal config | Synthetic pattern fails; staged files pass | NFR-007 |
| UT-11 | Line endings / encoding | UTF-8 staged files | No UTF-16/BOM surprises; validator reports encoding | NFR-005 |
| UT-12 | Palette parity | Mismatched OpenCode token vs Herdr token in temp fixtures | Mismatch fails; empty/absent conditional file is skipped | NFR-009 |

Not unit-tested (not applicable): Herdr/GPUI rendering, OpenCode internals, Starship internals — these are tested live.

## 3. Configuration Validation Tests [P]

| ID | Test | Command | Pass condition | AC |
|---|---|---|---|---|
| CV-01 | Full staged validation | `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1` | Exit 0, summary lists every staged artifact | FR-001…004, 011 |
| CV-02 | Validator self-test | `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1 -SelfTest` | Exit 0, all UT fixtures behave as listed | NFR-006 |
| CV-03 | PowerShell parse | `[System.Management.Automation.Language.Parser]::ParseFile(...)` for `powershell/profile.ps1` and validator | Zero parse errors | NFR-005 |
| CV-04 | PS 7 syntax scan | grep staged `.ps1` for `??`, `?.`, ternary patterns, `-Parallel`, `pwsh` | No matches | NFR-005 |
| CV-05 | Protected-file hash baseline | `Get-FileHash` over protected files list | Baseline recorded before any [I] work | NFR-002 |
| CV-06 | No-repo-path check | Scan staged/integrated files for `night-city-herdr` | No matches | NFR-002 |
| CV-07 | Starship config check (Branch A) | Only after install: invoke starship with `STARSHIP_CONFIG` pointing at staged file in a temp shell | No config parse warning | FR-006 |
| CV-08 | OpenCode theme schema check (conditional) | Only after Gate 1 verifies schema: validator checks required fields | Pass per recorded contract | FR-010 |
| CV-09 | Path/artifact table check | Compare repo file list with SPEC table | Exact match (plus docs/logs/backups) | NFR-008 |

## 4. Integration Tests [I]

Preconditions: explicit approval; backups created; `docs/INTEGRATION_LOG.md` started.

| ID | Test | Procedure | Pass condition | AC |
|---|---|---|---|---|
| IT-01 | Herdr file install | Copy theme, layout, SVG to active destinations | Byte-identical to repo; `herdr-app status` `errors: []`; no `*.error` | FR-001, FR-002, NFR-006 |
| IT-02 | Layout switch & selection | `herdr-app do layout.switch --name night-city` (confirm spelling via `herdr-app commands` first) | Layout shown; Settings lists "NIGHT CITY" with preview | FR-002, FR-011 |
| IT-03 | Existing layouts preserved | Switch to `agent-usage`, then `main`, then back | Existing layout/mods/appearance unchanged; `ctrl-shift-u` still bound in `agent-usage` | NFR-002 |
| IT-04 | Theme scoping | While in `agent-usage`, check its look | No NIGHT CITY colors leak; theme picker behavior unchanged | FR-001 |
| IT-05 | OpenCode config no-op check | `opencode debug config`, `opencode plugin list`, `opencode reload` | Same documents, no errors, ponytail 5.3.3; config hashes unchanged (unless themed under D-002) | FR-010, NFR-002 |
| IT-06 | Prompt install | Backup manifest notes absent profile; copy profile (and starship.toml in Branch A) | File matches repo; no other profile file created | FR-006, NFR-003 |
| IT-07 | Re-integration idempotence | Re-run integration with unchanged repo files | Result byte-identical; no new backup needed / logged no-op | NFR-003 |
| IT-08 | Pre-existing target handling | Dry-run only on a temp directory fixture | Script refuses to overwrite an unexpected different file | NFR-003, NFR-006 |

## 5. Terminal Interaction Tests [I]

Run inside `night-city` at 1440×900 unless stated.

| ID | Test | Steps | Pass condition | AC |
|---|---|---|---|---|
| TT-01 | Basic terminal I/O | Open tab, type `Write-Host "NIGHT CITY OK"`, resize window | Output correct; no garbled glyphs; reflow works | FR-002, FR-004 |
| TT-02 | Tabs | Create 3 tabs; rename (`f2`); select with `ctrl-2`/`ctrl-tab`; close (`ctrl-shift-w`) | Tab strip and actions correct; new-tab affordance works | FR-004, FR-008 |
| TT-03 | Splits/zoom | `ctrl-shift-o`, `ctrl-shift-e`, `ctrl-shift-z` twice, `alt-h/j/k/l`, drag pane | 6 px gaps, radius 6, focus yellow border on active pane, zoom restores | FR-004, FR-008 |
| TT-04 | Pane headers | Inspect header in shell, Git repo, and running program | Title/folder/branch/status/buttons visible, no clipping at 1440 width and at 1024 folded | FR-004, FR-009 |
| TT-05 | Full-screen program | Run `opencode` (and a pager/full-screen tool if available), exit | Legible theme, no padding artifacts or unreadable text | FR-004, FR-010 |
| TT-06 | Long output/scroll | `Get-ChildItem -Recurse ${NIGHT_CITY_WORKSPACE} -ErrorAction SilentlyContinue \| Select-Object -First 300` then scroll | Scrollback works, colors readable, no lag beyond baseline | FR-004, NFR-001 |
| TT-07 | Keys regression | Execute SPEC §8 table rows; run `Ctrl+R` history search in the terminal | All actions work; plain ctrl keys still reach the program | FR-008 |
| TT-08 | Sidebar interaction | Click spaces/agents; resize; rail at 100 px; `ctrl-shift-b` | Navigation works; rail usable; fold/hide restores | FR-003, FR-009 |
| TT-09 | Search/copy/paste | `ctrl-shift-f`, `ctrl-shift-c`, `ctrl-shift-v` | Find bar, clipboard actions work as stock | FR-008 |
| TT-10 | Full-screen readability | Screenshot single, split, zoomed, full-screen, narrow states | Visual checklist in §7 passes | FR-004, NFR-004 |

## 6. Agent State Tests [I]

| ID | Test | Steps | Pass condition | AC |
|---|---|---|---|---|
| AS-01 | Status reporting availability | Run OpenCode 2.6.7 inside a Herdr tab; observe whether an agent row/status appears | Report result: reported or not. Either outcome is recorded; if reported continue AS-02…05 | FR-005, FR-010 |
| AS-02 | Status colors | Trigger working then idle/blocked/done (availability permitting); capture shots | Colors match SPEC §5; labels visible | FR-005 |
| AS-03 | Urgency | With multiple agents/states, compare space/tab summary with Herdr rule blocked > done > working > idle | Matches; no NIGHT CITY override | FR-005 |
| AS-04 | Notification | Agent blocks/finishes while another tab is focused; click toast | Toast appears with theme colors; sound plays; click focuses agent | FR-007 |
| AS-05 | Agent navigation | `alt-up` / `alt-down` and sidebar click | Selection/focus follows Herdr order; order not altered by NIGHT CITY | FR-005, FR-008 |
| AS-06 | Non-reporting shell | Open a plain PowerShell tab | Shell shows no fake agent status; pane header still fine | FR-005 |

Fallback when no agent reports OSC 7501: record AS-01 as "not observed with OpenCode 2.6.7", verify the theme's status roles through the validator and (optionally) a reporting agent if one is available; do not install or write a mod to fake reports; document the limitation.

## 7. Visual Regression Tests [I / P for SVG]

| ID | Test | Method | Pass condition | AC |
|---|---|---|---|---|
| VR-01 | Reference screenshots | `herdr-app shot ${NIGHT_CITY_BACKUP_DIR}/<ts>/shots/<state>.png` for: default 1440×900, split ×3, zoomed, full-screen program, 1024×700 folded, sidebar rail, 1920×1080, 2560×1440 (if available) | Each stored with a checklist note; no layout errors | FR-009, NFR-004 |
| VR-02 | Theme palette check | Sample/compute canvas/background/chrome/border/accent/status colors in screenshots where feasible; compare against tokens | Matches tokens (allow minor OS color management variance noted in report) | FR-001, NFR-009 |
| VR-03 | Contrast visual check | Inspect terminal text, agent row text, pane header text, toast text | Legible; no dark-on-dark or light-on-yellow errors | NFR-004 |
| VR-04 | Header/tab clipping | Inspect headers/tabs at default and narrow widths | No overlapping controls or unreadable truncation | FR-004, FR-009 |
| VR-05 | Preview similarity | Open Settings preview next to default `herdr-app shot` | Same structure and palette family; identifiable as the same layout | FR-011 |
| VR-06 | Palette parity | Compare Herdr shot with OpenCode TUI shot (if themed) and PowerShell prompt capture | Same accent hues/roles | NFR-009 |
| VR-07 | Baseline diff | Compare M8 screenshots to M1–M4 accepted screenshots for unintended color/layout drift | Only approved intentional changes differ | NFR-009 |

Screenshot review is manual (no image-diff dependency is installed). Store the checklist outcome in `docs/VALIDATION_REPORT.md`.

## 8. Windows Compatibility Tests [I]

| ID | Test | Steps | Pass condition | AC |
|---|---|---|---|---|
| WC-01 | Shell version in Herdr | In a new Herdr terminal: `$PSVersionTable.PSVersion` | Major = 5, confirm default shell fallback observed and recorded | NFR-005 |
| WC-02 | Prompt in 5.1 standalone | Start `powershell.exe` from Start/Run and via Windows Terminal | Prompt renders, Git context, no errors outside repos | FR-006 |
| WC-03 | Prompt in Herdr terminal | Open PowerShell in `night-city`, test repo/non-repo/failing command | Same behavior, colors visible | FR-006, NFR-009 |
| WC-04 | Starship guard (Branch A) | In a child session, run profile logic with Starship temporarily hidden from PATH (session-scope only) | No error; default prompt shown | NFR-006 |
| WC-05 | PowerShell 7 independence | Confirm no staged file calls `pwsh`; `where.exe pwsh` still absent | No dependency introduced | NFR-005 |
| WC-06 | Zoom/High-DPI sanity | App zoom 0.5–3.0; OS scaling if changed (record) | Layout remains usable; no blur/clipping beyond expected | FR-009 |
| WC-07 | Default terminal menu/link handlers | Right-click terminal; Ctrl-click a URL/path | Stock menu/link behavior unchanged | FR-004 |
| WC-08 | Windows notifications | Trigger blocked/done while unfocused | Toast + sound as stock; no `setBadge` reliance | FR-007 |

## 9. Rollback Tests [I]

| ID | Test | Steps | Pass condition | AC |
|---|---|---|---|---|
| RB-01 | Manifest completeness | Inspect `${NIGHT_CITY_BACKUP_DIR}/<ts>/MANIFEST.txt` | Every target present/absent listed with backup path or "absent" | NFR-003 |
| RB-02 | Herdr artifact rollback | Delete integrated theme/layout/SVG; `herdr-app status`; switch to `agent-usage` | No errors; pre-existing layouts fully functional | NFR-003, FR-001 |
| RB-03 | Re-integration | Copy from repo again; verify | Matches AC-FR-001/002 again | NFR-003 |
| RB-04 | OpenCode rollback (conditional) | If themed: remove file, restore backed-up config, `opencode reload`, `opencode debug config`, `opencode plugin list` | No errors; ponytail present; original look/config | NFR-003, FR-010 |
| RB-05 | Profile rollback | Remove profile (and Branch A config); open new 5.1 shell | Shell starts cleanly with stock prompt; no profile error | NFR-003, FR-006 |
| RB-06 | Escape hatch | Document `ctrl-alt-shift-escape` effects (do not leave state reset afterward; if tested, restore from repo/backup) | Behavior matches manual: sets aside shown layout/keys, returns to `main` | NFR-003 |
| RB-07 | Protected files after rollback | Recompute hashes from CV-05 | Identical to baseline | NFR-002 |

## 10. Exit Criteria

- [P] `validate-night-city.ps1` and `-SelfTest` pass; all staged artifacts match the SPEC table; zero files written outside the repo.
- [I] AC-FR-001…011 and applicable AC-NFR-001…009 pass; screenshots captured; `herdr-app status` has no errors; OpenCode checks clean; rollback drill passes; `docs/VALIDATION_REPORT.md` and `docs/INTEGRATION_LOG.md` complete; all N/A items have recorded gate evidence (OpenCode theme, Branch A/B, OpenCode agent status).
- Any failed test blocks the next milestone until fixed or the requirement is renegotiated with the user in writing.
