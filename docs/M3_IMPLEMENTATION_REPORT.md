# NIGHT CITY — M3 Implementation Report (Terminal Tabs and Pane Styling)

Date: 2026-12-29
Requirement: FR-004 · Acceptance: AC-FR-004 · Tests: TT-01…TT-06, TT-10, VR-04

## 1. Modified / created files

| Path | Action | Notes |
|---|---|---|
| `herdr/layouts/night-city.json` | none in M3 | Already contained tabs block (36 px, `tabs` mod) and terminal pane (gap 6, radius 6, 1 px border, 1 px `accent` focus, 28 px top `pane` header). Final SHA-256 `632AFDFE…A8846`. |
| `herdr/layouts/night-city.svg` | none in M3 | Already depicted pane frame, gap, and header. SHA-256 `960AC0F7…1813`. |
| `docs/evidence/m3-*.png` | created | Isolated live screenshots (see §4). |
| `docs/M3_IMPLEMENTATION_REPORT.md` | created | This report. |
| `docs/PROTOTYPE_NOTES.md` | appended | M3 section. |

No changes to active app directories in M3; no new mods; no new dependencies.

## 2. Validation commands and results

All live checks ran in an isolated Herdr app home (`%LOCALAPPDATA%\Temp\opencode\herdr-night-city-m3`) seeded with staged theme/layout/SVG plus copies of active `keys.json`/`settings.json`, a unique `HC_SESSION`, and test-core cleanup afterward. Active Herdr instance and active config were untouched (verified with `herdr-app status` → layout `agent-usage`, `errors: []`).

| Check | Command / action | Result |
|---|---|---|
| Static validation | `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1` | PASS, exit 0 (layout JSON, ids, allowed mods, palette, SVG, secrets) |
| Self-test | `... -SelfTest` | PASS, 35 PASS / 0 FAIL, exit 0 |
| Isolated tab workflow | `herdr-app do space.new --name night-city-test --folder <repo> --tab Shell`; `tab.new --name Build`; `tab.new --name Logs`; `tab.rename --name "Logs Renamed"`; `tab.select --index 2`; `tab.close --id <id> --confirmed true` | All `{"ok": true}`; tab list/selection/closing reflected correctly; single-pane screenshots captured |
| Splits | `herdr-app do pane.split --direction right`; `pane.split --direction down` | Three panes in active tab; 6 px gaps; rounded 6 px frames; focused pane border yellow (`accent`); non-focused border `border`; screenshots `m3-split-3.png` |
| Zoom | `pane.zoom` twice (zoom then unzoom) | Zoomed pane fills workspace; unzoom restores split layout; `m3-zoomed.png`; `errors: []` |
| Headers | Visual inspection of split/pane headers | Title/folder/controls visible at 1280 logical width without overlap; single-pane tab is unframed/headerless under default `lone:false` (see §5) |
| Long output / scrollback | 150-line `Write-Host` loop; `terminal.scroll --lines -8` | Output legible; scrollback moved; `m3-long-output.png`, `m3-long-output-scrolled.png` |
| Full-screen program | `opencode --standalone` in a Herdr terminal (M4/M5 capture) | Legible, no padding artifacts; `m3-after-opencode.png` after exit |
| Status checks | `herdr-app status` throughout | `errors: []`, `overlays: []` |

## 3. Acceptance criteria results

| Criterion | Result | Evidence / notes |
|---|---|---|
| AC-FR-004 tabs show/select/close/rename | **PASS** (commands) | All tab actions succeeded via `herdr-app do`; physical keypresses for these actions are covered under AC-FR-008 and remain unverified. |
| AC-FR-004 6 px gaps, 6 px radius, focused yellow border, header 28 px | **PASS** | Validator and live split screenshots; focus border uses `accent` (#FCE300). |
| AC-FR-004 header title/folder/controls without overlap | **PASS with caveat** | Observed title/folder/buttons in split panes. Branch display not verified (repo is not a Git working tree). |
| AC-FR-004 full-screen and long output legible; input/selection | **PASS (readability/scroll)** | OpenCode TUI and 150-line output captured; drag and pointer selection not tested. |
| Failure conditions (clipping, wrong focus border, unreadable program, padding broken, tab regressions) | **None observed** | Screenshots reviewed manually. |

## 4. Screenshots

| File | State |
|---|---|
| `docs/evidence/m3-split.png` | Earlier active-state split with OpenCode/sidebar (reference) |
| `docs/evidence/m3-split-3.png` | Isolated 3-pane split (right + down) |
| `docs/evidence/m3-zoomed.png` | Zoomed pane |
| `docs/evidence/m3-sidebar-264.png` | Sidebar 264 px + work area |
| `docs/evidence/m3-long-output.png` | 150-line terminal output |
| `docs/evidence/m3-long-output-scrolled.png` | After `terminal.scroll --lines -8` |
| `docs/evidence/m3-after-opencode.png` | Terminal after leaving full-screen OpenCode |

## 5. Known issues, deviations, unverified

1. **Single-pane framing:** With default `lone:false`, a single-pane tab has no frame or header; framing/headers appear only with splits/multiple panes. This follows SPEC FR-004 and was accepted in M2/M3. The SVG preview depicts the framed state (documented divergence in M8).
2. **Pane drag unverified:** No pointer automation was performed on the real display (Herdr guidance); drag-to-resize remains a manual check.
3. **Physical keyboard shortcuts:** Tab/split/zoom commands were executed via CLI; physical key events were not injected.
4. **Branch in header:** Not verified because the repository is not a Git working tree.
5. **Full-screen color clash:** OpenCode's own theme controls its palette; no NIGHT CITY modification to terminal rendering.

## 6. Rollback

- No active files were written and no staged artifacts changed in M3.
- Remove M3 evidence files (`docs/evidence/m3-*.png`) and this report if reverting documentation.
- Active rollback for the later M7 integration is documented in `docs/INTEGRATION_LOG.md` and `backups/20261229-152936/MANIFEST.txt`.
