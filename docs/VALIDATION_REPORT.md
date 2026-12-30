# NIGHT CITY — Validation Report

Date: 2026-12-29
Status: Milestones M1–M8 executed; [P] prototype checks pass; M7 [I] integration and rollback verified; final gate **not yet declared complete** because several acceptance items remain unverified/manual (see §8 and `docs/FINAL_VALIDATION_REPORT.md`).

## 1. Environment baseline

| Item | Verified value |
|---|---|
| OS shell | Windows PowerShell 5.1.26100.7019 (Desktop); `pwsh` absent |
| Herdr app / core | Herdr app 0.1.21 (`${HERDR_APP_INSTALL_DIR}\herdr-app.exe`); core 0.1.23 recorded in M1 discovery |
| OpenCode | v2.6.7; active service `http://127.0.0.1:28894` (PID 12364 — never killed or restarted) |
| Starship | Absent (`Get-Command starship` false); not installed; Branch B |
| Git | git version 2.50.1.windows.1 |
| Display | Logical bounds 1536×864, working area 1536×816, 125 % DPI; window metrics measured in physical pixels |
| Repo | `${NIGHT_CITY_WORKSPACE}` (not a Git working tree) |
| Active Herdr before/after | layout `agent-usage`, space `sp1b7c4…`, tab `tbfe64…`, focused pane `pa6c56…`, agent `t1p`, zoom 1.0, `errors: []` |

## 2. Created and modified files

### Staged repo artifacts (final hashes)

| File | Action | SHA-256 |
|---|---|---|
| `herdr/themes/night-city.json` | created M1 | `39C54C6768497180DD2F61E9123C0D08700A475486967FEBBA2845D4B02EE755` |
| `herdr/layouts/night-city.json` | created M1, refined through M2 | `632AFDFE8EA38DE0ECF7FB48E36E035939986C99F90368924DD12185776A8846` |
| `herdr/layouts/night-city.svg` | created M1 | `960AC0F7AE3A4E8E4FA989318DA6E2180D92A831219AA3A23299C4BAADA01813` |
| `opencode/themes/night-city.json` | created M5 | `765F45DC22F0ADAF6529235F021C825D9BD7A2C64ED845CF98892C29878074B0` |
| `powershell/profile.ps1` | created M6 | `C0941D9BEB9BC48CF49A19A423ED67C3486892258FFB5F2B28F28984330D81A8` |
| `tools/validate-night-city.ps1` | created M1, extended M2/M5/M6 | `199287D2CAB721B3B5E4911C761FB974E91CE17345EA402BCDB469AA7A05AAEF` |

Not created: `starship/starship.toml`, `herdr/keys/night-city.keys.json`, any `herdr/mods/*`, fonts/icons/sounds/binaries/lockfiles. `herdr/mods/` and `starship/` are empty.

### Active integration targets (6 new files; pre-state ABSENT; backup `${NIGHT_CITY_BACKUP_DIR}/20261229-152936/`)

| Target | SHA-256 |
|---|---|
| `${HERDR_CONFIG_DIR}\themes\night-city.json` | `39C54C67…E755` |
| `${HERDR_CONFIG_DIR}\layouts\night-city.json` | `632AFDFE…A8846` |
| `${HERDR_CONFIG_DIR}\layouts\night-city.svg` | `960AC0F7…1813` |
| `${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1` | `C0941D9B…81A8` |
| `${OPENCODE_CONFIG_DIR}\themes\night-city.json` | `765F45DC…74B0` |
| `${OPENCODE_CONFIG_DIR}\cli.json` | `1E913DB39A201431474B483F95463CF073332BFE7E7EF8893B66565A6461F2D8` |

Full hashes, backup paths, and pre-states are in `docs/INTEGRATION_LOG.md` and `${NIGHT_CITY_BACKUP_DIR}/20261229-152936/MANIFEST.txt`.

### Documentation deliverables

- Existing: `docs/ACCEPTANCE_CRITERIA.md`, `docs/TEST_PLAN.md`, `docs/API_CONTRACTS.md` (updated §8/§11), `docs/PROTOTYPE_NOTES.md` (appended M3–M8), `docs/M1_REVIEW.md`, `docs/M2_REVIEW.md`, M1/M2 evidence.
- Created: `docs/M3_IMPLEMENTATION_REPORT.md` … `docs/M8_IMPLEMENTATION_REPORT.md`, `docs/INTEGRATION_LOG.md`, `docs/VALIDATION_REPORT.md`, `docs/FINAL_VALIDATION_REPORT.md`; evidence `m3-*` … `m8-*` (48 `docs/evidence/*.png` total, 10.4 MB).
- Backup: `${NIGHT_CITY_BACKUP_DIR}/20261229-152936/{MANIFEST.txt, baseline-herdr-app-sha256.txt, baseline-opencode-protected-sha256.txt, source-sha256.txt}`.

## 3. Validation commands and key outputs

| Area | Command / action | Result |
|---|---|---|
| Static validator | `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1` | **VALIDATION PASSED**, exit 0. PASS theme (+palette, secrets), layout (+palette, secrets), SVG (+palette, secrets), contrast table (fg/bg 16.27 ≥7; fg/surface 14.85; working 11.41; blocked 4.87; done 10.85; idle 6.13; all ≥4.5), OpenCode V2 theme (+palette, secrets), `SKIP starship\starship.toml (not present)`, profile (palette, secrets, PS 5.1 parse, prompt contract), `herdr\mods is empty`. |
| Self-test | `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1 -SelfTest` | **SELFTEST PASSED**, exit 0, 35 PASS / 0 FAIL (UT-01…UT-12 fixtures incl. negative cases, divider, OpenCode V2, prompt contract). |
| PS 5.1 parse | `[System.Management.Automation.Language.Parser]::ParseFile('powershell\profile.ps1',...)` | 0 errors; no `pwsh`/`??`/`?.`/`-Parallel`; 0 non-ASCII bytes in staged profile. |
| Prompt behavior | `powershell.exe -NoProfile -File "<temp>\test-profile.ps1"`; Herdr terminal captures | Non-repo clean; clean repo `main` yellow; dirty `main*` magenta; failing command `✗` magenta; recovery clears marker; re-source idempotent; no errors. |
| Prompt timing (M8) | `powershell.exe -NoProfile -File time-profile.ps1` (20 renders) | non-repo total 213.9 ms avg **10.69 ms**; dirty repo total 1241.3 ms avg **62.07 ms**; clean repo total 1253.3 ms avg **62.67 ms**; baseline noop 0.007 ms. |
| Active profile | `powershell.exe -ExecutionPolicy Bypass -File check-active-profile.ps1` (and git variant) | `PSVersion=5.1.26100.7019`, `ProfileExists=True`, `PromptCommandType=Function`, colored two-line output, `main` branch yellow in temp Git demo, exit 0. |
| Isolated Herdr M3/M4/M5 | Temp HERDR_APP_HOME `herdr-night-city-m3*`; `herdr-app do space.new`, `tab.new`, `tab.rename`, `tab.select`, `tab.close`, `pane.split`, `pane.zoom`, `terminal.scroll`, `hc send`, `opencode --standalone`, `herdr-app shot` | All actions `{"ok": true}`; `status.errors: []`; screenshots `m3-*`, `m4-*`, `m5-*`; active app untouched; test cores stopped. |
| Isolated OpenCode M5 | Isolated `XDG_*` home, `opencode --standalone`, themed vs default | Themed `m5-opencode-tui.png` (cyan accent/left bar, blue-black surfaces) vs `m5-opencode-default.png` (blue accent, grey panel); default/active processes not killed. |
| OpenCode active M7 | `opencode --version`; `opencode debug config`; `opencode plugin list`; `opencode reload` | `opencode v2.6.7`; config length 28,704 chars, 0 error-like lines; plugin list `ponytail 5.3.3 @dietrichgebert/ponytail`; reload `Configuration reloaded`; repeated plugin list → ponytail 5.3.3. Transient: one immediate post-reload `plugin list` returned `No plugins found`; retries succeeded. |
| Integration copy | Temp guarded script (`integrate-night-city.ps1`) | Dry-run clean fixture: 6 WOULD COPY, 0 files created; differing-target fixture: exit 2 STOP, unchanged; real run: 6 COPIED; second run: 6 SKIP identical, `INTEGRATION complete: 0 target(s) written`. |
| Active layout switch | `herdr-app do layout.switch --name night-city` → `agent-usage` → `main` → `agent-usage` | Status each step `errors=[]`; `shared.json` returned to baseline `F7F2920B…E280`; `view.json` baseline `DC820D7F…45A3`; screenshots `m7-active-*.png`. |
| Rollback drill | Remove 6 targets + 2 empty created dirs; health checks; re-run integration script | Post-rollback: six ABSENT, status `layout=agent-usage errors=0`, protected static match `True`, OpenCode clean/ponytail, standalone PS stock prompt (`ProfileExists=False`, exit 0). Re-integration: 6 COPIED, all hashes match; night-city re-verified (`m7-reintegrated-night-city.png`), back to `agent-usage` shared/view baseline. |
| M8 matrix | Isolated home `herdr-night-city-m8`, Win32 `MoveWindow`, `layout.resize`/`layout.toggle`, `app.zoom_*`, `app.settings`, `hc send`/`hc read` | See §6; sizes/actual values and 18 `m8-*` screenshots; `errors=[]` throughout; active app untouched. |
| Footprint/security | Repo listing, filename scan, secret scan via validator, process listing | Only expected files; no secret file names in repo/backups; `herdr/mods` and `starship` empty; no forbidden `*.error` files; no NIGHT CITY processes. |
| Active final state | `herdr-app status`; hash comparisons | layout `agent-usage`, zoom 1.0, `errors: []`; all static protected hashes equal baseline. |

## 4. Integration, unit and configuration tests

| ID | Result | Notes |
|---|---|---|
| UT-01…UT-12 | **PASS** | 35 self-test cases pass, 0 fail; includes malformed JSON/hex, ANSI length, unknown color, layout ids/mods, forbidden fields, reference integrity, SVG safety, contrast (+Tolerance), secret scan, encoding, palette parity, divider tests, OpenCode V2 theme, PowerShell prompt contract / PS 5.1 syntax checks. |
| CV-01 | **PASS** | Full staged validator exit 0. |
| CV-02 | **PASS** | Self-test 35 PASS. |
| CV-03 | **PASS** | Profile + validator parse with PS 5.1 parser, 0 errors. |
| CV-04 | **PASS** | No PS7 syntax/`pwsh` in staged `.ps1`. |
| CV-05 | **PASS** | Protected baseline recorded in `${NIGHT_CITY_BACKUP_DIR}/20261229-152936/`. |
| CV-06 | **PASS** | No `night-city-herdr` repo path in staged or integrated files. |
| CV-07 | **N/A** | Branch A (Starship) not chosen; no `starship.toml`. |
| CV-08 | **PASS** | Validator OpenCode V2 schema/palette check passes. |
| CV-09 | **PASS** | Repo file list matches artifact table plus docs/evidence/backups; mods/starship empty. |
| IT-01 | **PASS** | Theme/layout/SVG active copies byte-identical; status `errors: []`; 0 `*.error` files. |
| IT-02 | **PASS** | Active switch to `night-city` succeeded; Settings picker in isolated app shows NIGHT CITY + preview + In use (`m8-settings-layout-picker.png`). |
| IT-03 | **PASS** | Switch cycle agent-usage → night-city → agent-usage → main → agent-usage; agent-usage/main look unchanged; `ctrl-shift-u` binding present in `keys.json` (hash unchanged). |
| IT-04 | **PASS** | agent-usage active look unchanged (`m7-active-agent-usage.png` vs earlier baseline); no NIGHT CITY colors leak into agent-usage theme scope. |
| IT-05 | **PASS** | `opencode debug config` same documents/no errors; `plugin list` ponytail 5.3.3; reload OK; protected hashes unchanged. |
| IT-06 | **PASS** | Manifest notes absent profile; active file matches repo; no other profile files written. |
| IT-07 | **PASS** | Re-run integration: all six SKIP identical, 0 written. |
| IT-08 | **PASS** | Existing differing target refused (exit 2, unchanged); clean dry-run no writes. |

## 5. Terminal, agent, visual, Windows and rollback tests

| ID | Result | Notes |
|---|---|---|
| TT-01 | **PASS** | Terminal input/echo via `Write-Host` verified; window resizes at 1024×700 / 1280×720 / 1440×882; reflow observed. |
| TT-02 | **PASS (command layer)** | 3 tabs created, renamed, selected, closed via CLI; physical hotkeys not injected. |
| TT-03 | **PASS with unverified drag** | Right/down splits, 6 px gaps, radius 6, accent focus border, zoom/unzoom verified; pane drag not tested. |
| TT-04 | **PASS with caveat** | Pane header title/folder/controls visible at default/narrow folded; branch display unverified (repo not Git). |
| TT-05 | **PASS** | Full-screen `opencode --standalone` legible in Herdr (`m5-opencode-tui.png`); other pagers not separately tested. |
| TT-06 | **PASS** | 150-line output + `terminal.scroll --lines -8` verified; no visible lag. |
| TT-07 | **PARTIAL** | Binding map and bound commands exercised; physical shortcuts, plain `Ctrl+R`, `ctrl-shift-u` execution, and escape hatch not physically tested. |
| TT-08 | **PASS (command layer)** | Space/agent navigation, resize/clamp, rail at 100/44, toggle verified; pointer clicks not automated. |
| TT-09 | **NOT VERIFIED** | Search/copy/paste (`ctrl-shift-f/c/v`) not exercised. |
| TT-10 | **PASS** | Single/split/zoomed/full-screen/narrow screenshots captured and reviewed. |
| AS-01 | **PASS (reported)** | OpenCode 2.6.7 reports agent status to Herdr: working/idle rows observed. |
| AS-02 | **PARTIAL** | Working (`#00E5FF`) and idle (`#8A9BA8`) observed live; blocked/done/unknown not triggered. |
| AS-03 | **NOT VERIFIED** | Urgency ordering with multiple states not exercised (Herdr-owned; NIGHT CITY does not override). |
| AS-04 | **NOT VERIFIED** | Unfocused blocked/done toast/sound/click-through not observed (AC-FR-007 unresolved). |
| AS-05 | **PASS** | `agent.next`/`agent.prev` moved focus between real agents in M2/M4; order unmodified by NIGHT CITY. |
| AS-06 | **PASS** | Plain PowerShell shell shows no fake agent status; pane header fine. |
| VR-01 | **PASS with display limits** | Screenshot matrix captured (see §7); 1440×900 exact, 1920×1080, 2560×1440 display-limited. |
| VR-02 | **PASS** | Validator palette/contrast recomputation; manual visual check matches tokens. |
| VR-03 | **PASS** | Contrast ratios met; text legible in screenshots. |
| VR-04 | **PASS (zoom 1.0)** | No overlapping/clipped headers or tabs at tested sizes; zoom 3.0 clipping recorded. |
| VR-05 | **PASS with divergence** | Preview thumbnail visible in Settings with NIGHT CITY selected/in use; framed-preview vs lone unframed pane divergence documented. |
| VR-06 | **PASS with caveat** | Palette parity across Herdr/OpenCode theme/profile via validator; isolated OpenCode TUI and prompt captures compared; active pre-existing TUI not restarted. |
| VR-07 | **PASS** | M8 screenshots consistent with M1–M4 accepted palette/layout; only documented differences. |
| WC-01 | **PASS** | Herdr terminal sessions used Windows PowerShell 5.1 (PS 5.1 only shell installed; prompts rendered). |
| WC-02 | **PASS** | Standalone PS 5.1 profile test (non-repo and temp Git repo) clean. |
| WC-03 | **PASS** | Prompt in Herdr terminal for repo/no-repo/dirty/error/recovered (`m6-prompt-*`). |
| WC-04 | **N/A** | Branch B: no Starship guard needed; absence of Starship has no effect. |
| WC-05 | **PASS** | `pwsh` absent; no staged file calls it. |
| WC-06 | **PASS with deviation** | Zoom 0.5/1.0/2.0 fit; 3.0 global zoom clips content at viewport edge (stock Herdr behavior), reset restores. |
| WC-07 | **NOT VERIFIED** | Right-click terminal menu / Ctrl-click link handlers not tested. |
| WC-08 | **NOT VERIFIED** | Windows blocked/done toast/sound not triggered. |
| RB-01 | **PASS** | Manifest lists all six targets (ABSENT), directory pre-states, source hashes, rollback notes. |
| RB-02 | **PASS** | Herdr files removed → status `errors: []`, agent-usage functional. |
| RB-03 | **PASS** | Re-integration byte-identical; night-city re-verified and switched back. |
| RB-04 | **PASS** | OpenCode theme + `cli.json` removed → reload OK, debug config clean, ponytail listed. |
| RB-05 | **PASS** | Profile removed → new PS 5.1 session stock prompt, no error. |
| RB-06 | **DOCUMENTED ONLY** | `ctrl-alt-shift-escape` is built-in/non-rebindable per manual; not triggered to avoid resetting active session. |
| RB-07 | **PASS** | Protected static hashes identical to baseline after rollback and after re-integration. |

## 6. M8 responsive / zoom result detail

- Window resize requests (physical pixels, logical × 1.25): 1024×700 → outer 1280×875, shot 1262×866; 1280×720 → 1600×900, shot 1582×891; 1440×900 → actual 1800×1102 (1440×882 logical), shot 1782×1093; 1920×1080 and 2560×1440 → actual 1942×1102 (1554×882 logical), shot 1924×1093. Display-limited clamp confirmed; no errors.
- Sidebar states: 264 default, 44 rail, hidden via `layout.toggle --id sidebar` at 1024×700, 1280×720, 1440×882, and max 1554×882. 1024×700 typing checks: default, rail44, folded all passed via `hc send` + `hc read`.
- Zoom: 0.5 (`zoom_out` ×5), 1.0 (reset), 2.0 (`zoom_in` ×10), 3.0 (`zoom_in` ×20 total); `errors=[]`; reset to 1.0. 3.0 viewport clipping documented.
- Settings: `app.settings` overlay shows NIGHT CITY + preview + In use; closed cleanly.

## 7. Screenshots (`docs/evidence/`)

| Group | Files |
|---|---|
| M1 | `m1-default.png` |
| M2 | `m2-nav-agent-next.png`, `m2-nav-space-2.png`, `m2-sidebar-100-rail.png`, `m2-sidebar-264.png`, `m2-sidebar-44.png`, `m2-sidebar-hidden.png`, `m2-sidebar-max.png`, `m2-sidebar-min.png` |
| M3 | `m3-after-opencode.png`, `m3-long-output-scrolled.png`, `m3-long-output.png`, `m3-sidebar-264.png`, `m3-split-3.png`, `m3-split.png`, `m3-zoomed.png` |
| M4 | `m4-opencode-agent.png`, `m4-opencode-header.png` |
| M5 | `m5-opencode-default.png`, `m5-opencode-tui.png` |
| M6 | `m6-prompt-clean.png`, `m6-prompt-dirty.png`, `m6-prompt-error.png`, `m6-prompt-herdr-repo-nogit.png`, `m6-prompt-nonrepo.png`, `m6-prompt-recovered.png` |
| M7 | `m7-active-agent-usage.png`, `m7-active-main.png`, `m7-active-night-city.png`, `m7-reintegrated-night-city.png` |
| M8 | `m8-1024x700-default.png`, `m8-1024x700-rail44.png`, `m8-1024x700-folded.png`, `m8-1280x720-default.png`, `m8-1280x720-rail44.png`, `m8-1280x720-folded.png`, `m8-1440x882-default.png`, `m8-1440x882-rail44.png`, `m8-1440x882-folded.png`, `m8-1920x1080-actual-1554x882.png`, `m8-max-1554x882-default.png`, `m8-max-1554x882-rail44.png`, `m8-max-1554x882-folded.png`, `m8-zoom-0.5.png`, `m8-zoom-1.0.png`, `m8-zoom-2.0.png`, `m8-zoom-3.0.png`, `m8-settings-layout-picker.png` |

Note: `m7-active-night-city.png` and `m7-reintegrated-night-city.png` show the live OpenCode TUI rendering its pre-existing theme inside the NIGHT CITY Herdr layout; the Herdr chrome/layout uses NIGHT CITY. `m5-opencode-tui.png` is the isolated OpenCode TUI with NIGHT CITY theme applied.

## 8. Acceptance criteria summary

| Criterion | Status | Key evidence / unresolved items |
|---|---|---|
| AC-FR-001 Herdr theme | **PASS** | Validator palette/contrast; active night-city render; agent-usage/main unchanged hashes; 0 errors. |
| AC-FR-002 base layout | **PASS** | Validator; active switch; Settings shows NIGHT CITY; terminal I/O; existing layouts preserved; 1440×882 actual due display. |
| AC-FR-003 sidebar/navigation | **PASS (command/static)** | 264/44–420 bounds, rail, fold/hide, space/agent navigation verified via CLI; pointer clicks/drag manual. |
| AC-FR-004 tabs/pane styling | **PASS with unverified drag** | Tabs/splits/zoom/focus/header/long output/full-screen verified; pane drag, branch label, pointer selection not tested. |
| AC-FR-005 agent status visualization | **PARTIAL** | Theme tokens all validated; live working+idle observed; blocked/done/unknown, urgency order, header idle badge not observed live. |
| AC-FR-006 prompt | **PASS** | PS 5.1, two-line, colors, clean/dirty/error/recovery, non-repo clean, ≤100 ms, idempotent, active profile verified. |
| AC-FR-007 notification behavior/appearance | **NOT VERIFIED (unresolved)** | Blocked/done unfocused transition not triggered; toast/sound/click-through not observed. Settings untouched; no custom notifications. |
| AC-FR-008 keyboard interaction | **PARTIAL** | `keys.json` unchanged and bindings intact; bound commands exercised via CLI; physical keypresses, Ctrl+R, `ctrl-shift-u`, escape hatch not physically tested. |
| AC-FR-009 responsive | **PASS with display limits + zoom 3.0 deviation** | 1024×700 and 1280×720 exact; 1440×882, max 1554×882 tested; 1920×1080/2560×1440 unavailable; zoom 0.5/1.0/2.0 clean, 3.0 viewport clipping inherent to Herdr zoom. |
| AC-FR-010 OpenCode theme | **PASS (isolated I) with active TUI restart caveat** | Gate 1 verified; validator passes; isolated TUI visibly themed; active reload/debug/plugin clean; live pre-existing TUI not restarted. |
| AC-FR-011 layout identity/preview | **PASS** | Settings shows NIGHT CITY + preview; SVG valid/safe; preview/lone-pane divergence documented. |
| AC-NFR-001 performance | **PASS for measured items** | Prompt avg 10.69/62.07/62.67 ms; no NIGHT CITY processes/timers; typing responsive (not benchmarked). |
| AC-NFR-002 isolation | **PASS for protected configs; runtime state classified** | 6 OpenCode + key Herdr protected hashes match baseline; only manifest targets added; no repo path in integrated files. App-generated `mods/tabs/{jsconfig.json,gpui-kit.d.ts}` added and `data/agents/store.json` added / 2 sheet-store files changed by normal app use; no shipped file edited. |
| AC-NFR-003 reversibility | **PASS** | Manifest complete; guard test; rollback drill clean; re-integration byte-identical; idempotence. |
| AC-NFR-004 readability | **PASS** | Contrast ratios recomputed; legible screenshots; `settings.json` unchanged. |
| AC-NFR-005 PowerShell 5.1 | **PASS** | Zero parse errors; no PS7 syntax/pwsh; profile/validator under 5.1. |
| AC-NFR-006 error resilience | **PASS (tested paths)** | Self-test negative cases; no `*.error`; status `errors: []`; OpenCode debug config clean; no Starship dependency. |
| AC-NFR-007 security/secrets | **PASS** | Secret scan clean; no service/auth/account files in repo/backups; no custom mods; no new dependencies. |
| AC-NFR-008 minimal footprint | **PASS** | Only expected repo/docs/evidence/backups; `herdr/mods` and `starship` empty. |
| AC-NFR-009 visual consistency | **PASS** | Validator palette parity across surfaces; screenshots consistent; active TUI caveat. |

## 9. Known limitations, deviations, unverified items

1. **AC-FR-007 / AS-04 / WC-08 unresolved:** blocked/done unfocused toast + sound + click-through not observed. Requires a manual or scripted agent run reaching blocked/done while another tab is focused.
2. **AC-FR-005 partial:** blocked/done/unknown status visuals and urgency ordering not observed live. Working/idle confirmed; OpenCode reports status.
3. **AC-FR-008 partial:** physical keypresses not injected (per Herdr guidance against pointer/key automation on the real display); `ctrl-shift-u` and plain Ctrl-key pass-through, `ctrl-alt-shift-escape` (documented built-in) untested.
4. **AC-FR-004 / TT-09 / WC-07 unverified:** pane drag, pointer selection/clicks, copy/paste/search shortcuts, right-click menu/link handlers.
5. **Display limits (AC-FR-009):** logical desktop 1536×864 (working 1536×816). Tested 1024×700, 1280×720, 1440×882, 1554×882 max. Exact 1440×900, 1920×1080, 2560×1440 not achievable on this display.
6. **Zoom 3.0 deviation:** Herdr stock global zoom clips tab title/terminal content at viewport edge on 1440-wide window; no layout overlap; reset restores.
7. **Active OpenCode TUI theme:** live TUI predates `cli.json` and keeps old theme until restarted; isolated TUI proves NIGHT CITY theme. Restart was skipped to avoid interrupting live agent work.
8. **OpenCode reload transient:** one immediate post-reload `plugin list` returned no plugins; subsequent checks list ponytail 5.3.3.
9. **Lone-pane/preview divergence:** single-pane tabs unframed/headerless under default `lone:false`; preview depicts framed state.
10. **Runtime-state deltas:** gpui-shell generated `mods/tabs/jsconfig.json` + `gpui-kit.d.ts` and app-managed data files changed in active home due normal use; all protected config hashes unchanged.
11. **Typing latency:** subjectively responsive, not instrumented vs `agent-usage`.

## 10. Rollback verification

- Backup manifest: `${NIGHT_CITY_BACKUP_DIR}/20261229-152936/MANIFEST.txt`; source and protected baseline hashes in same folder.
- Drill performed 2026-12-29: six targets + two empty created directories removed → `herdr-app status` `layout: agent-usage`, `errors: []`; OpenCode `reload` clean, `debug config` error-free, `plugin list` ponytail 5.3.3; standalone PS 5.1 stock prompt with no error; protected static hashes matched baseline.
- Re-integration reproduced all six targets byte-identically; night-city verified again and active layout returned to `agent-usage` with shared/view baseline hashes.
- Rollback instructions: `docs/INTEGRATION_LOG.md` §5 and `docs/M7_IMPLEMENTATION_REPORT.md` §8. No pre-existing target files exist to restore; remove NIGHT CITY targets only.

## 11. Definition of Done assessment

- [P] Validator + self-test pass; staged artifacts match SPEC table; no writes outside repo/approved integration targets: **met**.
- [I] Integration, backups, idempotence, rollback/re-integration, protected config hashes, OpenCode active health, PS 5.1 active profile: **met**.
- [I] AC-FR-001, 002, 006, 010 (isolated), 011; AC-NFR-002 (protected configs), 003, 004, 005, 006, 007, 008, 009: **met**.
- Remaining: complete manual verification for AC-FR-007, AC-FR-005 blocked/done/unknown, AC-FR-008 physical keys, AC-FR-004 drag/pointer items, TT-09, WC-07, AC-FR-009 display-limited sizes/zoom 3.0, active TUI restart. Therefore **NIGHT CITY v1.0 is not declared complete**; see `docs/FINAL_VALIDATION_REPORT.md`.
