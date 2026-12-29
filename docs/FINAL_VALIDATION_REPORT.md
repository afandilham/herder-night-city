# NIGHT CITY — Final Validation Report

Date: 2026-12-29
Scope: M1–M8 closeout for NIGHT CITY (Herdr theme/layout/preview, OpenCode V2 theme, PowerShell 5.1 prompt, full integration, rollback and regression testing).

## 1. Verdict

- **Execution:** M3–M8 completed in order; M7 active integration performed with backup and rollback drill; M8 regression matrix executed; no in-scope staged artifact fix was needed under the freeze rule.
- **Prototype gate [P]:** PASS — `tools/validate-night-city.ps1` exit 0 (`VALIDATION PASSED`); `-SelfTest` exit 0 (35 PASS / 0 FAIL).
- **Integration gate [I]:** PASS for integration health, reverting/re-integrating, config isolation of protected files, OpenCode active health, PowerShell profile, and prompt performance.
- **v1.0 declaration:** **NOT DECLARED COMPLETE.** Several acceptance items remain unverified/manual or display-limited and must be resolved before calling NIGHT CITY v1.0 done (see §5). No failures were hidden or worked around by faking statuses or weakening criteria.

## 2. Delivered state

| Surface | Delivered | Active status |
|---|---|---|
| Herdr theme | `herdr/themes/night-city.json` | Integrated at `.config\herdr-app\themes\night-city.json`; `night-city` layout renders NIGHT CITY palette; `agent-usage` remains active and unchanged |
| Herdr layout + preview | `herdr/layouts/night-city.json`, `night-city.svg` | Integrated; appears in Settings as **NIGHT CITY** with preview and `In use`; `errors: []` |
| OpenCode theme | `opencode/themes/night-city.json` (V2, Gate 1 verified) | Integrated with new `.config\opencode\cli.json` selector; protected configs untouched; isolated TUI visibly themed; live TUI needs restart to adopt |
| PowerShell prompt | `powershell/profile.ps1` (Branch B; no Starship) | Integrated at `Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1`; PS 5.1 standalone/Herdr verified; render avg 10.69 ms non-repo, 62.07 ms dirty, 62.67 ms clean |
| Validator | `tools/validate-night-city.ps1` | PASS (scope: theme, layout, SVG, contrast, secrets, OpenCode V2 theme, prompt PS 5.1/contract, mods empty) |
| Backup | `backups/20261229-152936/` | Manifest + Herdr 590-file baseline + OpenCode 6-file baseline + source hashes; all six targets were ABSENT pre-integration |

Full file hashes and logs: `docs/INTEGRATION_LOG.md`, `docs/VALIDATION_REPORT.md`, `docs/PROTOTYPE_NOTES.md`, `docs/M3_IMPLEMENTATION_REPORT.md` … `docs/M8_IMPLEMENTATION_REPORT.md`.

## 3. Final verification snapshot

- Validator: **VALIDATION PASSED** (exit 0); self-test **35 PASS / 0 FAIL** (exit 0).
- Active Herdr: `layout: agent-usage`, `zoom: 1.0`, `errors: []`; no `*.error` files; `keys.json`, `settings.json`, `shared.json`, `view.json`, `layouts/agent-usage.json` hashes equal baseline.
- Active OpenCode: `v2.6.7`; `opencode debug config` error-free (28,704 chars, both config documents); `opencode reload` OK; `opencode plugin list` → `ponytail 5.3.3`; six protected config hashes equal baseline.
- Active profile: `powershell.exe` 5.1.26100.7019 loads profile, two-line colored prompt, temp Git repo shows yellow `main`; no errors.
- Rollback drill: six targets + two created empty dirs removed → status `errors: []`, OpenCode clean, PS stock prompt, protected hashes baseline → re-integration copied six files byte-identically → `night-city` re-verified → returned to `agent-usage` (shared/view baseline). Idempotence re-run: all six `SKIP identical`, 0 written.
- M8 matrix: 1024×700 and 1280×720 exact; 1440×900 clamped to 1440×882; 1920×1080/2560×1440 clamped to max 1554×882 (display-limited); default/44 px rail/hidden sidebar at each; typing checks passed at 1024×700; zoom 0.5/1.0/2.0/3.0 captured and reset; Settings picker shows NIGHT CITY preview; 18 M8 screenshots added (48 evidence PNGs total).
- Protected config isolation: static protected hashes all match baseline; only six manifest targets added. App-generated runtime deltas classified: `mods/tabs/jsconfig.json`, `mods/tabs/gpui-kit.d.ts` (gpui-shell), `data/agents/store.json` added; `data/sheet-side/store-cbdbec780f143f28.json`, `data/sheet-tabs/store.json` changed by normal app use.

## 4. Acceptance summary

| Acceptance | Final status |
|---|---|
| AC-FR-001 Herdr theme | PASS |
| AC-FR-002 base layout | PASS |
| AC-FR-003 sidebar/navigation | PASS (command/static; pointer clicks/drag manual) |
| AC-FR-004 tabs/pane styling | PASS with pane drag/branch/pointer selection unverified |
| AC-FR-005 agent status visualization | PARTIAL (working+idle observed; blocked/done/unknown + urgency order not live-observed) |
| AC-FR-006 prompt | PASS |
| AC-FR-007 notifications/toasts | **NOT VERIFIED — unresolved** |
| AC-FR-008 keyboard interaction | PARTIAL (bindings + CLI commands verified; physical keypresses, Ctrl+R, `ctrl-shift-u`, escape hatch untested) |
| AC-FR-009 responsive | PASS for achievable sizes; **display-limited** for exact 1440×900, 1920×1080, 2560×1440; **zoom 3.0 viewport clipping deviation** (stock Herdr zoom) |
| AC-FR-010 OpenCode theme | PASS (isolated live TUI + active config health); live TUI restart outstanding |
| AC-FR-011 layout identity/preview | PASS (Settings picker screenshot; preview/lone-pane divergence documented) |
| AC-NFR-001 performance | PASS measured (prompt ≤100 ms, no NIGHT CITY processes/timers); typing latency not instrumented |
| AC-NFR-002 isolation | PASS for protected configs/shipped files; runtime-state deltas classified |
| AC-NFR-003 reversibility | PASS |
| AC-NFR-004 readability | PASS |
| AC-NFR-005 PowerShell 5.1 | PASS |
| AC-NFR-006 error resilience | PASS for tested paths |
| AC-NFR-007 security/secrets | PASS |
| AC-NFR-008 minimal footprint | PASS (`herdr/mods` and `starship` empty) |
| AC-NFR-009 visual consistency | PASS (active TUI restart caveat) |

## 5. Unresolved / manual verification required before v1.0

1. **AC-FR-007 (critical unresolved):** trigger an OpenCode (or other reporting agent) blocked/done state while another tab/pane is focused; confirm toast appears with NIGHT CITY colors, sound plays with stock `sounds.enabled`, and clicking the toast navigates to the agent. Capture screenshot if possible.
2. **AC-FR-005 remaining:** observe blocked, done, and unknown agent rows/pane headers live; confirm urgency ordering blocked > done > working > idle with multiple agents. Working/idle and all five theme tokens are verified.
3. **AC-FR-008 physical keys:** manually press representative bindings in `night-city` (tabs, splits, zoom, pane move, sidebar toggle `ctrl-shift-b`, layout switch, `ctrl-shift-u` in `agent-usage`) and plain `Ctrl+R` in the terminal; decide whether to test `ctrl-alt-shift-escape` during a safe session.
4. **AC-FR-004 / TT-09 / WC-07 pointer & terminal actions:** drag panes/divider, click rail/space/agent rows, test copy/paste/search shortcuts and terminal right-click/link behavior; check pane header branch label in a Git repository.
5. **AC-FR-009 display limits:** verify exact 1440×900, 1920×1080, 2560×1440 on a display that permits them; confirm whether zoom 3.0 viewport clipping is acceptable as stock Herdr behavior (or revise the criterion).
6. **AC-FR-010 active TUI:** restart (or open a fresh) OpenCode TUI in the active user session and confirm NIGHT CITY theme applies; existing live TUI was intentionally left untouched.
7. **Subjective checks:** typing-latency comparison against `agent-usage`; review OpenCode reload transient noted in `docs/VALIDATION_REPORT.md` §9.
8. **Rollback safety:** if any active change is desired later, reuse `backups/20261229-152936/MANIFEST.txt`; all six targets were absent pre-integration, so rollback = remove six files + remove empty created dirs, then health-check.

## 6. Rollback quick reference

1. `herdr-app do layout.switch --name agent-usage`
2. Delete:
   - `%USERPROFILE%\.config\herdr-app\themes\night-city.json`
   - `%USERPROFILE%\.config\herdr-app\layouts\night-city.json`
   - `%USERPROFILE%\.config\herdr-app\layouts\night-city.svg`
   - `%USERPROFILE%\Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1`
   - `%USERPROFILE%\.config\opencode\themes\night-city.json`
   - `%USERPROFILE%\.config\opencode\cli.json`
3. Remove `Documents\WindowsPowerShell` and `.config\opencode\themes` only if empty.
4. `opencode reload`; verify `opencode debug config` error-free and `opencode plugin list` lists `ponytail 5.3.3`.
5. New `powershell.exe` → stock prompt, no error.
6. `herdr-app status` → `errors: []`; re-hash protected files against `backups/20261229-152936/`.
7. Do not delete app-managed runtime files (`mods/tabs/jsconfig.json`, `gpui-kit.d.ts`, `data/*`) as part of NIGHT CITY rollback; they are gpui-shell/Herdr-generated, not NIGHT CITY targets.

Full details: `docs/INTEGRATION_LOG.md`, `docs/VALIDATION_REPORT.md`, `docs/M7_IMPLEMENTATION_REPORT.md` §8.
