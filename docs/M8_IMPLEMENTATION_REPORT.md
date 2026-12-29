# NIGHT CITY — M8 Implementation Report (Visual Refinement and Regression Testing)

Date: 2026-12-29
Requirements: FR-009, FR-011 (final visual check), NFR-001, NFR-004, NFR-008, NFR-009, regression of all FR/NFR
Acceptance: AC-FR-009, AC-FR-011, AC-NFR-001, AC-NFR-004, AC-NFR-008, AC-NFR-009; VR-01…VR-07; regression of AC-FR-001…010 and all NFRs

## 1. Modified / created files

| Path | Action | Notes |
|---|---|---|
| Staged artifacts (`herdr/`, `opencode/`, `powershell/`, `tools/`) | **none** | Freeze rule respected: no failing AC required a layout/theme/prompt change. |
| `docs/evidence/m8-*.png` | created (18 files) | Window/sidebar matrix, zoom matrix, Settings layout picker |
| `docs/M8_IMPLEMENTATION_REPORT.md` | created | This report |
| `docs/VALIDATION_REPORT.md` | created | Cumulative evidence log and AC/test matrix |
| `docs/FINAL_VALIDATION_REPORT.md` | created | Final gate summary and unresolved items |
| `docs/PROTOTYPE_NOTES.md` | appended | M8 section; notes closed |

Active app configurations were not changed by M8. Tests ran in an isolated Herdr home (`%LOCALAPPDATA%\Temp\opencode\herdr-night-city-m8`) with staged assets + copies of active `keys.json`/`settings.json`; active Herdr state remained `layout: agent-usage`, `errors: []`, zoom 1.0.

## 2. Test environment

| Item | Value |
|---|---|
| Herdr app | 0.1.21 (GUI process), display logical bounds 1536×864 / working area 1536×816, 125 % DPI |
| PowerShell | Windows PowerShell 5.1.26100.7019 (`pwsh` absent) |
| OpenCode | v2.6.7 |
| Git | 2.50.1.windows.1 |
| Starship | absent (Branch B; no dependency) |
| Window metrics | Physical pixels at 125 %; outer window vs `herdr-app shot` client capture differ by borders/title bar |

## 3. Responsive and sidebar matrix (AC-FR-009 / VR-01)

All requested sizes were set on the isolated window with Win32 `MoveWindow` (physical = logical × 1.25). At each window size, sidebar was returned to default 264 px, resized to 44 px rail, hidden via `layout.toggle --id sidebar`, and restored. `herdr-app status` reported `errors=[]` throughout.

| Requested logical size | Actual window (outer) | Actual logical | Screenshot size | Default 264 | Rail 44 | Hidden | Notes |
|---|---|---|---|---|---|---|---|
| 1024×700 | 1280×875 px | 1024×700 | 1262×866 | `m8-1024x700-default.png` | `m8-1024x700-rail44.png` | `m8-1024x700-folded.png` | Exact size achieved; header controls visible; typing checks passed in all three sidebar states (`M8_TYPING_DEFAULT_OK`, `M8_TYPING_RAIL44_OK`, `M8_TYPING_FOLDED_OK` via `hc send` + `hc read`) |
| 1280×720 | 1600×900 px | 1280×720 | 1582×891 | `m8-1280x720-default.png` | `m8-1280x720-rail44.png` | `m8-1280x720-folded.png` | Exact size achieved; no clipping/overlap |
| 1440×900 | 1800×1102 px | 1440×882 | 1782×1093 | `m8-1440x882-default.png` | `m8-1440x882-rail44.png` | `m8-1440x882-folded.png` | Height clamped from 900 to 882 logical by display/work area; width exact |
| 1920×1080 | 1942×1102 px | 1554×882 | 1924×1093 | `m8-1920x1080-actual-1554x882.png` | (states covered at max tag below) | — | Display-limited: clamped to max 1554×882 logical; requested size unavailable |
| 2560×1440 | 1942×1102 px | 1554×882 | 1924×1093 | `m8-max-1554x882-default.png` | `m8-max-1554x882-rail44.png` | `m8-max-1554x882-folded.png` | Display-limited: clamped to same max; sidebar states exercised at max |

Typing checks at 1024×700 used the active PowerShell prompt in the pane (`Write-Host M8_TYPING_..._OK`); output was confirmed in screen reads and in subsequent screenshots. Layout errors remained zero.

## 4. Zoom matrix (AC-FR-009 / WC-06 / VR-01)

Window set to requested 1440×900 (actual 1440×882, outer 1800×1102); `app.zoom_out`/`app.zoom_in` change zoom in 0.1 steps (confirmed by probing 0.9…0.5 and 1.1…3.0); `app.zoom_reset` returns to 1.0.

| Zoom | Command steps | Status | Screenshot | Observation |
|---|---|---|---|---|
| 0.5 | 5 × `app.zoom_out` | `zoom=0.5`, `errors=[]` | `m8-zoom-0.5.png` (1782×1093) | Entire UI scales down; sidebar/tab strip/terminal/header all visible; tiny text but no clipping/overlap |
| 1.0 | `app.zoom_reset` | `zoom=1.0`, `errors=[]` | `m8-zoom-1.0.png` (1782×1093) | Reference view |
| 2.0 | 10 × `app.zoom_in` | `zoom=2.0`, `errors=[]` | `m8-zoom-2.0.png` (1782×1093) | Everything larger, sidebar/tabs/header controls still fully visible; no overlap |
| 3.0 | 10 more × `app.zoom_in` | `zoom=3.0`, `errors=[]` | `m8-zoom-3.0.png` (1782×1093) | Stock Herdr global zoom scales the whole surface: tab title and terminal text clip at the viewport edge; header buttons remain reachable; no layout overlap/garbling; reset restores 1.0 |

**Deviation recorded:** the literal AC-FR-009 phrase “zoom scales without clipping” is not met at zoom 3.0 on the display-limited 1440-wide window; this is Herdr's stock global zoom behavior (no layout/theme property controls it) and does not break the layout. Zoom 0.5/1.0/2.0 pass.

## 5. Visual checks (VR-02…VR-07) and Settings preview (AC-FR-011 / IT-02)

| Test | Result | Notes |
|---|---|---|
| VR-01 reference screenshot matrix | **PASS with display limits** | 1024×700 default/rail/folded, 1280×720, 1440×882 (requested 1440×900), max 1554×882 (requested 1920×1080/2560×1440), zoom 0.5/1.0/2.0/3.0, side rail at each; split ×3 and zoomed from M3 (`m3-split-3.png`, `m3-zoomed.png`); full-screen program (`m5-opencode-tui.png`). |
| VR-02 palette | **PASS** | Validator recomputes all 24 color tokens/contrast; screenshots show dark navy surfaces, yellow focus/cursor, cyan prompt, magenta working/dirty/error, green done token. No automated pixel-diff; manual visual review. |
| VR-03 contrast/legibility | **PASS** | Foreground 16.27 on background, 14.85 on surface; status colors ≥ 4.5 (working 11.41, blocked 4.87, done 10.85, idle 6.13); PWM prompt text legible in `m8-*` and `m6-*`. Herdr update toast readable. Blocked/done notification toasts not triggered (AC-FR-007 limitation). |
| VR-04 header/tab clipping | **PASS** at zoom 1.0 | 1024×700 default/folded, 1280×720, 1440×882, and 1554×882 show tab label and `+`, Files, Changes controls without overlap; pane headers on splits fine (M3). Zoom 3.0 clipping noted above. |
| VR-05 preview similarity | **PASS with documented divergence** | `herdr-app do app.settings` in isolated app shows Layout **NIGHT CITY** with thumbnail preview and `In use`; theme Night City selected (`m8-settings-layout-picker.png`). Preview clearly matches structure family (sidebar, tabs, dark terminal content, cyan/yellow/magenta status dots, yellow accent). Preview SVG depicts a framed terminal while live lone single-pane view is unframed/headerless under default `lone:false`; split view matches framed depiction. |
| VR-06 cross-surface parity | **PASS (isolated OpenCode), active TUI pending restart** | Herdr theme/sidebar, shell prompt (cyan dir, yellow `❯`, magenta dirty/error), and isolated OpenCode TUI (blue-black surfaces, cyan accent/left bar) share palette tokens; validator checks hex parity across Herdr theme, OpenCode theme, and profile ANSI. Pre-existing live OpenCode TUI still shows prior theme until restarted. |
| VR-07 baseline diff | **PASS** | M8 screenshots match M1–M4 palette/layout intent: sidebar 264, tabs 36, no unintended drift in chrome/colors; only documented limitations differ. |
| IT-02 Settings layout picker | **PASS (isolated)** | Settings shows NIGHT CITY title, preview, `In use`; overlay closed cleanly (`errors=[]`). |

## 6. Performance, footprint, security (AC-NFR-001, NFR-004, NFR-007, NFR-008, NFR-009)

| Check | Command / result |
|---|---|
| Prompt render timing (two-line PS 5.1 prompt, 20 renders) | Non-repo avg **10.69 ms** (213.9 ms total); dirty repo avg **62.07 ms** (1241.3 ms); clean repo avg **62.67 ms** (1253.3 ms); baseline noop 0.007 ms. All ≤ 100 ms. |
| Typing responsiveness | Isolated Herdr accepted `hc send` input and echoed output promptly at all tested sizes/zoom; no measurable lag observed. Subjective echo latency vs `agent-usage` was not instrumented. |
| Processes / timers / polling | No NIGHT CITY background processes; staged files contain no timers, event registrations, jobs, or polling loops (only synchronous `.git` ancestor probe and one `git status` call in prompt; SVG has namespace URL; theme has schema URL). No `herdr/mods` custom entries. |
| Contrast recomputation | Validator PASS: fg/bg 16.27 (≥7); fg/surface 14.85; muted 7.89; dim 5.19; accent 14.76; working 11.41; blocked 4.87; done 10.85; idle 6.13; ansi checks ≥ 4.5. `settings.json` `minimum_contrast` unchanged. |
| Secrets | Validator secret scan PASS for staged files; no files named `service.json`, `auth.json`, `account.json` under repo or backups; backup contains only manifest/hash lists; no credential fragments. |
| Dependency/footprint | Branch B: Starship not installed, `starship/` empty; `herdr/mods` empty; `herdr/keys` absent (not in v1 table); repo files = SPEC artifacts + root docs + docs (incl. evidence) + backups; no fonts/images/icons/sounds/binaries/lockfiles added under staged dirs. Evidence: 48 PNG files (10.4 MB). |
| Active state preservation | `herdr-app status` final: `layout: agent-usage`, `zoom: 1.0`, `errors: []`; active `keys.json`/`settings.json`/`shared.json`/`view.json`/`layouts/agent-usage.json` and OpenCode protected hashes all equal baseline (see `docs/INTEGRATION_LOG.md`). |

## 7. Acceptance criteria and regression results

| Criterion | Result | Summary |
|---|---|---|
| AC-FR-009 responsive | **PASS with display-limited unverified sizes + zoom 3.0 deviation** | 1024×700 and 1280×720 exact; 1440×900 clamped to 1440×882; 1920×1080 and 2560×1440 not achievable (max 1554×882); sidebar default/44/hidden work at every tested size; typing works at 1024×700 states; zoom 0.5/1.0/2.0 clean, 3.0 viewport clipping (stock zoom) |
| AC-FR-011 layout identity & preview | **PASS** | Settings shows "NIGHT CITY" with valid preview, `In use`; title/preview fields and SVG safety validated; preview/lone-pane divergence documented |
| AC-NFR-001 performance | **PASS for measured items; typing latency subjective** | Prompt medians/avg ≤ 100 ms; no NIGHT CITY processes/timers; typing responsive in tests; no instrumented comparison vs `agent-usage` |
| AC-NFR-004 readability | **PASS** | Contrast recomputation + visual review at 100 % zoom (and 0.5/2.0/3.0) |
| AC-NFR-008 minimal footprint | **PASS** | Only expected artifacts/docs/backup/evidence; mods and starship empty |
| AC-NFR-009 visual consistency | **PASS** | Palette parity validator + screenshot comparison; active TUI caveat |
| Regression AC-FR-001…010 | **PASS for 001, 002, 006, 010, 011; PARTIAL 003, 004, 005, 008; UNVERIFIED 007** | See `docs/VALIDATION_REPORT.md` for per-criterion status and unverified items |
| Regression AC-NFR-002, 003, 005, 006, 007 | **PASS** | Protected hashes, rollback drill, PS 5.1 compatibility, error handling, secret/footprint checks |

## 8. Screenshots (M8, `docs/evidence/`)

- 1024×700: `m8-1024x700-default.png`, `m8-1024x700-rail44.png`, `m8-1024x700-folded.png`
- 1280×720: `m8-1280x720-default.png`, `m8-1280x720-rail44.png`, `m8-1280x720-folded.png`
- 1440×900 request (actual 1440×882): `m8-1440x882-default.png`, `m8-1440x882-rail44.png`, `m8-1440x882-folded.png`
- 1920×1080 request (actual max 1554×882): `m8-1920x1080-actual-1554x882.png`
- 2560×1440 request (same actual max): `m8-max-1554x882-default.png`, `m8-max-1554x882-rail44.png`, `m8-max-1554x882-folded.png`
- Zoom: `m8-zoom-0.5.png`, `m8-zoom-1.0.png`, `m8-zoom-2.0.png`, `m8-zoom-3.0.png`
- Settings: `m8-settings-layout-picker.png`

## 9. Known issues, deviations, unverified

1. **Display-limited sizes:** Exact 1440×900, 1920×1080, and 2560×1440 could not be reached on the current logical display (1536×864 work area 1536×816); maximum achieved 1554×882 logical. Wider/narrower real-display checks remain manual.
2. **Zoom 3.0:** Stock Herdr zoom causes horizontal viewport clipping at 1440 logical width; not fixable in layout JSON; no overlap or layout errors.
3. **Preview divergence:** SVG preview shows framed terminal; single-pane live view is unframed due `lone:false`. Identifiable and structurally consistent.
4. **Manual-interaction unverified (inherited):** pointer drag, pointer clicks, physical keyboard shortcuts, pane drag, copy/paste/search, right-click/link handlers, blocked/done notifications and statuses, active live TUI theme restart.
5. **Typing latency:** Subjective and not benchmarked against `agent-usage`.
6. **No staged artifact fixes were needed;** freeze rule held. No v1.0 completion declared (see `docs/FINAL_VALIDATION_REPORT.md`).

## 10. Rollback

- M8 made no active or staged artifact changes; only documentation/evidence files were added. Delete `docs/evidence/m8-*.png` and the M8 report docs to revert documentation.
- Full active rollback (M7 integration) is in `docs/M7_IMPLEMENTATION_REPORT.md` §8 and `docs/INTEGRATION_LOG.md` §5; rollback drill already verified and re-integration reproduced all six files byte-identically.
