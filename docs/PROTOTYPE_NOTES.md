# NIGHT CITY — Prototype Notes

## M1 — Herdr Theme and Base Layout

Date: 2026-12-28
Scope: prototype gate [P] for M1 plus a live, **isolated** Herdr verification run. No active Herdr/OpenCode/Starship/PowerShell configuration was created, modified, or deleted. M2 was not started.

### 1. Files created (all inside the repo)

| File | Purpose |
|---|---|
| `herdr/themes/night-city.json` | Night City theme (SPEC §1 / FR-001): top-level `background`, `foreground`, `selection`, `cursor`, `ansi[16]`, and `colors` overrides for all 23 documented theme color names |
| `herdr/layouts/night-city.json` | Base layout (SPEC §2 / FR-002): root row; `sidebar` column (264 px, min 44, max 420, `chrome`) with shipped `spaces` (weight 1) and `agents` (weight 2); `work` column with `tabs` block (36 px) and `terminal` block (`tab: "active"`, pane gap 6, radius 6, `background` fill, `border`, `accent` focus, `pane` header 28 px top always) |
| `herdr/layouts/night-city.svg` | Layout preview asset (FR-011), hand-authored flat SVG, 800×500 viewBox, palette-only colors, no scripts/external refs/fonts |
| `tools/validate-night-city.ps1` | Read-only validator (PS 5.1, ASCII-only, zero dependencies): theme palette, layout structure/ids/mods/forbidden fields, SVG safety, palette membership, secret scan, contrast table, optional files, `-SelfTest` |
| `docs/evidence/m1-default.png` | Real Herdr screenshot of `night-city` (isolated home) |
| `docs/PROTOTYPE_NOTES.md` | This file |

No files were created under `herdr/mods/` (empty, confirmed by validator).

### 2. API verification performed before implementation

Re-read/checked:
- Approved specs: `SPEC.md`, `docs/DESIGN_SYSTEM.md`, `docs/API_CONTRACTS.md`, `docs/ACCEPTANCE_CRITERIA.md`, `IMPLEMENTATION_PLAN.md` (M1).
- Installed Herdr manual `%USERPROFILE%\.config\herdr-app\AGENTS.md` (theme fields, layout nodes, pane frames, root-only look, title/preview, theme-name scoping, `HERDR_APP_HOME`).
- Installed shipped layouts `main.json` / `win98.json` and shipped themes `atom-one-dark.json` / `win98.json` (read-only) for real-world field usage.
- `herdr-app --help`: confirmed `Home: ~/.config/herdr-app (HERDR_APP_HOME picks another)`.
- `herdr-app commands` (JSON): confirmed `layout.switch (name)`, `layout.toggle (id)`, `layout.resize (id, px, weight)`, `layout.reset (name)`, `overlay.close (id)`, `app.quit ()`.
- `mod.json` of `spaces`, `agents`, `tabs`, `pane`, `toast`: all exist, `place: none`; usable in a personal layout.

Live API confirmations (in an isolated app home):
- `herdr-app do layout.switch --name night-city` → `{"ok": true}`; `herdr-app status` → `"layout": "night-city"`, `"errors": []`.
- Theme + layout loaded without errors; theme colors observable live (yellow cursor, cyan working status, dark chrome).
- Default `lone` (false) means a single-pane tab draws **no** pane frame/header; only split tabs do. `"lone": true` is the verified option to frame a lone pane (shipped `main.json` uses it). Recorded in API_CONTRACTS §2/§4.

### 3. Isolation method and "no overwrite" confirmation

- A separate Herdr app home was created at `%LOCALAPPDATA%\Temp\opencode\herdr-night-city-m1` and the three staged artifacts were copied into its `layouts/` and `themes/` folders. `herdr-app.exe` was launched with `HERDR_APP_HOME` pointed at that folder. Herdr initialized that home with its own shipped files; nothing outside the temp folder and the repo was written.
- The first-run welcome overlay was dismissed in the isolated home by seeding `shared.json` with `frame.welcomed: "skipped"` (isolated home only) and relaunching.
- The isolated app was quit (`app.quit`) and the temp home deleted after capture. Only the user's original `herdr-app` process remains.
- Active Herdr home verification after the run:
  - `keys.json`, `settings.json`, `shared.json`, `view.json`, `layouts/agent-usage.json`, `mods/agent-usage/main.js`, `mods/agent-usage-agents/main.js`, `mods/agent-usage-tabs/main.js` → SHA-256 identical before/after (8/8, `Compare-Object` empty; hashes stored in temp `m1-baseline/`).
  - Active layouts still only `agent-usage.json, main.json, terminals.json, win98.json, win98.svg`; themes only `atom-one-dark.json, win98.json`.
  - `night-city` layout/theme/SVG absent from the active home.
  - PowerShell profile still absent; Starship still absent.
- No active configuration was overwritten because no active files were written at all.

### 4. Validation commands and results

Ran with Windows PowerShell 5.1 (`powershell.exe -NoProfile -ExecutionPolicy Bypass`):

| Command | Result |
|---|---|
| `tools\validate-night-city.ps1` | **VALIDATION PASSED**, exit 0. PASS for theme, layout, SVG, palette membership, secret scan, contrast table, empty `herdr\mods`; optional OpenCode/Starship/profile files SKIP (not present) |
| `tools\validate-night-city.ps1 -SelfTest` | **SELFTEST PASSED**, exit 0. 22 PASS lines covering hex, ANSI length, unknown color key, bad hex, malformed JSON, valid/unknown mod/duplicate id/missing sidebar/forbidden `window_blur`/raw hex/wrong theme, SVG valid/script/external image/non-palette hex, secret pattern/clean, no-BOM, contrast table |
| `herdr-app status` (isolated `HERDR_APP_HOME`) | `"layout": "night-city"`, `"errors": []`, `"zoom": 1.0`, no overlays |
| `herdr-app shot docs\evidence\m1-default.png` | PNG saved (1600×1031 physical pixels) |

Contrast re-computed from the actual theme JSON (matches DESIGN_SYSTEM §1.4): foreground/background 16.27, foreground/surface 14.85, muted/surface 7.89, dim/surface 5.19, accent/background 14.76, accent_foreground/accent 14.76, working/surface 11.41, blocked/surface 4.87, done/surface 10.85, idle/surface 6.13; ANSI red/blue/magenta/cyan/bright-black on background 5.52 / 5.80 / 6.21 / 12.49 / 4.95.

Note: the validator file is intentionally ASCII-only. An earlier draft contained an em dash and failed to parse in Windows PowerShell 5.1 (no-BOM files are read as ANSI); replaced with ASCII. This is itself a confirmation of NFR-005's constraint.

### 5. Screenshot comparison with `docs/DESIGN_SYSTEM.md`

Screenshot: `docs/evidence/m1-default.png` (isolated home, one space with two PowerShell tabs, app zoom 1.0). Physical window 1600×1031 px; the 264 logical-px sidebar measures ~330 physical px, consistent with **125 % Windows display scaling** (inferred, not separately recorded from OS settings).

| Design System item | Expected | Observed in screenshot | Verdict |
|---|---|---|---|
| Terminal background / text | `#0B0F14` / `#E6EDF3` | Near-black pane, light text, sharp glyphs | Match (visual) |
| Cursor | `#FCE300` | Yellow block cursor at prompt | Match |
| Sidebar surface | `chrome` `#0E141B`, 1 px `border` right divider | Dark chrome sidebar, visible divider at ~330 physical px | Match |
| Sidebar proportions | 264 px default (≈18.3 % of 1440) | 330 / 1600 physical = 20.6 %; logical 264 / 1280 = 20.6 % (same proportion at this window width; 1440 reference not tested in M1) | Match within window-width difference |
| Spaces / Agents split | weight 1 : 2 | Spaces top ~1/3, Agents bottom ~2/3, both lists visible | Match |
| Tab strip | 36 px logical, `chrome`, shipped `tabs` mod | ~45 physical px (= 36 × 1.25) chrome strip with tabs and Files/Changes buttons | Match |
| Typography | JetBrains Mono 14, Geist UI | Monospace terminal text at expected size; UI text from shipped mods | Match (visual) |
| Status colors | working cyan, idle neutral | "Working 1" in cyan with cyan dot; "Idle 1" neutral with gray dot | Match |
| Pane frame / header / yellow focus border | 1 px `border`, focus `accent`, 28 px `pane` header, gap 6, radius 6 | **Not visible** in single-pane tab (no frame/header drawn with default `lone: false`) | Deviation from visual expectation; consistent with SPEC FR-004 ("`lone` left at default") — to be exercised with split panes in M3 |
| System title bar | Kept (root `titlebar` omitted) | Dark system title bar with minimize/maximize/close visible above the layout | Match |
| Tab strip right-side buttons | Not depicted in preview SVG | Files / Changes buttons shown by shipped `tabs` mod | Minor preview divergence (noted for M8 VR-05) |
| Preview SVG vs live | Structure and palette family | SVG shows sidebar, spaces/agents, tabs, framed terminal with header and yellow focus border; live screenshot lacks frame in single-pane and shows Files/Changes buttons | Expected M3/M8 refinement |

### 6. Deviations and known limitations

1. **No pane frame/header in single-pane tabs (M1 live):** Herdr draws the pane frame/header only when a tab is split unless `"lone": true`. SPEC FR-004 leaves `lone` at default, so the M1 screenshot shows a bare single pane. M3 will validate the framed state with split panes; if the always-framed look is preferred for single panes, set `"lone": true` via a small SPEC amendment (option is verified). No change made now.
2. **Screenshot state:** only the default single-pane state was captured. Split/zoom/full-screen/rail/narrow-window states are M3/M8 and were not tested.
3. **Display scaling:** physical screenshot is 1600×1031; logical proportions assume 125 % scaling. The 1440×900 reference proportion was not captured in M1 (window was not resized, to avoid altering shared window state in the isolated home).
4. **Welcome overlay:** first launch of a fresh isolated home shows the Herdr welcome overlay over the layout; it was skipped in the isolated home only. This is Herdr first-run behavior, not a NIGHT CITY artifact.
5. **Validator limits:** it validates the documented Herdr theme/layout subset and DESIGN_SYSTEM palette; it is not a full JSON Schema and does not validate every Herdr field. `herdr-app status` is the final authority. `opencode`/`starship`/`powershell` checks are stubs that activate only when those artifacts exist (M5/M6).
6. **Tooling:** no package manager/test framework was added; tests ran with PS 5.1 built-ins. Hashes of the protected active files are in temp (`%LOCALAPPDATA%\Temp\opencode\m1-baseline\protected-before.sha256` / `protected-after.sha256`), not in the repo.
7. **No integration performed:** nothing was copied to the active Herdr home, and the active layout remains `agent-usage`. [I] gate items from M1 (active integration, `docs/INTEGRATION_LOG.md`) are deferred to M7 per plan.

### 7. M1 status

- [P] criteria: AC-FR-001 static palette/schema checks, AC-FR-002 static layout checks, AC-FR-011 asset checks, AC-NFR-004 static contrast, validator + self-test, `herdr-app` isolated load with `errors: []` and screenshot — **passed**.
- [I] criteria: not performed (integration deferred to M7; no approval to change active configs requested or used).
- Next milestone M2 (sidebar and navigation) intentionally **not started**.

---

## M2 — Sidebar and Navigation

Date: 2026-12-28
Scope: M2 prototype gate [P] plus live verification in a throwaway isolated Herdr home (`%LOCALAPPDATA%\Temp\opencode\herdr-night-city-m2`) using Herdr app 0.1.21. The isolated home held copies of the staged theme/layout/SVG plus copies of the user's active `keys.json` and `settings.json`; it was deleted after capture. No active configuration was created, modified, or deleted. M3 was not started.

### 1. Changes

| File | Change |
|---|---|
| `herdr/layouts/night-city.json` | Sidebar divider gains the verified optional `"hover": "accent"` and `"active": "accent"` colors (manual: row/column `divider` hover/active) so the resizable sidebar boundary shows an accent on hover/drag. All other fields are unchanged: sidebar `264` px, `min 44`, `max 420`, `background: "chrome"`, `divider` 1 px `border`, shipped `spaces` (weight 1) and `agents` (weight 2) mods, default `resizable` true. |
| `docs/API_CONTRACTS.md` | §4 M2 confirmation of resize clamp, rail, and toggle behavior. |
| `docs/PROTOTYPE_NOTES.md` | This M2 prototype/validation record. |
| `docs/evidence/m2-*.png` | Isolated live screenshots (sidebar default, rail, 44 px, hidden, min/max clamps, space/agent navigation). |

No changes to `herdr/themes/night-city.json`, `herdr/layouts/night-city.svg`, `tools/validate-night-city.ps1`, `keys.json`, `settings.json`, `herdr/mods/`, or any active app file. The sidebar structure in M1 already matched M2's static requirements; M2 confirmed it live and added only the divider interaction colors.

### 2. Validation commands and results

| Check | Command / action | Result |
|---|---|---|
| Static validation | `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1` | **VALIDATION PASSED**, exit 0 (theme, layout, SVG, palette, secrets, contrast, empty `herdr\mods`) |
| Validator self-test | `... -File tools\validate-night-city.ps1 -SelfTest` | **SELFTEST PASSED**, exit 0 |
| Isolated launch | `HERDR_APP_HOME=<iso> herdr-app.exe`; `herdr-app do layout.switch --name night-city`; `herdr-app status` | `{"ok": true}`; status `"layout": "night-city"`, `"errors": []`, `"overlays": []` |
| Default sidebar | `herdr-app shot docs\evidence\m2-sidebar-264.png` | Sidebar visible, 330 physical px = 264 logical px at 125 % scaling; 4 spaces, 2 agents, selected row `#22384A`, chrome `#0E141B`, no errors |
| Resize to 100 | `herdr-app do layout.resize --id sidebar --px 100` | `{"ok": true}`; sidebar 125 physical px = 100 logical px; compact rail drawn (space numbers 1-4 with color dots, agent rows 1/2 with cyan/neutral dots) |
| Resize to 44 | `... --px 44` | `{"ok": true}`; sidebar 55 physical px = 44 logical px; narrow rail drawn |
| Max clamp | `... --px 500` | `{"ok": true}`; clamped to 525 physical px = 420 logical px (max) |
| Min clamp | `... --px 10` | `{"ok": true}`; clamped to 55 physical px = 44 logical px (min) |
| Restore | `... --px 264` | Restored to default width; screenshot `m2-sidebar-264.png` baseline reproduced |
| Hide / show toggle | `herdr-app do layout.toggle --id sidebar`, screenshot, then toggle again | Hidden: sidebar absent, tabs/terminal begin at window left edge (workspace gets full width), `errors: []`; toggled back: sidebar restored at 264; `overlays: []` |
| Space navigation | `space.select --index 2`, `space.next` ×2, `space.prev`, `space.select --index 1` | Focus moved contact → recharge-point → ethora → night-city-herdr → ethora → contact; `layout` stayed `night-city`; `errors: []`; screenshots `m2-nav-space-2.png` shows recharge-point row selected |
| Agent navigation | `agent.next`, `agent.prev`, then restore `space.select --index 1` | Focus agent changed (t1p → t12 → t1p) and space followed the agent list; `errors: []`; screenshot `m2-nav-agent-next.png` |
| Keyboard binding map | Read-only check of active `keys.json` + `herdr-app commands` | `ctrl-shift-b` → `layout.toggle:sidebar`; `alt-1…9` → `space.select:1…9`; `ctrl-shift-pageup/pagedown` → `space.prev`/`space.next`; `alt-up/down` → `agent.prev`/`agent.next`. All target commands exist with expected arguments. `keys.json` hash unchanged. |
| Active home preservation | SHA-256 vs M1 baseline; active `herdr-app status` | 8/8 protected files MATCH; active layout still `agent-usage`; `errors: []`; no `night-city` files in active home; no `*.error`; `backups/` untouched |
| Cleanup | Close isolated app (`app.quit`), delete isolated temp home | Isolated app gone; temp home removed; active Herdr process untouched |

### 3. M2 acceptance criteria

| Criterion | Result | Evidence |
|---|---|---|
| AC-FR-003 Sidebar: ids, sizes, chrome, shipped mods, resizable, rail, fold/hide | **PASS** (static + isolated live) | Validator PASS; sidebar 264/44/420, chrome, 1 px border divider, weights 1:2, `spaces`/`agents` shipped mods; 4 spaces and 2 agents rendered; resize clamped at 44/420; rail at 100 and 44; toggle hides and restores; no console/layout errors. Row clicks were exercised via equivalent commands, not pointer automation. |
| AC-FR-008 Keyboard (M2 rows: `ctrl-shift-b`, `space.*`, `agent.*`) | **PASS for binding map + command behavior; physical keypress NOT VERIFIED** | Active `keys.json` unchanged and contains the bindings; all target commands exist and were executed against the isolated app with observable state changes. Actual key events were not injected because Herdr's own agent guidance forbids pointer/key automation on the person's real display. Manual key press remains for the reviewer. |
| AC-FR-009 Responsive (M2 partial: default/rail/fold) | **PASS (partial, M8 matrix deferred)** | Default 264, rail at 100/44, hidden and restored at the live isolated window (~1280×816 logical at 125 % scaling). Full window-size/zoom matrix is M8. |
| IT-03 Existing layouts preserved | **PASS for active preservation; full switch matrix at integration** | 8/8 protected hashes MATCH; active layout remains `agent-usage`; `errors: []`. Isolated home had no `agent-usage` copy, so active switch-back matrix is deferred to the integration gate (M7). |
| TT-08 Sidebar interaction | **PASS (resize/rail/fold/toggle); pointer clicks not automated** | See resize/toggle rows above; rail appears under 160 px with usable markers. |
| CV-01 / CV-02 validator re-run after M2 edit | **PASS** | Both commands exit 0. |

### 4. Deviations, limitations, and known issues

1. **`ctrl-shift-b` hides rather than folds to 44 px:** `layout.toggle:sidebar` hides/shows the sidebar node; folding to 44 px is done by resizing (`layout.resize --id sidebar --px 44`) or by the shipped sidebar button, which is not part of this layout. Both states were verified; the workspace receives the freed width in both. This matches SPEC FR-003 "fold/hide".
2. **Physical key presses and pointer clicks/hover were not automated:** Herdr's installed skill says never experiment with pointer/key automation on the person's real display. All bound commands were executed through `herdr-app do`, and the binding map was verified from the unchanged `keys.json`. The divider's hover/active accent colors are configured and verified as valid fields, but the hover/drag color transition itself was not visually observed. Recommend a quick manual key/pointer check (Alt+1/2, Ctrl+Shift+PageUp/PageDown, Alt+Up/Down, Ctrl+Shift+B, hover the sidebar divider).
3. **Rail click targets not pointer-tested:** At 100 and 44 px the compact rail renders the space numbers and status dots; click behavior is Herdr's shipped `spaces`/`agents` mod behavior. Not modified or wrapped.
4. **No active integration:** M2 was verified in an isolated home only, consistent with the AGENTS.md approval rule; [I] integration and backup manifest remain for the integration gate (M7). `backups/` is still empty and untouched.
5. **M1 carry-over:** A lone single-pane tab still has no pane frame/header under default `lone:false` (M3 decision). OpenCode TUI appearance inside the pane is M5. Pane header/tab styling is M3.
6. **Screenshots stored under `docs/evidence/`** as documentation evidence (not in active app dirs or backups).

### 5. M2 status

- [P] static validation and self-test: **passed**.
- Isolated live verification (launch, switch, sidebar resize/rail/clamp/toggle, space/agent navigation, screenshots, active-home preservation): **passed**.
- Active integration [I]: **not performed** (deferred, no approval used).
- Next milestone M3 (terminal tabs and pane styling) intentionally **not started**.

---

## M3 — Terminal Tabs and Pane Styling

Date: 2026-12-29. Scope: [P] validator plus isolated Herdr 0.1.21 verification in `%LOCALAPPDATA%\Temp\opencode\herdr-night-city-m3` (seeded staged theme/layout/SVG + copies of active `keys.json`/`settings.json`; unique `HC_SESSION`; test cores stopped after; active app unaffected).

- **Changes:** No staged artifact change was required. `herdr/layouts/night-city.json` already carried the verified tabs block (36 px, `tabs` mod) and terminal block (`tab: active`, pane gap 6, radius 6, border 1 px `border`, focus 1 px `accent`, header 28 px top always using shipped `pane` mod). `herdr/layouts/night-city.svg` already depicted pane framing and header; unchanged. Evidence added under `docs/evidence/m3-*.png`; report added at `docs/M3_IMPLEMENTATION_REPORT.md`.
- **Isolated live checks:** `space.new`; `tab.new Build`; `tab.new Logs`; `tab.rename`; `tab.select --index`; `tab.close --id <id> --confirmed true`; `pane.split --direction right` and `down`; focus accent border visible; headers show title/folder/controls without overlap; `pane.zoom` twice (zoom/unzoom); 150-line long output and `terminal.scroll --lines -8` verified scrollback; full-screen `opencode --standalone` legible; `status.errors: []` throughout.
- **Evidence:** `m3-split.png`, `m3-split-3.png`, `m3-zoomed.png`, `m3-sidebar-264.png`, `m3-long-output.png`, `m3-long-output-scrolled.png`, `m3-after-opencode.png`.
- **Deviations/unverified:** `pane drag` was not performed (no pointer automation on the real display). Under default `lone:false`, a lone single-pane tab is unframed/headerless (live view); the SVG preview depicts the framed multi-pane state. Branch display in the pane header was not verified in a Git repo.

## M4 — Agent Status Components

Date: 2026-12-29. Scope: [P] theme/contrast check plus isolated OpenCode 2.6.7 inside isolated Herdr (`m4-opencode-*.png`), and observation of active Herdr sidebar.

- **Changes:** No theme/layout artifact change; status tokens (`working #00E5FF`, `blocked #FF2E63`, `done #2EE6A6`, `idle #8A9BA8`, `unknown #7C8E9D`) already validated and unchanged. No custom mods. Evidence/report added.
- **Observed:** OpenCode 2.6.7 reports to Herdr: active sidebar `Working 1 night-city-herdr · OC` in cyan, `Idle 1 recharge-point · OC` in grey; isolated OpenCode `Idle 1` grey row. Pane headers show title/folder (Herdr-owned); a separate idle label was not observed in the pane header. `settings.json` hash unchanged; `sounds.enabled` remains stock; no notification assets.
- **Not observed / unverified:** blocked/done/unknown visual states, urgency ordering beyond one working + one idle agent, unfocused toast/sound, toast click-through. No statuses were faked.
- **Evidence:** `m3-split.png` (active sidebar earlier state), `m4-opencode-agent.png`, `m4-opencode-header.png`.

## M5 — OpenCode Custom Theme

Date: 2026-12-29. Gate 1 verified OpenCode 2.6.7 V2 theme support (see `docs/API_CONTRACTS.md` §8; official docs `https://opencode.ai/docs/themes/` fetched 2026-12-29 plus isolated TUI verification).

- **Changes:** created `opencode/themes/night-city.json` (complete V2 `base` + `dark` palette from Design System hexes; SHA-256 `765F45DC…74B0`); extended `tools/validate-night-city.ps1` with OpenCode V2 schema/palette checks; updated `docs/API_CONTRACTS.md`; evidence/report added. Active integration (`cli.json` selector + theme) happened in M7.
- **Isolated live checks:** isolated XDG config + theme + `cli.json`; `opencode --standalone` inside isolated Herdr; themed screenshot `m5-opencode-tui.png` vs default-theme `m5-opencode-default.png` (blue-black surfaces, cyan accent/left bar vs blue accent/grey panel); TUI reached `Idle` and sidebar showed the agent; active OpenCode service (port 28894 / PID 12364) was not killed. `opencode --standalone debug config` worked in isolation.
- **Limitations:** D-002 precedence `opencode.json` vs `opencode.jsonc` unresolved and not needed (selector lives in `cli.json`; `tui.json` unchanged and ignored for theme selection). Immediately after one `opencode reload`, one `plugin list` call returned `No plugins found`; retries ~2 s later showed `ponytail 5.3.3` (transient reload race). Active TUI process running before integration keeps its prior theme until restarted (not restarted to avoid interrupting live work).

## M6 — PowerShell 5.1 Prompt (Branch B)

Date: 2026-12-29. D-003 resolved as **Branch B**: Starship absent, no dependency installed.

- **Changes:** created `powershell/profile.ps1` (SHA-256 `C0941D9B…81A8`): two-line prompt, cyan directory (`#00E5FF`), yellow `❯` (`#FCE300`), clean Git branch yellow / dirty `branch*` magenta (`#FF2E63`), magenta `✗` error marker on failed command, single `git -C <cwd> status --porcelain=v2 --branch` call inside a `.git` ancestor probe, restores `$LASTEXITCODE`, idempotent, ASCII-only file bytes with non-ASCII glyphs built from `[char]` codes, PS 5.1 syntax only. Extended validator with PS 5.1 parse, ASCII/PS7 syntax, palette, and prompt contract checks. No `starship/starship.toml` created.
- **Live checks:** Windows PowerShell 5.1.26100.7019 only; zero parse errors; no `pwsh`/`??`/`?.`/`-Parallel`; re-source idempotent; non-repo no git output/errors; clean `main` yellow, dirty `main*` magenta; `cmd /c exit 1` shows `✗`, next success clears it; Herdr terminal captures `m6-prompt-nonrepo.png`, `m6-prompt-clean.png`, `m6-prompt-dirty.png`, `m6-prompt-error.png`, `m6-prompt-recovered.png`, `m6-prompt-herdr-repo-nogit.png`; timing 20 renders: non-repo 10.69 ms avg, dirty repo 62.07 ms avg, clean repo 62.67 ms avg (≤100 ms) — M8 rerun. Active profile copy loaded standalone and in a temp Git demo (`main` yellow, `~` shortened to `~`/`~\...` path).

## M7 — Full Integration

Date: 2026-12-29. Authorized active integration executed with backup first: `backups/20261229-152936/` (`MANIFEST.txt`, `baseline-herdr-app-sha256.txt` 590 files, `baseline-opencode-protected-sha256.txt` 6 entries, `source-sha256.txt` 5 sources).

- **Integrated (6 new files, all pre-state ABSENT):** active Herdr `themes/night-city.json`, `layouts/night-city.json`, `layouts/night-city.svg`; `Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1`; OpenCode `themes/night-city.json`, `cli.json` (approved selector, 114 bytes, SHA-256 `1E913DB3…F2D8`).
- **Guard/idempotence:** integration script (temp, not a repo artifact) refuses to overwrite any existing differing target (tested on temp fixture, exit 2); second run SKIP identical for all six and wrote 0 files. No protected config file was edited.
- **Active checks:** `herdr-app status` `errors: []` before/after switch cycles; layout switch cycle `agent-usage → night-city → agent-usage → main → agent-usage` OK; `shared.json` returned to baseline hash `F7F2920B…E280` and `view.json` stayed `DC820D7F…45A3`; screenshots `m7-active-night-city.png`, `m7-active-agent-usage.png`, `m7-active-main.png`; OpenCode `v2.6.7`, `debug config` error-free (same 2 documents), `plugin list` → ponytail 5.3.3, `reload` OK; active profile loads standalone (PS 5.1, two-line colored prompt, `main` in temp Git demo).
- **Rollback drill + re-integration:** six targets and the two empty created directories removed; status `errors: []`, layout `agent-usage`, OpenCode clean (ponytail), standalone PS stock prompt, baseline protected hashes identical; re-integration copied all six byte-identically; night-city re-verified (`m7-reintegrated-night-city.png`), then switched back to `agent-usage` (shared/view baseline). Details in `docs/INTEGRATION_LOG.md` and `docs/VALIDATION_REPORT.md`.
- **Runtime state classification:** active home baseline 590 files; current 596. Added: 3 NIGHT CITY files above + 3 app-generated runtime files (`mods/tabs/jsconfig.json`, `mods/tabs/gpui-kit.d.ts` written by gpui-shell when the shipped `tabs` mod loads — also generated in isolated homes; `data/agents/store.json`). Changed: `data/sheet-side/store-cbdbec780f143f28.json`, `data/sheet-tabs/store.json` (normal app-managed state). All protected static configs and shipped mod files unchanged.
- **Limitations:** active pre-existing OpenCode TUI process still displayed its old theme after `cli.json` creation; new isolated TUI proves theme. `gpui-shell` generated files are not NIGHT CITY artifacts.

## M8 — Visual Refinement and Regression Testing

Date: 2026-12-29. Freeze rule observed: no staged artifact changes were needed (no failing-AC fix applied); evidence and reports added.

- **Window/sidebar matrix (isolated Herdr, display logical bounds 1536×864 / work area 1536×816, 125% DPI):** 1024×700 logical and 1280×720 achieved exactly; 1440×900 request clamped to 1440×882; 1920×1080 and 2560×1440 requests both clamped to 1554×882 (actual max; display-limited). At each tested size: default sidebar 264, sidebar 44 px rail, sidebar hidden; screenshots `m8-<size>-default.png`, `-rail44.png`, `-folded.png`; at 1024×700 all three states accepted `hc send` + `hc read` typing checks (`M8_TYPING_DEFAULT_OK`, `M8_TYPING_RAIL44_OK`, `M8_TYPING_FOLDED_OK`); header controls (`+`, Files, Changes) visible and tab strip usable; `errors: []` throughout.
- **Zoom matrix (window 1440×882):** `app.zoom_out`/`app.zoom_in` steps 0.1; 0.5, 1.0, 2.0, 3.0 captured (`m8-zoom-0.5.png` … `m8-zoom-3.0.png`), reset restores 1.0, `errors: []`. 0.5/1.0/2.0 fit; at 3.0 stock Herdr global zoom scales the UI beyond the 1440 logical width and the scaled tab title/terminal text clip at the viewport edge (no overlap/garbling; layout not broken; limitation recorded).
- **Settings layout picker:** `app.settings` in isolated app shows Layout **NIGHT CITY** with preview and `In use`, theme Night City selected; `m8-settings-layout-picker.png`; overlay closed; `errors: []`.
- **Performance/security/footprint:** prompt timing (M8 rerun) non-repo 10.69 ms, dirty 62.07 ms, clean 62.67 ms; no NIGHT CITY background processes, timers, network calls, or custom mods; validator secret scan passes; no `service.json`/`auth.json`/`account.json` in repo/backups; `herdr/mods` and `starship` empty; repo files match artifact table plus docs/evidence/backups.
- **Closeout:** validator exit 0, self-test 35 PASS / 0 FAIL; active `herdr-app status` `errors: []`, layout `agent-usage`; evidence now 48 files (18 `m8-*`). Full results in `docs/M8_IMPLEMENTATION_REPORT.md` and `docs/FINAL_VALIDATION_REPORT.md`. **NIGHT CITY v1.0 is not declared complete**: manual verification items (physical keybindings, pane drag/search/copy, blocked/done notifications and statuses, display-limited sizes, live active TUI restart) remain documented in `docs/VALIDATION_REPORT.md`.
