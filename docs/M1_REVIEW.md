# NIGHT CITY — M1 Post-Implementation Review

Date: 2026-12-28
Scope: M1 (Herdr Theme and Base Layout) against `PRD.md`, `SPEC.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md`, `docs/DESIGN_SYSTEM.md`, `docs/API_CONTRACTS.md`, `docs/ACCEPTANCE_CRITERIA.md`, `docs/TEST_PLAN.md`.
Review type: read-only post-implementation review. No implementation file was modified. M2 was not started.

## Verdict

- **No critical issue found.**
- **M1 prototype gate [P]: PASS.** Theme, layout, SVG preview, and validator match the approved specification; validator and self-test pass under Windows PowerShell 5.1; isolated Herdr 0.1.21 load reports `errors: []`.
- **M1 integration gate [I]: NOT VERIFIED (intentionally deferred).** Nothing was copied into the user's active Herdr/OpenCode/PowerShell configuration; `backups/` is empty and no manifest or `docs/INTEGRATION_LOG.md` exists yet. This is consistent with the AGENTS.md approval rule and with the note in `docs/PROTOTYPE_NOTES.md`, but it means the [I] half of AC-FR-001, AC-FR-002, AC-FR-011, and tests IT-01…IT-04 cannot be passed in this review.
- **Approval needed:** accept M1 [P] as complete; decide whether the single-pane framing (`lone`) question goes to a spec amendment before M3; approve active integration only at the integration gate.

## 1. Evidence Inspected

| Source | Result |
|---|---|
| `herdr/themes/night-city.json`, `herdr/layouts/night-city.json`, `herdr/layouts/night-city.svg` | Read in full; compared field-by-field with SPEC §1, §2, §11 |
| `tools/validate-night-city.ps1` | Read in full; executed twice (see below) |
| `docs/evidence/m1-default.png` | Viewed and pixel-sampled (1600×1020 RGBA PNG) |
| Active Herdr home `${HERDR_CONFIG_DIR}` | Read-only listing, `herdr-app --version`, `herdr-app status`, protected-file SHA-256 comparison |
| `docs/PROTOTYPE_NOTES.md` | Read in full; cross-checked against files and temp baseline |
| Temp baseline `<temp>\m1-baseline\protected-before.sha256` | Compared 8/8 active protected files to current hashes |

Commands run during this review (all read-only except the delivered report file):

```text
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1          -> VALIDATION PASSED (exit 0)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1 -SelfTest -> SELFTEST PASSED (exit 0)
herdr-app --version                                                                             -> herdr-app 0.1.21
herdr-app status                                                                                -> layout "agent-usage", errors [], zoom 1.0
```

Herdr was **not relaunched during this review** (to avoid touching active state). Launch success is supported by the recorded isolated-home run in `docs/PROTOTYPE_NOTES.md`, the live active 0.1.21 process/status with `errors: []`, and the captured screenshot.

## 2. Functional Correctness

| Item | Result | Evidence |
|---|---|---|
| Herdr launches successfully | PASS | Active `herdr-app 0.1.21` responds with `errors: []`; isolated-home launch and layout switch are recorded in `docs/PROTOTYPE_NOTES.md` §2/§4 with screenshot `docs/evidence/m1-default.png`. Not independently relaunched in this review. |
| Base layout renders correctly | PASS | Layout JSON is field-for-field identical to the SPEC §2 reference tree (root `row`, `title`, `theme`, `preview`, fonts, metrics, `sidebar`/`spaces`/`agents`, `work`/`tabs`/`terminal`, pane frame). Screenshot shows sidebar with Spaces/Agents, tab strip, terminal, Monospace text, yellow cursor. Validator PASS, isolated `errors: []`. |
| Existing functionality remains intact | PASS | Active layout still `agent-usage`; `night-city` files absent from active home; 8/8 protected files (keys, settings, shared, view, agent-usage layout, 3 agent-usage mods) SHA-256 MATCH the pre-M1 temp baseline; no `*.error` files; `keys.json` still contains `layout:agent-usage` `ctrl-shift-u`; `settings.json` still has `minimum_contrast: 1`, `sounds.enabled: true`, `font_ligatures: false`. |
| No unsupported API usage | PASS | Every field used (`title`, `theme`, `preview`, `background`, `font`, `font_size`, `font_weight`, `font_weight_bold`, `ui_font`, `terminal_padding`, `terminal_line_height`, `terminal_cell_width`, `size`, `min`, `max`, `divider`, `content.mod`, `tab: "active"`, pane `gap`/`radius`/`background`/`border`/`focus`/`header{content,height,position,reveal}`) is documented in the installed Herdr 0.1.21 manual read during review. Only shipped mods `spaces`, `agents`, `tabs`, `pane` are referenced; `herdr/mods/` is empty; no raw hex in the layout; fixed dark theme `night-city`. |
| Single-pane pane frame/header | Observation (spec-consistent) | With the specified default `lone` (false), Herdr draws no pane frame or header for a lone pane (confirmed in the installed manual and in the screenshot). SPEC FR-004 deliberately leaves `lone` at default and expects the frame on split tabs (M3). This is a visual expectation/preview divergence, not an M1 spec violation. |

## 3. Visual Consistency

| Item | Result | Evidence |
|---|---|---|
| Night City color palette | PASS (M1 default state) | Theme JSON matches SPEC §1/Design System §1 hex-for-hex. Screenshot exact-pixel hits: `#0B0F14` background (1,247,915 px), `#0E141B` chrome (352,407), `#22384A` selected (10,502), `#18232E` raised (4,580), `#263542` border (2,256), `#FCE300` accent/cursor (264), `#00E5FF` working (11), `#8A9BA8` idle (24), `#E6EDF3`/`#9FB0BF`/`#7C8E9D` text. |
| Background and panel hierarchy | PASS | Root `canvas` `#07090C`; sidebar `chrome`; tab strip `chrome`; pane fill `background`; cards/selection use `selected`/`raised`. Screenshot confirms dark chrome sidebar and dark terminal. |
| Borders and accent usage | PASS (configured) / NOT VERIFIED live for pane frame | 1 px `border` divider and tab underline present in screenshot; pane border/focus accent and 28 px header are configured per spec but are only drawn for split tabs under default `lone:false` — live proof deferred to M3. |
| Typography and spacing | PASS (configured) / visually consistent | `JetBrains Mono` 14, weights 500/700, `Geist` UI, padding `[8,10]`, line/cell 1.0 in layout; screenshot shows clean monospace at 14 logical px and tab strip/sidebar proportions consistent with 264 px at 125 % scaling. |
| Balanced visual density | PASS | Single screenshot shows sidebar Spaces/Agents 1:2 split, no overlap, no clipping, file/Changes controls visible; no excessive empty gutters observed. |
| No excessive neon or glow | PASS | No `shadow`, `window_blur`, `veil`, gradient, opacity < 1, or image assets. Flat SVG palette-only. Accent confined to cursor, selected marker, status labels/dots. |

## 4. Technical Quality

| Item | Result | Evidence |
|---|---|---|
| Configuration isolation | PASS | No files under active Herdr home, OpenCode config, PowerShell profile, Starship config, or application-owned local data directories created/modified by M1 artifacts. Active target paths all absent. `night-city` not present in active layouts/themes. Protected hashes unchanged. |
| Maintainability | PASS | Small declarative JSON/SVG; single read-only validator with `-SelfTest`; comments only on non-obvious rules; ASCII-only PS 5.1 script. Minor: palette is duplicated in validator constants and docs by design (drift caught by validator). |
| Unnecessary dependencies | PASS | Zero new dependencies; no package manager, no mods, no fonts/images/icons, no network/exec calls in staged files. |
| Error handling | PASS (static) | Validator exits non-zero on failure and never writes files; self-test covers malformed JSON, bad hex, ANSI count, unknown colors/mod/ids, forbidden fields, wrong theme, unsafe SVG, secret pattern. Missing preview-file check exists in code. Herdr invalid-file fallback behavior is inherited and documented. Active live failure path not exercised (integration deferred). |
| Compatibility with installed Herdr | PASS | Installed `herdr-app 0.1.21`; all used fields verified against the installed manual; no field outside the documented surface; layout and theme loaded in isolated 0.1.21 with `errors: []`. |
| Encoding | PASS | Theme, layout, SVG: UTF-8, no BOM, LF, ASCII-only content. Validator: UTF-8/ASCII, no BOM, CRLF. |
| Screenshot / notes accuracy | Minor issue | `docs/PROTOTYPE_NOTES.md` states the PNG is 1600×1031; the actual file is 1600×1020. Isolated run also seeded `shared.json` to skip the welcome overlay in the isolated home only (documented, not active). |

## 5. Acceptance Criteria Verification (M1)

Legend: PASS = verified from staged files, executed checks, or recorded live evidence; FAIL = violated; NOT VERIFIED = requires active integration or a state not exercised in M1.

### 5.1 Functional / NFR criteria

| ID | Gate / aspect | Result | Evidence |
|---|---|---|---|
| AC-FR-001 | [P] theme palette, schema, scoping name | PASS | Validator PASS (`herdr\themes\night-city.json`, palette, secrets); all top-level and 23 `colors` keys match SPEC §1 exactly; 16 ANSI entries; theme file named `night-city` matching layout. |
| AC-FR-001 | [I] active install, live scoping vs other layouts | NOT VERIFIED | Not integrated. Isolated run showed dark theme and yellow cursor; theme scoping when switching to `agent-usage`/`main` not tested. |
| AC-FR-002 | [P] layout structure, ids, mods, fields, forbidden fields | PASS | Validator PASS; exact match to SPEC §2 tree; all ids present (`root`, `sidebar`, `spaces`, `agents`, `work`, `tabs`, `terminal`); no `titlebar`/`window_blur`/`shadow`/`corners`/`floating`/`options`/`link_handlers`/`terminal_menu`/`toast`/`veil`; no raw hex. |
| AC-FR-002 | [I] active install, Settings listing, typing/echo, existing layouts | NOT VERIFIED | Not integrated. Isolated `layout.switch` OK and screenshot shows sidebar/tabs/terminal; Settings "NIGHT CITY" label and terminal typing not exercised in M1. |
| AC-FR-011 | [P] title, preview path, standalone SVG | PASS | `title: "NIGHT CITY"`, `preview: "layouts/night-city.svg"`, file exists; XML parses; no script/href/image/font/entity/external url; palette-only hex; depicts sidebar (spaces+agents), tab strip, framed terminal with accent border, accent marks. Caveat: SVG shows a framed terminal in single-pane, live default does not (`lone:false`) — compare at M8 VR-05. |
| AC-FR-011 | [I] Settings picker shows preview matching live | NOT VERIFIED | Settings picker not opened/captured; preview similarity check is M8 VR-05. |
| AC-NFR-004 | [P] static contrast | PASS | Validator recomputed all Design System §1.4 pairs and ANSI checks; values match published (foreground/background 16.27 ≥ 7; lowest status blocked/surface 4.87 ≥ 4.5); `settings.json` `minimum_contrast` unchanged at 1. |
| AC-NFR-004 | [I] visual legibility of text/agents/headers/toasts | NOT VERIFIED | Only default screenshot observed; no split headers, toasts, or blocked/done states shown in M1. |
| AC-NFR-002 | [P] isolation / protected files | PASS | No active writes; 8/8 protected hashes match baseline; no repo paths in staged artifacts (only validator's own detection literal); `herdr/mods/` empty. |

### 5.2 Unit tests (validator self-test, UT-01…UT-12)

| ID | Result | Evidence / note |
|---|---|---|
| UT-01 JSON parse | PASS | Self-test `PASS UT-01 malformed JSON`. |
| UT-02 Hex validation | PASS | Self-test `PASS UT-02 hex` and `PASS UT-02 bad hex`. |
| UT-03 ANSI length | PASS (partial fixture) | 15-entry fixture rejected (`PASS UT-03 ansi length 15`); validator checks exact count = 16, so 17 would also fail, but 17 was not separately exercised. |
| UT-04 Theme color names | PASS | `PASS UT-04 unknown colors key`; valid theme passes; allowlist matches API_CONTRACTS §1. |
| UT-05 Layout node ids | PASS | Unknown mod, duplicate id, missing `sidebar` all rejected; valid layout passes. |
| UT-06 Forbidden layout fields | PASS (partial fixtures) | `window_blur` and raw hex rejected; `titlebar`/`shadow`/`corners`/`floating`/`options`/`link_handlers`/`terminal_menu`/`toast`/`veil` are in the validator list but only `window_blur` is self-tested. |
| UT-07 Reference integrity | PASS (partial fixtures) | Wrong `theme` rejected; `preview` string and preview-file existence are checked in code but not self-tested with a bad/missing preview fixture. |
| UT-08 SVG safety | PASS (partial fixtures) | Valid SVG passes; script and `<image href>` fixtures rejected; `javascript:`, `@font-face`, `foreignObject`, ENTITY, and external `url(http)` regexes exist but are not all self-tested. |
| UT-09 Contrast calculation | PASS | `PASS UT-09 contrast formula` and `PASS UT-09 contrast table`; all ratios match Design System ±0.05. |
| UT-10 Secret scan | PASS | Secret pattern fixture rejected; clean staged file passes. |
| UT-11 Line endings / encoding | PASS | All staged files manually verified UTF-8 without BOM (ASCII); self-test checks theme no-BOM. Main validator does not itself report encoding — gap vs TEST_PLAN wording. |
| UT-12 Palette parity | PASS (M1 scope) | Valid SVG passes palette membership; non-palette hex fixture rejected. Role-level OpenCode/Starship parity is a conditional stub for M5/M6 (files absent, skipped). Self-test label says `UT-12` for SVG palette membership rather than cross-file parity. |

### 5.3 Configuration / integration / visual tests listed for M1

| ID | Result | Evidence |
|---|---|---|
| CV-01 Full staged validation | PASS | Executed in this review: `VALIDATION PASSED`, exit 0; all staged artifacts PASS; optional files SKIP (not present); mods dir empty PASS. |
| CV-02 Validator self-test | PASS | Executed in this review: `SELFTEST PASSED`, exit 0, 22 PASS lines. |
| CV-03 PowerShell parse | PASS | No `powershell/profile.ps1` yet (M6); validator executes cleanly under Windows PowerShell 5.1 (which requires a successful parse). |
| CV-04 PS 7 syntax scan | PASS | Review scan of `tools/validate-night-city.ps1` for `??`, `?.`, `-Parallel`, `pwsh`, ternary: no matches; file ASCII-only. |
| CV-05 Protected-file hash baseline | PASS (with note) | Baseline exists at `<temp>\m1-baseline\protected-before.sha256`; current 8/8 MATCH. Note: baseline is stored only in temp, not in the repo; persist it before M7. |
| CV-06 No repo path in artifacts | PASS | Layout/theme/SVG contain no `night-city-herdr` or user path. Validator contains the literal only as its detection pattern (not an artifact reference). |
| CV-09 Path / artifact table | PASS (with note) | `herdr/themes/night-city.json`, `herdr/layouts/night-city.json`, `herdr/layouts/night-city.svg`, `tools/validate-night-city.ps1`, `docs/PROTOTYPE_NOTES.md` present. `herdr/mods/` empty; `opencode/themes/`, `starship/`, `powershell/` have no files yet (M5/M6). Extra file `docs/evidence/m1-default.png` is documentation evidence, allowed under `docs/` but not enumerated in SPEC's artifact table — carry the note to NFR-008 at M8. |
| IT-01 Herdr file install | NOT VERIFIED | Active install not performed. Isolated-home copy loaded with `errors: []`. |
| IT-02 Layout switch & selection | NOT VERIFIED | Active switch and Settings "NIGHT CITY" preview check not performed. Isolated `herdr-app do layout.switch --name night-city` recorded `{"ok": true}`, status `layout: "night-city"`. |
| IT-03 Existing layouts preserved | NOT VERIFIED | No active integration; protected hashes and active `agent-usage` layout/status are intact, but switch `agent-usage` → `main` → `night-city` and `ctrl-shift-u` in `agent-usage` were not exercised. |
| IT-04 Theme scoping | NOT VERIFIED | Requires active integration/switch. |
| VR-01 Reference screenshot (default) | PASS (with caveats) | `docs/evidence/m1-default.png` captured from isolated home, viewed and pixel-checked. Caveats: not the active home, not 1440×900 (physical 1600×1020 ≈ 1280×816 logical at 125 % scaling), and PNG size is 1600×1020 (notes say 1600×1031). Full matrix is M8. |

## 6. Regression and Rollback

### Potential regressions

- **Active system: none.** No active files were written; the active layout remains `agent-usage`; protected hashes match; no `*.error` files.
- **Future integration risks to watch at [I]/M7:**
  - Layout/theme name collision with a future Herdr feature or user file named `night-city` (destination existence check is required before copy).
  - Theme scoping: verify switching to `agent-usage` and `main` leaves their look unchanged (IT-04 NOT VERIFIED).
  - Invalid or partially copied files could trigger `layout.error`/theme error; validate and check `herdr-app status` after each copy.
  - `lone:false` single-pane look differs from the preview SVG and from the AC-FR-004 "framed pane" expectation; decide before M3/M8 to avoid preview drift.
  - The temp-only protected hash baseline could be lost (temp cleanup); persist before M7.

### Rollback confirmation

- Active targets are currently **absent** (`layouts/night-city.json`, `layouts/night-city.svg`, `themes/night-city.json`, `opencode/themes/night-city.json`, PowerShell profile, `starship.toml`), so there is nothing to roll back today.
- `backups/` is empty. No backup, temp baseline, or evidence file was overwritten or deleted during this review.
- Before the first active write (integration gate), SPEC NFR-003 requires `${NIGHT_CITY_BACKUP_DIR}/<YYYYMMDD-HHMMSS>/MANIFEST.txt` listing every target's pre-state (present copy or "absent" record). That manifest does not exist yet because integration has not started.
- Documented rollback procedure (from `IMPLEMENTATION_PLAN.md` §6 and `ARCHITECTURE.md` §10): locate manifest → delete only NIGHT CITY-created targets → restore any backed-up originals → `herdr-app status` expects `errors: []` → select `agent-usage`/`main` → emergency `ctrl-alt-shift-escape` (sets aside shown layout/keys and returns to `main`; not the primary rollback) → re-check protected hashes. For M1 specifically the rollback set is the three Herdr files (theme, layout, SVG).
- No integration was performed, so the rollback drill itself is NOT VERIFIED and remains an M7 item (RB-01…RB-07).

## 7. Remaining Issues and Recommended Fixes

None are critical for M1 [P]. Ordered by importance:

1. **[I] integration gate not yet exercised** — expected; requires explicit approval before any active copy. Recommended: schedule at the integration gate (M7) with backup manifest, `herdr-app status`, layout switch, Settings preview capture, and IT-01…IT-04.
2. **Single-pane framing decision** — default `lone:false` leaves the lone pane unframed and headerless, diverging from the preview SVG and the M3 AC-FR-004 expectation. Recommended: decide before M3 whether to keep SPEC FR-004 as written (frame only on split) and adjust the SVG preview, or amend the spec to set `"lone": true` (verified option). No change made in this review.
3. **Validator self-test coverage gaps vs TEST_PLAN** — add fixtures for ANSI 17, `titlebar`/`shadow`/`corners` forbidden fields, wrong/missing `preview`, `url(http)` SVG, and make the main validator report encoding for every staged artifact; rename the SVG palette self-test so UT-12 clearly maps to cross-file palette parity when M5/M6 files exist. Validator logic already mostly handles these cases; the gap is test evidence, not observed defect.
4. **Protected-file hash baseline is temp-only** — persist baseline hashes in the repo (e.g., `docs/evidence/` or the M7 backup folder) so AC-NFR-002 can be re-verified later. Do not copy secrets; these are hashes only.
5. **Documentation accuracy** — correct `docs/PROTOTYPE_NOTES.md` screenshot dimensions from 1600×1031 to 1600×1020 (or regenerate). Note the preview/tab-strip divergence (Files/Changes buttons not in SVG) for M8 VR-05.
6. **Artifact table note** — `docs/evidence/m1-default.png` is an extra file under `docs/`; if NFR-008 is interpreted strictly at M8, list it as approved documentation evidence or move the shot under `${NIGHT_CITY_BACKUP_DIR}/<ts>/shots/` at integration.

## 8. Screenshot Evidence

- Path: `docs/evidence/m1-default.png` (1600×1020 PNG, captured from isolated `HERDR_APP_HOME`, not the active config).
- Observed: dark terminal `#0B0F14`, chrome sidebar `#0E141B` with 1 px border divider, selected row `#22384A`, tab strip, Spaces list (4 spaces), Agents list with cyan "Working 1" and neutral "Idle 1", yellow block cursor `#FCE300`, system title bar retained. No pane frame/header in the single-pane default state (expected with `lone:false`). No excessive glow/neon.

## 9. Review Outcome

- M1 [P]: **PASS** with low-severity notes above.
- M1 [I]: **NOT VERIFIED** — integration intentionally not performed; no backups exist or were touched.
- No implementation files changed by this review; only `docs/M1_REVIEW.md` was created. M2 was not started.
