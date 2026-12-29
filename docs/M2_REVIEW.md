# NIGHT CITY — M2 Post-Implementation Review

Date: 2026-12-28
Scope: M2 (Sidebar and Navigation) against `PRD.md`, `SPEC.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md`, `docs/DESIGN_SYSTEM.md`, `docs/API_CONTRACTS.md`, `docs/ACCEPTANCE_CRITERIA.md`, `docs/TEST_PLAN.md`, and the M1 post-implementation review.
Review type: read-only post-implementation review. No implementation file was modified. Only this report was created. M3 was not started.

## Verdict

- **Critical M2 issue found — M2 does not pass as implemented.**
- **Sidebar right divider is missing and the only M2 layout edit targets the wrong divider.** `herdr/layouts/night-city.json` puts `divider` (`border`, with new `hover`/`active: accent`) on the `sidebar` column. In Herdr 0.1.21, a column's divider is drawn between that column's children (Spaces / Agents); the resizable sidebar/work boundary belongs to the parent `root` row, which has no divider. The live screenshot confirms this: the vertical sidebar edge has no `border` pixel, while the horizontal Spaces/Agents separator is `#263542`. See §2.1 and §5.
- **M2 prototype gate [P]: FAIL** for SPEC FR-003 "right divider 1 px `border`". All other static checks pass. The validator passes because it checks the fields on `sidebar.divider` (matching the SPEC reference tree), not which boundary Herdr draws them on.
- **Full acceptance criteria: NOT VERIFIED** for AC-FR-003 (right divider FAIL; pointer/keyboard and active-integration portions not exercised), AC-FR-008 (no physical key events), AC-FR-009 M2 portion (single window size only), IT-03 (no active layout-switch matrix), and TT-08 (no pointer clicks/drag). See §4.
- **No other critical issue and no active-system regression found.** M1 visuals and active files remain intact; M2 added no dependencies, mods, or unsupported APIs.
- **Recommendation:** stop M2 sign-off, correct the divider placement (with corresponding SPEC/validator alignment), update the overstated status labels in `docs/PROTOTYPE_NOTES.md`, and re-review. Do not start M3 until M2 passes.

## 1. Evidence Inspected

| Source | Result |
|---|---|
| `docs/M1_REVIEW.md` | Read in full; confirmed M1 [P] PASS and [I] NOT VERIFIED, and M1 carry-over issues. |
| `docs/M1_IMPLEMENTATION_REPORT.md` | Not present in the repository. |
| Approved SDD documents (`SPEC.md`, `IMPLEMENTATION_PLAN.md`, `DESIGN_SYSTEM.md`, `API_CONTRACTS.md`, `ACCEPTANCE_CRITERIA.md`, `TEST_PLAN.md`) | Read; M2 scope is FR-003, FR-008 rows, FR-009 rail/fold, AC-FR-003/008/009, IT-03, TT-08, CV-01/CV-02. |
| `herdr/layouts/night-city.json` | Read in full (79 lines). Only M2 change is `divider.hover` and `divider.active` on the `sidebar` column. |
| `herdr/themes/night-city.json`, `herdr/layouts/night-city.svg` | Not changed by M2 per `docs/PROTOTYPE_NOTES.md`; validator reports PASS. |
| `tools/validate-night-city.ps1` | Read in full; executed both modes in this review. |
| `docs/PROTOTYPE_NOTES.md` | Read M1 and M2 sections; cross-checked M2 claims against screenshots and live behavior. |
| `docs/evidence/m1-default.png` and all 8 `docs/evidence/m2-*.png` | Viewed; pixel-sampled dimensions, sidebar boundaries, selection fill, and palette tokens. |
| Installed Herdr manual `%USERPROFILE%\.config\herdr-app\AGENTS.md` | Checked `divider` / `resizable` semantics (L302-306) and the reference example (L636-639). |
| Active Herdr home `%USERPROFILE%\.config\herdr-app` and `herdr-app 0.1.21` | Read-only status, `keys.json` read, active `agent-usage`/`main` layout divider placement, 8/8 protected-file SHA-256 comparison. No active or isolated Herdr launch performed during this review. |

Commands run in this review (read-only; only this report was written):

```text
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1          -> VALIDATION PASSED (exit 0)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1 -SelfTest -> SELFTEST PASSED (exit 0)
herdr-app --version                                                                             -> herdr-app 0.1.21
herdr-app status                                                                                -> layout "agent-usage", errors [], zoom 1.0
herdr-app commands                                                                              -> layout.toggle, layout.resize, space.select/next/prev, agent.next/prev present
```

## 2. Detailed Review

### 2.1 Sidebar structure

| Item | Result | Evidence |
|---|---|---|
| Correct workspace hierarchy | PASS | `root` row → `sidebar` column (`spaces` weight 1 + `agents` weight 2) and `work` column (`tabs` 36 px + `terminal`). IDs `root`, `sidebar`, `spaces`, `agents`, `work`, `tabs`, `terminal` all present. |
| Default width / bounds / surface | PASS | Layout declares `size.px: 264`, `min: 44`, `max: 420`, `background: "chrome"`. Isolated resize results recorded in `PROTOTYPE_NOTES` match these clamps: 100, 44, clamped 420 from 500, clamped 44 from 10. Screenshots show 330 physical px = 264 logical px at 125 % scaling, 125 px = 100 logical, 55 px = 44 logical, 525 px = 420 logical. |
| Shipped mods only / weights / no custom nav | PASS | `spaces` and `agents` are shipped mods; `herdr/mods/` is empty; validator PASS; no nav mod/command; no `options` or `layoutOptions()`; `resizable` omitted (defaults true). |
| Right divider 1 px `border` (SPEC FR-003) | **FAIL** | The `divider` is on the `sidebar` column, not on the parent `root` row. Installed manual L302-306 says row/column `divider` applies to that node's child boundary; the manual example places a divider on both `root` (between sidebar and work) and `sidebar` (between spaces and agents, L636-642). The live 264 screenshot has `#0E141B` at x=329 and `#0B0F14` at x=330 for y=120/300/500/700/900 — **no `#263542` border at the sidebar right edge**. The horizontal Spaces/Agents line at y=366-367 is `#263542`, confirming the sidebar column divider is the inner separator. The active `agent-usage` layout likewise puts `divider` on `root` for its sidebar boundary and none on its sidebar column. |
| M2 divider interaction color (`hover`/`active`) | **FAIL for stated purpose / NOT VISUALLY VERIFIED** | `hover`/`active: "accent"` are valid Herdr fields (manual L302-306) and load with no errors, but they are attached to the sidebar column divider. Because that divider separates Spaces from Agents, the accent is not on the resizable sidebar/work boundary described in `PROTOTYPE_NOTES`. No hover/drag screenshot exists to show the effect either way. |
| Balanced density / spacing / alignment | PASS | 264 screenshot shows Spaces and Agents visible in a ~1:2 split, no overlap or clipping; the 420 screenshot uses extra width for more agent text. Agent rows truncate with ellipsis at 264, which is shipped mod behavior and acceptable; rail layouts at 100/44 show legible numbers/dots and the `+` / `»` controls. |

### 2.2 Navigation behavior

| Item | Result | Evidence |
|---|---|---|
| Spaces and agents render real data | PASS (isolated) | 264 screenshot shows 4 spaces (contact, recharge-point, ethora, night-city-herdr) and 2 agents (Working 1, Idle 1) with status labels, dots, and context. Matches active Herdr spaces/agents shown in status/ls. |
| Active / inactive states distinguishable | PASS (visual, 264 px) | Selected space row `contact` has `#22384A` fill; inactive rows are transparent on chrome. In `m2-nav-space-2.png`, `recharge-point` is highlighted in both Spaces and Agents; other rows are not. Agent status labels (`Working 1` cyan, `Idle 1` neutral) and dots reinforce state. |
| Rail at 100 px and 44 px | PASS (render) / NOT VERIFIED (usable clicks) | Screenshots show the compact rail: spaces 1-4 with color dots, agents 1/2 with cyan/neutral dots, compact selected chip, top `+`, bottom `»`. No pointer clicks were performed, so "remains clickable/usable" in AC-FR-003 is not verified. |
| Resize/clamp behavior | PASS (command-driven, isolated) | `layout.resize` 100/44/500/10 results per `PROTOTYPE_NOTES`; widths measured from screenshots match 100/44/420(clamped)/44(clamped). No pointer drag of the divider was exercised. |
| Hide/show via `layout.toggle` | PASS (command-driven) / restore screenshot not retained | `m2-sidebar-hidden.png` shows sidebar absent with tabs/terminal starting at the left edge. `PROTOTYPE_NOTES` records toggling back restored 264 with `overlays: []`, but the post-toggle restored screenshot was not kept (only pre-toggle `m2-sidebar-264.png` remains). |
| Space navigation | PASS (command-driven, isolated) | Recorded state sequence: contact → recharge-point (`space.select --index 2`) → ethora → night-city-herdr (`space.next` ×2) → ethora (`space.prev`) → contact (`space.select --index 1`); `layout` stayed `night-city`; `errors: []`. `m2-nav-space-2.png` shows recharge-point selected. |
| Agent navigation | PASS (command-driven, isolated) / weak screenshot evidence | Recorded status changed agent `t1p` → `t12` on `agent.next` and back on `agent.prev`, with space following; errors stayed empty. However `m2-nav-agent-next.png` is visually the same selected state as `m2-nav-space-2.png` (recharge-point space and agent), so the screenshot alone does not distinguish an agent-focus change from a space change; the recorded CLI status output is the only discriminator. |
| Keyboard interactions | Binding map PASS / actual key events NOT VERIFIED | Active `keys.json` (unchanged) contains `ctrl-shift-b → layout.toggle:sidebar`, `alt-1..9 → space.select:1..9`, `ctrl-shift-pageup/pagedown → space.prev/next`, `alt-up/down → agent.prev/next`. `herdr-app commands` confirms all target commands exist with expected arguments. No physical keypresses were injected, per Herdr's installed agent guidance against key/pointer automation on the real display. |
| No simulated or unsupported behavior | PASS | Executed real Herdr commands against an isolated 0.1.21 app; no fake state or custom mod. Caveat: "equivalent commands" do not prove sidebar/rail click targets or key dispatch. |

### 2.3 Visual consistency

| Item | Result | Evidence |
|---|---|---|
| Consistent with M1 | PASS (rest state) | `m2-sidebar-264.png` matches `m1-default.png` in layout geometry, 330 physical px sidebar, chrome/background split, tab strip, terminal, and cursor. Theme and SVG are unchanged. Only dynamic agent metadata/time differs. |
| Palette / token usage | PASS | Sampled in M2 screenshots: chrome `#0E141B`, terminal background `#0B0F14`, selected `#22384A`, border `#263542`, accent `#FCE300`, working `#00E5FF`; no raw hex in layout and validator palette check passes. |
| Borders / accents | FAIL (right divider) / NOT VERIFIED (hover/drag) | No border pixel at the sidebar right edge; border only appears on the horizontal inner separator and unchanged tabs area. M2 hover/active accent is configured on the inner separator rather than the resizable sidebar/work edge and was not visually observed. |
| Typography and spacing | PASS | Geist UI labels and JetBrains Mono terminal text remain consistent; sidebar rows align with consistent left inset and no overlaps; agent metadata truncates with ellipsis cleanly at 264 px and expands at 420 px. Rail numbers/dots are legible at 100 and 44 px. |
| No excessive neon / visual clutter | PASS | No shadow, blur, gradient, glow, opacity, or added imagery; accent is confined to cursor, working status, selected/focus semantics, and the implemented status colors. |

### 2.4 Technical quality

| Item | Result | Evidence |
|---|---|---|
| Verified Herdr APIs only | PASS (field validity) / implementation defect on placement | `divider.hover`/`active` and all resize/toggle/select/next/prev commands are verified in the installed manual/CLI. The defect is semantic placement, not an undocumented API. |
| No unrelated configuration changes | PASS | Layout changed only by adding `divider.hover`/`active`; theme, SVG, validator, keys, settings, mods untouched. Active `night-city` targets absent; 8/8 protected active files SHA-256 MATCH M1 baseline; no `*.error`; `backups/` has 0 entries. |
| No unnecessary dependencies | PASS | Zero new dependencies, mods, scripts, fonts, or assets. `herdr/mods/` empty; validator PS 5.1 passes. |
| Maintainable implementation | PASS with documentation inaccuracies | Small declarative JSON; docs updated. However `PROTOTYPE_NOTES` describes the divider as the sidebar boundary effect and overstates several PASS statuses (see §5). |
| Validation / test coverage | PASS for existing commands; FAIL for blind spot | CV-01/CV-02 pass. Validator checks `sidebar.divider` fields against SPEC's tree, so it cannot catch that the right boundary is drawn from `root.divider`; no self-test fixture covers `hover`/`active` or divider placement. The M2 edit was therefore not actually verified by the validator. |
| Source hygiene / encoding | PASS | Layout is UTF-8 without BOM, LF only (`bom=False; crlf=0; 1826 bytes`), valid JSON. |

## 3. M2 Requirements Check

| Requirement | Result | Evidence |
|---|---|---|
| FR-003 sidebar id/type/size/min/max/chrome/weights/shipped mods | PASS | Validator and field inspection; isolated render. |
| FR-003 right divider 1 px `border` | **FAIL** | Missing at sidebar right edge; configured on the wrong node; see §2.1. |
| FR-003 resizable 44-420 + rail under 160 | PASS (command/live visual) / clicks NOT VERIFIED | Isolated resize/clamp and rail screenshots; no pointer drag/click. |
| FR-003 fold/hide and no new nav mod/commands | PASS (command) / physical `ctrl-shift-b` NOT VERIFIED | `layout.toggle` hide shown; restore recorded; `keys.json` unchanged; no mods/commands added. |
| FR-003 show all spaces/agents normally shown, no filtering/reordering | PASS (current data) | 4 spaces and 2 agents rendered with real status/context; no layout-level filtering exists. |
| FR-008 keyboard rows (`ctrl-shift-b`, `space.*`, `agent.*`) | Binding map PASS; actual key behavior NOT VERIFIED | Active keys and target commands verified; commands executed via `herdr-app do`; no key events or `layout:agent-usage` `ctrl-shift-u` execution. |
| FR-009 rail/fold at default/narrow widths (M2 portion) | PARTIAL / NOT VERIFIED | Default 264, rail 100/44, hidden at one isolated window size (~1280×816 logical); no 1024×700 window, typing/header-control check, or zoom matrix. |
| M2 [P] static checks | **FAIL** due to right divider; all other static checks PASS | Validator PASS covers schema but encodes the misplaced divider; live screenshot exposes the gap. |

## 4. Acceptance Criteria Verification (M2)

Legend: PASS = verified from staged files, executed checks, or recorded live evidence; FAIL = violated; NOT VERIFIED = requires a state not exercised or active integration.

| ID | Gate / aspect | Result | Evidence |
|---|---|---|---|
| AC-FR-003 | [P] static sidebar ids, sizes, chrome, mods, weights, resizable, no new mod/command | PASS | Validator PASS; field inspection; `herdr/mods/` empty. |
| AC-FR-003 | [P]/[I] right divider 1 px `border` | **FAIL** | No `#263542` at vertical boundary in `m2-sidebar-264.png`; manual semantics place boundary divider on `root` row, absent in layout. |
| AC-FR-003 | [I] live lists, resize bounds, rail appearance, hide/show, space/agent navigation, no errors | PASS (partial, isolated, command-driven) | Screenshots and recorded status outputs; `errors: []`; `layout` stayed `night-city`. |
| AC-FR-003 | [I] click a space/agent, rail clickable, physical `ctrl-shift-b`, hover/drag divider | NOT VERIFIED | No pointer/key automation; rail click targets and hover accent unobserved; restore screenshot not retained. |
| **AC-FR-003 overall** | Sidebar and navigation | **FAIL** | Fails normative right-divider requirement; other interaction portions not fully verified. |
| AC-FR-008 | [I] M2 rows: `ctrl-shift-b`, `space.*`, `agent.*`; unchanged `keys.json` | **NOT VERIFIED** | Partial evidence: keys hash unchanged, bindings present, target commands exist and run via CLI in isolated home. No physical key event, no plain-ctrl-key test, no `layout:agent-usage` `ctrl-shift-u` test; active integration not performed. |
| AC-FR-009 | [I] M2 partial: rail/fold at default/narrow widths | **NOT VERIFIED** | Partial evidence: default 264, rail at 100/44, hidden at one isolated window size; no 1024×700/narrow-window test, no typing in folded state, no zoom 0.5–3.0 matrix. Full matrix is M8. |
| IT-03 | Existing layouts preserved | **NOT VERIFIED** | Active `agent-usage` and protected hashes are intact (8/8 MATCH), but the required switch `agent-usage` → `main` → `night-city` and `ctrl-shift-u` in `agent-usage` were not exercised; isolated home contained no `agent-usage` copy. Deferred to integration gate. |
| TT-08 | Sidebar interaction | **NOT VERIFIED** | Command-driven resize/rail/hide pass in isolated home; clicks on spaces/agents, divider drag, physical `ctrl-shift-b`, and rail click usability were not tested. |
| CV-01 | Full staged validation | PASS | Re-run in this review: `VALIDATION PASSED`, exit 0. |
| CV-02 | Validator self-test | PASS | Re-run in this review: `SELFTEST PASSED`, exit 0. |
| VR-01 (M2 evidence subset) | 264 / 100 rail / 44 / hidden screenshots | PASS (isolated evidence) | All 8 M2 shots exist at 1600×1020; not active home and not 1440×900; full VR-01 is M8. |

## 5. Regression and Rollback

### Regression check

- **M1 [P] remains intact:** theme and SVG unchanged; layout differs only by the added `hover`/`active` keys; validator and self-test pass; isolated 264 screenshot visually matches `m1-default.png` (same tokens, geometry, tabs, cursor).
- **No new active-system regression:** active layout is still `agent-usage`; active `night-city` files are absent; all 8 protected files match the M1 temp baseline; no `*.error`; `backups/` untouched (empty).
- **Carry-over, not introduced by M2:** the missing sidebar right divider originates in the SPEC/M1 layout tree and passed M1 review because the validator and M1 screenshot review treated the configured `sidebar.divider` as the right edge. M2 makes it more consequential because the sole M2 layout edit was the divider interaction color. M1 open items (`lone:false` single-pane framing, validator fixture gaps, temp-only hash baseline, stale 1600×1031 note) remain open.

### Rollback

- Nothing was integrated into active app directories for M2, so there is no active change to roll back. `backups/` remains empty; the backup manifest requirement is still pending for M7.
- Staged rollback of the M2 edit is manual (repository is not a git repo): remove `hover`/`active` from `herdr/layouts/night-city.json` and remove the M2 docs/evidence additions if the milestone is rejected. No backup, baseline, or evidence file was overwritten or deleted by this review.
- The documented integration rollback procedure (`IMPLEMENTATION_PLAN.md` §6: manifest → delete NIGHT CITY targets → restore backups → `herdr-app status` → select `agent-usage`/`main` → emergency `ctrl-alt-shift-escape` → recheck hashes) is **NOT VERIFIED** because no manifest exists and no rollback drill has been run. That remains an M7 item.

## 6. Remaining Issues and Recommended Fixes

Ordered by importance:

1. **[Critical — M2 blocker] Sidebar right divider missing; M2 hover/active applied to the wrong boundary.**
   - Add a divider to the parent `root` row, e.g. `{ "width": 1, "color": "border", "hover": "accent", "active": "accent" }`, so the sidebar/work boundary gets the specified 1 px border and hover/drag accent.
   - Decide the intent for the existing `sidebar` column divider (currently the Spaces/Agents separator). Keep it as a 1 px `border` inner separator if desired, but do not describe it as the sidebar's right boundary. Remove its `hover`/`active` unless accent feedback on that inner divider is intentional.
   - Update `SPEC.md` §2/§3 and `API_CONTRACTS.md` to clarify that the right boundary divider is a root-row divider (Herdr manual-verified semantics), and update the validator to check the root divider as well as the inner separator. Add a regression check that samples the vertical boundary color in the 264 screenshot or equivalent live inspection.
   - Re-run validator/self-test, isolated launch, screenshot capture, and a manual hover/drag check (or explicitly record it as unverified). Do not start M3 before this is fixed and re-reviewed.

2. **[High — status accuracy] `docs/PROTOTYPE_NOTES.md` overstates M2 PASS results.**
   - AC-FR-003/008/009, IT-03, and TT-08 are marked PASS/PASS-partial in the M2 table despite [I]-only gates and missing pointer/keyboard/switch tests. Relabel as "PASS (static/command subset)" versus "NOT VERIFIED" for keypresses, pointer clicks, rail usability, narrow-window behavior, and active integration, consistent with `ACCEPTANCE_CRITERIA.md` and the M1 review.

3. **[Medium] Physical keyboard and pointer interactions remain unverified.**
   - Required manual checks: `Ctrl+Shift+B` hide/restore, `Alt+1/2`, `Ctrl+Shift+PageUp/PageDown`, `Alt+Up/Down`, space/agent row clicks, divider drag, divider hover accent, rail clicks at 100/44 px, a plain `Ctrl+R` reachability check, and `Ctrl+Shift+U` while `agent-usage` is active. These were not automated because Herdr's installed skill forbids pointer/key automation on the person's real display; they need an approved manual pass or the integration gate.

4. **[Medium] IT-03 and active integration remain open.**
   - The current active `agent-usage` state is preserved, but the existing-layout switch matrix was not executed. Perform it only after explicit approval with `backups/<timestamp>/MANIFEST.txt`; persist the protected-file hash baseline in the repo before M7 (currently temp-only).

5. **[Low] Agent-navigation screenshot is not discriminating.**
   - `m2-nav-agent-next.png` shows the same selected space/agent as `m2-nav-space-2.png`. Capture a state where the focused agent differs visibly from the previous space selection, or attach the recorded `herdr-app status` output as evidence. Similarly, retain a post-toggle restored screenshot for TT-08 rather than deleting it.

6. **[Low] Validator self-test gaps.**
   - Add fixtures for invalid `divider.hover`/`active` color names and for divider placement (root vs sidebar). Existing M1 fixture gaps (ANSI 17, `titlebar`/`shadow`/`corners`, bad/missing preview, `url(http)`, main encoding report, OpenCode parity stub) remain as noted in `M1_REVIEW.md`.

7. **[Low] Stale M1 note.**
   - `docs/PROTOTYPE_NOTES.md` still reports the M1 screenshot as 1600×1031; actual `m1-default.png` is 1600×1020. M2 screenshots are correctly 1600×1020.

## 7. Screenshot Evidence Reviewed

| File | Size | Observations |
|---|---|---|
| `docs/evidence/m1-default.png` | 1600×1020 | M1 baseline; same geometry/tokens as M2 264 state; sidebar right edge also shows no `#263542` border. |
| `docs/evidence/m2-sidebar-264.png` | 1600×1020 | 330 physical px sidebar (264 logical at 125 %), 4 spaces, 2 agents, selected `contact` row `#22384A`, chrome `#0E141B`, background `#0B0F14`; boundary x=329 `#0E141B`, x=330 `#0B0F14` — **no border pixel**; horizontal separator y=366-367 `#263542`. |
| `docs/evidence/m2-sidebar-100-rail.png` | 1600×1020 | 125 physical px (100 logical); compact rail with spaces 1-4/dots, agents 1-2 with cyan/neutral dots, selected chip; rail clickability not shown. |
| `docs/evidence/m2-sidebar-44.png` | 1600×1020 | 55 physical px (44 logical); compact rail, bottom `»`, readable markers; no overlap. |
| `docs/evidence/m2-sidebar-max.png` | 1600×1020 | 525 physical px (420 logical); wider sidebar shows fuller agent text; no overlap. |
| `docs/evidence/m2-sidebar-min.png` | 1600×1020 | 55 physical px (44 logical); confirms clamp from a 10 px request. |
| `docs/evidence/m2-sidebar-hidden.png` | 1600×1020 | Sidebar absent; tab strip and terminal fill width from x≈15; no layout error recorded. A post-toggle restored screenshot is not retained. |
| `docs/evidence/m2-nav-space-2.png` | 1600×1020 | `recharge-point` highlighted in Spaces and Agents; OpenCode tab content visible in terminal area; no overlap/clipping. |
| `docs/evidence/m2-nav-agent-next.png` | 1600×1020 | Visually same selected state as `m2-nav-space-2.png`; agent-change evidence comes from the recorded status output, not the image. |

## 8. Review Outcome

- **M2 [P]: FAIL** — sidebar right divider requirement is not implemented, and the only M2 layout change targets the inner Spaces/Agents divider rather than the resizable sidebar boundary.
- **Isolated live M2 verification: partial pass** for command-driven resize/clamp/rail rendering/toggle/space and agent navigation with `errors: []`; physical key/pointer checks and narrow-window/zoom/typing checks remain NOT VERIFIED.
- **M2 [I]: NOT VERIFIED / deferred** — no active integration or backup manifest; active system preserved.
- **No implementation files were changed by this review; only `docs/M2_REVIEW.md` was added. M3 was not started.**
- **Stopped for correction and re-review.** After the divider fix and status-label correction, re-run the validator and isolated verification, then request approval before any active integration or M3 work.
