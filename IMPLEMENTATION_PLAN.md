# NIGHT CITY — Implementation Plan

Status: Phase 2 plan for approval. Nothing here has been executed against an active application configuration.
This plan replaces the Phase 1 draft. It keeps the `AGENTS.md` gates: **Discovery → Specification → Prototype (repo only) → Integration (approved, backup-first) → Validation (real apps)**.
Companion documents: `PRD.md`, `SPEC.md`, `ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/API_CONTRACTS.md`, `docs/ACCEPTANCE_CRITERIA.md`, `docs/TEST_PLAN.md`.

## 0. Phase Status and Gates

| Phase | Status | Deliverable |
|---|---|---|
| 1 Discovery | Complete (approved as technical source of truth) | `docs/DISCOVERY.md` |
| 2 Specification | **This document set — awaiting approval** | `PRD.md`, `SPEC.md`, `ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/API_CONTRACTS.md`, `docs/ACCEPTANCE_CRITERIA.md`, `docs/TEST_PLAN.md`, this plan |
| 3 Prototype | Not started | Repo-only artifacts + `tools/validate-night-city.ps1` + `docs/PROTOTYPE_NOTES.md`; zero active writes |
| 4 Integration | Not started; requires explicit approval | Backups + active copies + `docs/INTEGRATION_LOG.md` |
| 5 Validation | Not started | `docs/VALIDATION_REPORT.md` + rollback drill |

Each milestone below has two gates:
- **[P] Prototype gate** — author and statically validate inside the repo. Always allowed once Phase 2 is approved.
- **[I] Integration gate** — only after explicit approval for active configuration changes. Always creates `${NIGHT_CITY_BACKUP_DIR}/<YYYYMMDD-HHMMSS>/` with `MANIFEST.txt` first, copies only validated files, and stops if an unexpected existing file differs.

**Milestones M1–M8 are sequential.** A milestone is done when its [P] criteria pass; its [I] criteria pass at the integration point for that milestone. M7 integrates the full set; M8 refines and regresses.

## 1. Decisions Required Before Affected Milestones

| Decision | Needed by | Default if unanswered |
|---|---|---|
| D-001: root `ARCHITECTURE.md`/`IMPLEMENTATION_PLAN.md` remain canonical (no `docs/` duplicates) | Document approval | Keep root files |
| D-004: new `night-city` layout/theme, `agent-usage` stays active and untouched | M1 [I] | New files only, no auto-activation |
| D-002: OpenCode config source of truth (`opencode.json` vs `opencode.jsonc`) | M5 [I] | Do not edit either config; theme only if it works without a selector edit |
| D-003: install Starship (Branch A) or pure PowerShell 5.1 prompt (Branch B) | M6 [I] | Branch B (no new dependency) |
| D-005: system title bar kept | Out of scope unless requested | Kept |

## 2. File Plan (all repo-relative; [P] files are never written to app dirs until [I])

| File | Milestone | Action | Active destination at [I] |
|---|---|---|---|
| `tools/validate-night-city.ps1` | M1 | create | none (repo only) |
| `herdr/themes/night-city.json` | M1 | create | `${HERDR_CONFIG_DIR}\themes\night-city.json` |
| `herdr/layouts/night-city.json` | M1 (refined M2–M4, M8) | create | `${HERDR_CONFIG_DIR}\layouts\night-city.json` |
| `herdr/layouts/night-city.svg` | M1 (refined M3, M8) | create | `${HERDR_CONFIG_DIR}\layouts\night-city.svg` |
| `opencode/themes/night-city.json` | M5 | create **only if** Gate 1 verifies support | `${OPENCODE_CONFIG_DIR}\themes\night-city.json` |
| `starship/starship.toml` | M6 Branch A | create only if Starship installed/approved | `${STARSHIP_CONFIG_DIR}\starship.toml` |
| `powershell/profile.ps1` | M6 | create (content differs per branch) | `${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1` |
| `herdr/keys/night-city.keys.json` | none in v1 | not created | none |
| `herdr/mods/*` | none in v1 | not created | none |
| `docs/PROTOTYPE_NOTES.md` | M1, updated each milestone | create | none |
| `docs/INTEGRATION_LOG.md` | M1 [I] onward | create | none |
| `docs/VALIDATION_REPORT.md` | M1 [I] onward | create | none |
| `${NIGHT_CITY_BACKUP_DIR}/<YYYYMMDD-HHMMSS>/` | each [I] | create | none |

Never modified by any milestone: `keys.json`, `settings.json`, `programs.json`, `shared.json`, `view.json`, `agent-usage*` layout/mods, Herdr-owned files, OpenCode `opencode.json(c)` / `tui.json` / `package.json` / `plugins/` (except a separately approved D-002 selector edit), `service.json`, `auth.json`, `account.json`.

## 3. Milestones

### M1 — Herdr Theme and Base Layout

- **Requirements:** FR-001, FR-002, FR-011 (asset); NFR-004 (static), NFR-009 (palette source).
- **Dependencies:** Phase 2 approval; D-004; D-001 (document).
- **Files affected:**
  - create `herdr/themes/night-city.json` (SPEC §1)
  - create `herdr/layouts/night-city.json` (SPEC §2 reference tree)
  - create `herdr/layouts/night-city.svg` (FR-011)
  - create `tools/validate-night-city.ps1` (validator: JSON, hex, ANSI, ids, mod allowlist, forbidden fields, SVG safety, contrast, palette parity, secret scan; `-SelfTest`)
  - create `docs/PROTOTYPE_NOTES.md`; on [I] create `${NIGHT_CITY_BACKUP_DIR}/<ts>/MANIFEST.txt`, `docs/INTEGRATION_LOG.md`, `docs/VALIDATION_REPORT.md`
- **Implementation tasks:**
  1. Write theme JSON exactly per SPEC §1 / Design System §1.
  2. Write layout JSON per SPEC §2 (root look, `sidebar`/`spaces`/`agents`, `work`/`tabs`/`terminal`, pane frame).
  3. Draw preview SVG matching the structure; flat shapes only.
  4. Implement validator with self-test fixtures (TEST_PLAN §2) and run it.
  5. [P] Record file list, palette, and validator output in `docs/PROTOTYPE_NOTES.md`.
  6. [I] Back up pre-state; copy theme, layout, SVG; run `herdr-app status`; switch layout; capture baseline screenshot; log.
- **Acceptance criteria:** AC-FR-001, AC-FR-002, AC-FR-011 [P asset checks], AC-NFR-004 (static ratios), TEST_PLAN UT-01…UT-12, CV-01…CV-06, CV-09, IT-01, IT-02, IT-03, IT-04, VR-01 (default state).
- **Validation commands:**
  ```powershell
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1 -SelfTest
  herdr-app commands                      # confirm layout.switch argument spelling before [I]
  herdr-app status                        # after [I]: errors must be []
  herdr-app do layout.switch --name night-city
  herdr-app shot ${NIGHT_CITY_BACKUP_DIR}\<ts>\shots\m1-default.png
  ```
- **Potential risks:** layout schema mismatch or unknown field → `layout.error` (schema is grounded in the installed manual; validator + `herdr-app status` catch it); theme scoping misunderstood (theme named like layout → scoped, verified); `layout.switch` CLI spelling (confirm with `herdr-app commands`); SVG preview not matching live window (checked in VR-05 at M8). Mitigation: new files only, escape hatch available, rollback from manifest.

### M2 — Sidebar and Navigation

- **Requirements:** FR-003, FR-009 (rail/fold), FR-008 (sidebar toggle and navigation bindings).
- **Dependencies:** M1 [P] pass; M1 [I] for visual behavior checks.
- **Files affected:** `herdr/layouts/night-city.json` (confirm/fix `sidebar` column: 264/44/420, `chrome`, divider, weights 1:2); `herdr/layouts/night-city.svg` if sidebar ratio changes; `docs/PROTOTYPE_NOTES.md`, validation report.
- **Implementation tasks:**
  1. Confirm ids `sidebar`, `spaces`, `agents` and child blocks render the shipped mods.
  2. Verify resize bounds, rail under 160 px, fold to 44 px, hide via `layout.toggle:sidebar` (`ctrl-shift-b`).
  3. Verify `alt-1…9`, `ctrl-shift-pageup/pagedown`, `alt-up/down` navigation with real spaces/agents.
  4. Record any shipped-mod styling limitation (e.g. agent text sizes) without writing a mod.
- **Acceptance criteria:** AC-FR-003, AC-FR-009 (partial: rail/fold at default/narrow widths), AC-FR-008 (rows for `ctrl-shift-b`, `space.*`, `agent.*`), IT-03, TT-08.
- **Validation commands:** validator; `herdr-app status`; `herdr-app shot` at 264 px, 100 px (rail), 44 px, hidden; manual key checks per SPEC §8.
- **Potential risks:** sidebar child mods ignore intended proportions or rail click targets too small (if an AC fails, stop and propose a scoped custom mod rather than patching shipped mods); resizable min/max clamping by Herdr.

### M3 — Terminal Tabs and Pane Styling

- **Requirements:** FR-004.
- **Dependencies:** M2 [P] pass.
- **Files affected:** `herdr/layouts/night-city.json` (`tabs` block 36 px, `terminal` block with `tab: "active"` and `pane` frame/header); `herdr/layouts/night-city.svg` (frame/gap/header depiction); `docs/PROTOTYPE_NOTES.md`.
- **Implementation tasks:**
  1. Verify tab strip: height, `tabs` mod, new-tab affordance, select/rename/close.
  2. Verify pane frame: gap 6, radius 6, `background` fill, `border`, `focus` `accent`, header `pane` mod 28 px top always.
  3. Exercise splits (right/down), zoom, pane drag, single-pane tab, empty workspace.
  4. Exercise a full-screen program and long scrollback; check padding/legibility.
  5. Update SVG to match pane framing.
- **Acceptance criteria:** AC-FR-004, TT-01…TT-06, TT-10 (frame states), VR-04.
- **Validation commands:** validator; `herdr-app status`; `herdr-app shot` in single/split/zoomed/full-screen states; in-terminal checks per TEST_PLAN §5.
- **Potential risks:** `pane` header controls clipped at 28 px (height is adjustable within the reference spec if AC-FR-004 fails); full-screen program colors clash with theme (acceptable per Herdr padding rules, verify legibility); `reveal: "always"` plus `position: "top"` visual mismatch (manual-verified fields; confirmed by screenshot).

### M4 — Agent Status Components

- **Requirements:** FR-005, FR-007; supports NFR-004/NFR-009 for status colors.
- **Dependencies:** M3 [P] pass; M1 theme.
- **Files affected:** `herdr/themes/night-city.json` (only if contrast/visual check shows a token needs adjustment within Design System rules); no new mods; `docs/PROTOTYPE_NOTES.md`, validation report.
- **Implementation tasks:**
  1. Confirm status colors in sidebar `agents` and pane headers come from `working`/`blocked`/`done`/`idle`/`unknown`.
  2. Test with a real OSC 7501-reporting agent inside Herdr (OpenCode 2.6.7 first). Record whether OpenCode reports.
  3. Verify urgency order and labels; verify notifications (toast + sound) on blocked/done while unfocused, click-through.
  4. Confirm `settings.json` untouched (`sounds.enabled: true`) and no custom toast/notification assets.
  5. If no reporting agent exists, document the limitation per AC-FR-005 fallback; do not fake statuses.
- **Acceptance criteria:** AC-FR-005, AC-FR-007, AS-01…AS-06, WC-08.
- **Validation commands:** validator (contrast + token checks); `herdr-app status`; `herdr-app shot` with agent states; `Get-FileHash ${HERDR_CONFIG_DIR}\settings.json` compared to baseline.
- **Potential risks:** OpenCode 2.6.7 may not emit OSC 7501 (unverified) → statuses only observable with other agents; acceptable documented limitation; toast screenshot timing (capture opportunistically, otherwise record observation).

### M5 — OpenCode Custom Theme (conditional)

- **Requirements:** FR-010.
- **Dependencies:** M1 palette; resolved D-002; M5 Gate 1 evidence.
- **Files affected:** `opencode/themes/night-city.json` (only if supported); `docs/API_CONTRACTS.md` (append verified contract); possibly the D-002-chosen OpenCode config file (only if the verified selector requires it and the user approves that specific edit); `docs/PROTOTYPE_NOTES.md`.
- **Implementation tasks:**
  1. **Gate 1:** Verify OpenCode 2.6.7 theme support from official docs (cite URL/date) and/or read-only inspection of the installed package. Record exact location, filename, schema, and selection method in `docs/API_CONTRACTS.md` before authoring anything.
  2. If unsupported: record "N/A — unsupported/unverified" with evidence in API_CONTRACTS and the validation report; ensure `opencode/themes/` stays empty; skip to step 5.
  3. If supported: author `opencode/themes/night-city.json` in the verified schema using Design System hexes; extend validator for palette parity/schema.
  4. [I] Back up the target(s) and (only if needed) the D-002 config file; copy theme; apply approved selector edit; `opencode reload`; `opencode debug config`; `opencode plugin list`; live TUI check in a Herdr terminal; screenshot.
  5. Verify no OpenCode data/secret files were read or copied.
- **Acceptance criteria:** AC-FR-010, IT-05, TT-05, VR-06 (if themed), RB-04 (if themed), UT-12 (if themed).
- **Validation commands:**
  ```powershell
  opencode --version
  opencode debug config
  opencode plugin list
  opencode reload
  ```
  plus validator and `herdr-app shot` of the OpenCode TUI in a Herdr pane.
- **Potential risks:** theming unsupported or schema differs → no-op outcome (allowed); config precedence unknown (D-002) → do not edit config unless selector is proven required and approved; TUI ignores terminal background assumptions → verify live, not from docs alone.

### M6 — Starship Prompt (or Pure PowerShell 5.1 Fallback)

- **Requirements:** FR-006; NFR-005.
- **Dependencies:** M1 palette; resolved D-003; if Branch A, Starship installed first with explicit approval.
- **Files affected:** create `powershell/profile.ps1`; Branch A only: create `starship/starship.toml`; `docs/API_CONTRACTS.md` (append verified Starship version/contract if installed); `docs/PROTOTYPE_NOTES.md`.
- **Implementation tasks:**
  1. Record branch decision (D-003) in the validation report.
  2. **Branch A:** [I] install Starship with the approved command (e.g. `scoop install starship`), run `starship --version`, confirm config schema and PowerShell init output against the installed version; update API_CONTRACTS §9. Author `starship/starship.toml` with palette/format modules; author `powershell/profile.ps1` with the `Get-Command starship` guard, `STARSHIP_CONFIG` set to `${STARSHIP_CONFIG_DIR}\starship.toml`, and PowerShell init.
  3. **Branch B:** author `powershell/profile.ps1` with a PS 5.1 `prompt` function (two lines, cyan directory, yellow `❯`/clean branch, magenta dirty/error, local `git` only in repos).
  4. [P] Parse with 5.1 parser; scan for PS 7 syntax; check palette hexes via validator; validate TOML only via installed Starship (Branch A).
  5. [I] Back up pre-state (profile absent, config absent); copy profile (and `starship.toml` in Branch A); open a real `powershell.exe` session and a Herdr terminal; test home, clean repo, dirty repo, non-repo, failing command; test guard for missing Starship (session-scoped PATH); measure prompt render time; record.
- **Acceptance criteria:** AC-FR-006, AC-NFR-005, WC-01…WC-05, CV-03, CV-04, CV-07 (Branch A), RB-05.
- **Validation commands:**
  ```powershell
  powershell.exe -NoProfile -Command "$e=$null;$t=$null;[void][System.Management.Automation.Language.Parser]::ParseFile('powershell\profile.ps1',[ref]$t,[ref]$e); $e.Count"
  powershell.exe -NoProfile -Command "$PSVersionTable.PSVersion"
  where.exe starship        # Branch A only
  starship --version        # Branch A only
  powershell.exe            # interactive prompt tests, standalone
  ```
  plus validator, prompt render timing (`Measure-Command { prompt }` ×20 in small and large repos), and a Herdr terminal check.
- **Potential risks:** Starship installation changes user machine state (approval required; uninstall path recorded); Starship PS 5.1 init or config keys unverified until installed; PS 5.1 parsing differences; profile overwriting risk on later runs (manifest/stop-if-exists rule); Git calls slow on huge repos (measure; restrict to repo presence check).

### M7 — Full Integration

- **Requirements:** FR-008 (full); NFR-002, NFR-003, NFR-006, NFR-007 (plus all integration ACs from M1–M6).
- **Dependencies:** M1–M6 [P] complete with all ACs passed; M5 open (theme or documented N/A); M6 branch decided; explicit approval to integrate the full set; all decisions required by integrated items resolved.
- **Files affected:** `${NIGHT_CITY_BACKUP_DIR}/<YYYYMMDD-HHMMSS>/` (manifest, shots); active destinations from SPEC table; `docs/INTEGRATION_LOG.md`; `docs/VALIDATION_REPORT.md`; `docs/PROTOTYPE_NOTES.md` final notes.
- **Implementation tasks:**
  1. Freeze staged artifacts; compute hashes; re-run validator and self-test.
  2. Hash all protected active files (keys, settings, shared, view, agent-usage layout/mods, OpenCode configs, Herdr-owned files) for before/after comparison.
  3. Create backup folder + `MANIFEST.txt` (every target, pre-state, backup path, repo source hash).
  4. Copy in order: Herdr theme → layout → preview → (M6 profile + optional starship.toml) → OpenCode theme (if applicable). Stop on any unexpected existing differing file.
  5. Verify per-artifact health immediately (`herdr-app status`, `opencode debug config` if touched, 5.1 shell start).
  6. Run full regression: protected-file hashes, `keys.json` bindings, `agent-usage` switch, cross-surface screenshots, no `*.error` files.
  7. Perform the rollback drill (TEST_PLAN §9) and re-integrate.
  8. Complete `docs/INTEGRATION_LOG.md` and `docs/VALIDATION_REPORT.md` (commands, outputs, limitations, rollback instructions).
- **Acceptance criteria:** AC-FR-008, AC-NFR-002, AC-NFR-003, AC-NFR-006, AC-NFR-007; IT-01…IT-08, RB-01…RB-07; all previously passed ACs still pass.
- **Validation commands:** validator; `herdr-app status`; `herdr-app shot`; `Get-FileHash` comparisons; `opencode debug config`/`plugin list`/`reload`; `powershell.exe` prompt checks; manual rollback drill.
- **Potential risks:** partial integration leaving mixed state (manifest + per-artifact verify + rollback on failure); overwriting an unexpected pre-existing file on a later run (manifest stop rule); accidentally touching secrets (backup only target config files; secret scan); forgetting to re-verify after rollback/re-integration (checklist in validation report).

### M8 — Visual Refinement and Regression Testing

- **Requirements:** FR-009, FR-011 (final visual check); NFR-001, NFR-004, NFR-008, NFR-009; regression of all FR/NFR.
- **Dependencies:** M7 complete and healthy.
- **Files affected:** only if an AC fails: `herdr/themes/night-city.json`, `herdr/layouts/night-city.json`, `herdr/layouts/night-city.svg`, `powershell/profile.ps1`, `starship/starship.toml`, conditional `opencode/themes/night-city.json` (each change re-validated and re-integrated with a new backup); `docs/VALIDATION_REPORT.md` final; `docs/PROTOTYPE_NOTES.md` closed.
- **Implementation tasks:**
  1. Capture full screenshot matrix (TEST_PLAN VR-01): 1024×700 folded, 1280×720, 1440×900 single/split/zoomed/full-screen, 1920×1080, 2560×1440 (if available), sidebar rail.
  2. Run visual checklist VR-02…VR-07: palette, contrast, clipping, preview similarity, cross-surface parity, baseline diff against M1–M4 shots.
  3. Run responsive matrix (AC-FR-009) and zoom 0.5/1.0/2.0/3.0.
  4. Run performance checks (AC-NFR-001): typing latency sanity, prompt timing, no NIGHT CITY processes.
  5. Confirm minimal footprint (AC-NFR-008) and artifact table match.
  6. Fix only failing-AC items, re-run affected tests, update report. No redesign after this point without a new spec change.
- **Acceptance criteria:** AC-FR-009, AC-FR-011 (preview similarity), AC-NFR-001, AC-NFR-004, AC-NFR-008, AC-NFR-009, VR-01…VR-07; regression of AC-FR-001…010 and all NFRs.
- **Validation commands:** validator; `herdr-app status`; `herdr-app shot` per state; `Measure-Command { prompt }`; `Get-Process` sanity; file listing diff.
- **Potential risks:** over-refinement that breaks verified behavior or bloats scope (freeze rule: only AC failures fixed); screenshot color variance from OS/GPU (note variance, compare against token math); display may not offer 2560×1440 (record actual resolution); preview/window drift (single SVG touch-up with the layout change).

## 4. Requirement → Milestone Coverage Matrix

| Req | M1 | M2 | M3 | M4 | M5 | M6 | M7 | M8 |
|---|---|---|---|---|---|---|---|---|
| FR-001 | ● | | | ○ | | | | ○ |
| FR-002 | ● | ○ | ○ | | | | | ○ |
| FR-003 | | ● | | | | | | ○ |
| FR-004 | | | ● | | | | | ○ |
| FR-005 | | | | ● | | | | ○ |
| FR-006 | | | | | | ● | | ○ |
| FR-007 | | | | ● | | | | ○ |
| FR-008 | | ○ | | | | | ● | ○ |
| FR-009 | | ○ | | | | | | ● |
| FR-010 | | | | | ● | | ○ | ○ |
| FR-011 | ○ | | ○ | | | | | ● |
| NFR-001 | | | | | | | | ● |
| NFR-002 | | | | | | | ● | ○ |
| NFR-003 | | | | | | | ● | ○ |
| NFR-004 | ○ | | | | | | | ● |
| NFR-005 | | | | | | ● | ○ | ○ |
| NFR-006 | | | | | | | ● | ○ |
| NFR-007 | | | | | | | ● | ○ |
| NFR-008 | | | | | | | | ● |
| NFR-009 | ○ | | | | | | | ● |

● = primary completion milestone; ○ = touched or regression-checked. Every FR has a primary milestone; every milestone lists at least one requirement; M7 is the integration gate and M8 the final verification gate.

## 5. Cross-Cutting Risks and Mitigations

| Risk | Milestones | Mitigation |
|---|---|---|
| Breaking the live Herdr UI | M1–M4, M7, M8 | New files only; `herdr-app status` after each change; `herdr-app shot`; escape hatch; backups; rollback drill |
| Existing `agent-usage` / keys / settings disturbed | M1, M7 | Hash baselines; never target those files; verify after integration and rollback |
| OpenCode theming unverified / config ambiguity | M5, M7 | Gate 1; D-002; no-op outcome allowed; no dead files |
| Starship absent or PS 5.1 incompatibility | M6, M7 | Branch B default; guarded profile; 5.1 parser check; live 5.1 tests; approval before install |
| Agent status not emitted by OpenCode | M4, M8 | Verify live; record limitation; no fake status mod |
| Secrets leaked into repo/docs/backups | M5, M7 | Backup only target configs; validator secret scan; never copy `service.json`/`auth.json`/`account.json` |
| Scope creep into custom mods/fonts/icons | M2–M4, M8 | Freeze rule: only fix failing ACs; new mod/font/icon requires spec change + approval |
| Undocumented Herdr fields | M1–M4 | Reference tree uses only manual-verified fields; validator rejects forbidden/unknown-shape fields; no guessing |

## 6. Rollback Quick Reference

1. Locate the latest `${NIGHT_CITY_BACKUP_DIR}/<YYYYMMDD-HHMMSS>/MANIFEST.txt`.
2. For each target listed as created by NIGHT CITY: delete the active file.
3. For each target listed as pre-existing or edited: copy the backup back to its original path.
4. Herdr: `herdr-app status` → expect `errors: []`; select `agent-usage` or `main`. Emergency: `ctrl-alt-shift-escape`.
5. OpenCode (if touched): `opencode reload`; `opencode debug config`; `opencode plugin list` → ponytail 5.3.3; confirm original look.
6. Shell: open a new `powershell.exe` session → stock prompt, no error.
7. Recompute protected-file hashes against the M7 baseline.
8. Record the rollback in `docs/INTEGRATION_LOG.md` / `docs/VALIDATION_REPORT.md`.

## 7. Completion Report (to be produced after M8)

`docs/VALIDATION_REPORT.md` must contain: created files, modified files (expected: none of the protected set), commands run with outputs, AC pass/fail table, screenshots list, known limitations (OpenCode theme outcome, agent-status reporting outcome, prompt branch and Starship version, window-size limits, unreachable 2560×1440 if applicable), and rollback instructions.
