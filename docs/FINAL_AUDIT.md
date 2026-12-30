# NIGHT CITY v1.0 — Final Independent Audit

Date: 2026-12-29
Auditor: Independent read-only audit (audit-only constraint; no implementation, staged, active, backup, or specification file was modified)
Scope: Herdr, OpenCode, PowerShell, Starship, cross-component integration

Classification legend for every finding: **PASS** = independently verified with evidence; **FAIL** = verified non-conformance or broken requirement; **NOT VERIFIED** = no sufficient evidence / not exercised (not a pass).

## 1. Executive Summary

NIGHT CITY is a well-isolated, carefully validated setup whose **delivered configuration is healthy and matches its design tokens**. Independent re-checks confirm:

- Staged artifacts validate cleanly (`VALIDATION PASSED`, exit 0; self-test `SELFTEST PASSED`, exit 0).
- All five copied active files are byte-identical to their staged sources, and `cli.json` matches its manifest hash.
- Protected Herdr and OpenCode configuration hashes still match the pre-integration baseline; no shipped/Herdr-owned or unrelated user configuration was overwritten.
- Live Herdr reports `layout: agent-usage`, `zoom: 1.0`, `errors: []`; OpenCode v2.6.7 still lists `ponytail 5.3.3`; the Windows PowerShell 5.1 profile parses with zero errors and renders the two-line NIGHT CITY prompt.
- The design palette, contrast ratios, layout metrics, SVG preview, and PowerShell prompt are consistent with `docs/DESIGN_SYSTEM.md`.

However, the implementation **does not have complete acceptance evidence**:

1. **FR-007 / AC-FR-007 (notifications)** — blocked/done unfocused toast, sound, and click-through were never observed. This is a required functional requirement with **NOT VERIFIED** status, matching the project's own `FINAL_VALIDATION_REPORT.md`.
2. **FR-005 (agent status)** — only working and idle were observed live; blocked, done, unknown, and urgency ordering are **NOT VERIFIED**.
3. **FR-008 (keyboard)** — binding map and `keys.json` integrity pass, but physical keypresses (including `ctrl-shift-b`, `ctrl-shift-u`, plain `Ctrl+R`, and `ctrl-alt-shift-escape`) are **NOT VERIFIED**.
4. **FR-004 / FR-009 / FR-010 residual verification** — pointer drags/clicks/copy-paste/search/right-click, exact display-limited window sizes, and the live active OpenCode TUI (after restart) are **NOT VERIFIED**. Zoom 3.0 fails the literal "scales without clipping" acceptance wording (stock Herdr behavior, documented deviation).
5. **Visual consistency (NFR-009)** — the OpenCode V2 theme uses cyan as its interactive/primary accent in the rendered TUI, conflicting with the design system's rule that yellow is the primary/focus accent and cyan is working/informational. **FAIL**.
6. **Specification/traceability drift** — `cli.json` (the OpenCode selector actually integrated) is documented in `API_CONTRACTS.md` §8, the M7 report, and the manifest, but is absent from the normative SPEC artifact table, NFR-008 footprint list, and D-002 decision wording. `PRD.md`, `SPEC.md`, `ARCHITECTURE.md`, and `IMPLEMENTATION_PLAN.md` still carry "Phase 2 / awaiting approval / nothing integrated / not started" status text.

**Final recommendation: NOT READY FOR RELEASE.** The configuration itself is functional and safe, but release readiness cannot be declared while required acceptance items remain NOT VERIFIED and an acceptance criterion (NFR-009) is FAILing. After the manual checks in §9 are completed, the NFR-009 role mapping is resolved or explicitly accepted, and the normative documents are updated to reflect `cli.json` and the integrated state, the release can be re-evaluated (likely `APPROVED WITH KNOWN LIMITATIONS` if the stock-Herdr zoom/display limitations are accepted).

## 2. Independent Verification Performed

Read in full: `PRD.md`, `SPEC.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md`, `docs/DESIGN_SYSTEM.md`, `docs/API_CONTRACTS.md`, `docs/ACCEPTANCE_CRITERIA.md`, `docs/TEST_PLAN.md`, `docs/DISCOVERY.md`, `docs/PROTOTYPE_NOTES.md`, `docs/M1_REVIEW.md`, `docs/M2_REVIEW.md`, `docs/M3_IMPLEMENTATION_REPORT.md` through `docs/M8_IMPLEMENTATION_REPORT.md`, `docs/VALIDATION_REPORT.md`, `docs/INTEGRATION_LOG.md`, `docs/FINAL_VALIDATION_REPORT.md`, `${NIGHT_CITY_BACKUP_DIR}/20261229-152936/MANIFEST.txt`, all staged artifacts, and `tools/validate-night-city.ps1` (key sections).

Commands run independently (read-only; validator self-test writes only temp fixtures and removes them):

| Check | Independent result | Classification |
|---|---|---|
| `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1` | `VALIDATION PASSED`, exit 0; all theme/layout/SVG/OpenCode/profile/palette/secrets/PS 5.1 checks PASS | PASS |
| Same with `-SelfTest` | `SELFTEST PASSED`, exit 0 | PASS |
| Staged vs active SHA-256 for theme, layout, SVG, profile, OpenCode theme | All 5 match byte-for-byte | PASS |
| `${OPENCODE_CONFIG_DIR}\cli.json` | Exists, 114 bytes, hash `1E913DB3…F2D8` matches manifest; valid JSON with `theme.name=night-city`, `mode=dark` | PASS |
| Protected Herdr hashes vs baseline (`keys.json`, `settings.json`, `shared.json`, `view.json`, `layouts/agent-usage.json`, all 590 baseline files) | All protected/static files match; no shipped file edited; 5 added app/NIGHT CITY files vs baseline plus 3 app-managed `data/*` changes | PASS (protected) / see §5 runtime deltas |
| Protected OpenCode 6 files vs baseline (`opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `package-lock.json`, `bun.lock`) | All match | PASS |
| `herdr-app status` | `layout: agent-usage`, `zoom: 1.0`, `agent: t1p`, `errors: []`, `overlays: []` | PASS |
| `opencode --version` / `plugin list` / `debug config` | `v2.6.7`; `ponytail 5.3.3 @dietrichgebert/ponytail`; config 28,704 chars, no error/invalid/fail lines | PASS |
| PS 5.1 parse of `powershell/profile.ps1` | 0 parse errors | PASS |
| Independent PS 5.1 prompt render (temp non-repo dir) | Function prompt, two-line output, 4 ANSI escapes; cyan/yellow sequences present; `?` glyph in redirected console output (known encoding limitation) | PASS (terminal rendering) / known limitation |
| Starship / pwsh availability | `starship` not found; `pwsh` not found; `starship/` directory empty | PASS (Branch B) |
| Secret filename / credential-pattern scan of repo and backups | No `service.json`/`auth.json`/`account.json` in repo/backups; only regex hit is the synthetic `password = "hunter2"` test fixture documented in `docs/TEST_PLAN.md:36`; no credentials or tokens in staged/integrated files | PASS |
| Repo path scan of integrated files | 0 hits for repo path in all 6 active files | PASS |
| `*.error` files under active Herdr home | None | PASS |
| Visual review of evidence screenshots | Viewed `m3-split-3.png`, `m5-opencode-tui.png`, `m5-opencode-default.png`, `m6-prompt-clean.png`, `m6-prompt-dirty.png`, `m7-reintegrated-night-city.png`, `m8-settings-layout-picker.png`, `m8-zoom-3.0.png`; sampled pixels (`#0E141B` chrome, `#0B0F14` terminal, `#07090C` gap, `#111922` OpenCode panel) | PASS for palette; see §4 for OpenCode accent and zoom findings |

## 3. Requirement Traceability

Status vocabulary: PASS / FAIL / NOT VERIFIED. "Partial" rows state both the verified part and the unverified part.

### 3.1 Functional Requirements

| ID | Requirement | Implementation / evidence | Status |
|---|---|---|---|
| FR-001 | Herdr NIGHT CITY theme, layout-scoped, ANSI 16, semantic overrides | `herdr/themes/night-city.json` exact to SPEC §1; active copy byte-identical; validator PASS; `m7-reintegrated-night-city.png` / `m3-split-3.png` show dark palette and yellow focus; `agent-usage` look unchanged | **PASS** |
| FR-002 | Herdr NIGHT CITY base layout | `herdr/layouts/night-city.json` matches SPEC fields; validator PASS; `herdr-app status` `errors: []`; Settings shows NIGHT CITY; typing/echo evidenced in M8 | **PASS** |
| FR-003 | Sidebar and navigation | Root divider + sidebar divider present per corrected spec; sidebar 264 / min 44 / max 420, weights 1:2, shipped `spaces`/`agents`; command-driven resize/rail/toggle/space/agent navigation passed; `ctrl-shift-b` binding map intact. Pointer drag/clicks and physical `ctrl-shift-b` not exercised | **PASS (static/command)** / **NOT VERIFIED (pointer, physical key)** |
| FR-004 | Tabs and pane styling | Tabs block 36 px, pane gap 6/radius 6/border/focus/header 28 px configured; M3 screenshots show splits, focus yellow border (bottom-right pane in `m3-split-3.png`), headers, zoom, long output, full-screen legibility. Pane drag, pointer selection, branch label in header, TT-09 copy/paste/search, WC-07 link/right-click not exercised | **PASS (configured/live split)** / **NOT VERIFIED (drag/pointer/branch/copy-paste-search)** |
| FR-005 | Agent status visualization | Status tokens validated; live OpenCode-sidebar working (cyan) and idle (grey) observed in M3/M4 evidence. Blocked/done/unknown visuals, pane-header idle badge, and urgency ordering with multiple states not observed live. No fake statuses/custom status widgets exist | **NOT VERIFIED (partial: working/idle PASS)** |
| FR-006 | Prompt appearance (Branch B pure PS 5.1) | Two-line prompt, cyan `#00E5FF` dir, yellow `#FCE300` glyph/clean branch, magenta `#FF2E63` dirty/error; PS 5.1 parse 0 errors; independent render + M6 screenshots confirm clean/dirty/error/non-repo; prompt timing 10.69–62.67 ms avg ≤100 ms; no repo path; idempotent; no Starship needed | **PASS** (Branch B) |
| FR-007 | Notification behavior and appearance | `settings.json` untouched (sounds enabled), no custom toast mods; toast/block/done colors validated statically. Blocked/done unfocused transition, toast appearance, sound playback, click-through never observed. Prior `FINAL_VALIDATION_REPORT.md` lists this as critical unresolved | **NOT VERIFIED** |
| FR-008 | Keyboard interaction | `keys.json` hash identical to baseline; all required bindings present; target commands exercised via `herdr-app do`; plain-ctrl interception not observed in CLI tests. Physical keypresses, plain `Ctrl+R`, `ctrl-shift-u` execution in `agent-usage`, and `ctrl-alt-shift-escape` not tested | **NOT VERIFIED (partial: binding map/commands PASS)** |
| FR-009 | Responsive behavior | 1024×700 and 1280×720 achieved exact; 1440×882 (requested 900) tested; 1554×882 max (requested 1920×1080 and 2560×1440 unavailable on display). Sidebar default/44/hidden works, typing works at 1024×700, zoom 0.5/1.0/2.0 fine; zoom 3.0 clips tab title/terminal text at viewport edge (documented stock Herdr behavior) | **FAIL (literal zoom-3.0 clipping criterion)** / **NOT VERIFIED (exact 1440×900, 1920×1080, 2560×1440)** |
| FR-010 | OpenCode NIGHT CITY theme (conditional) | Gate 1 verified via official docs and isolated 2.6.7 TUI (themed `m5-opencode-tui.png` vs default `m5-opencode-default.png`); schema/palette validator PASS; `cli.json` selector integrated; OpenCode active health clean (`v2.6.7`, ponytail, config clean). Existing live TUI predates integration and still renders old theme until restart; active-session rendering NOT VERIFIED | **PASS (config/isolated TUI)** / **NOT VERIFIED (active live TUI after restart)** |
| FR-011 | Layout identity and preview | Root `title` "NIGHT CITY", `preview` path, safe standalone SVG palette-only; Settings screenshot `m8-settings-layout-picker.png` shows NIGHT CITY + preview + In use; SVG depicts framed terminal while default single-pane live view is unframed (`lone:false`), documented divergence | **PASS (with documented preview/lone divergence)** |

### 3.2 Non-Functional Requirements

| ID | Requirement | Implementation / evidence | Status |
|---|---|---|---|
| NFR-001 | Responsiveness/performance | Prompt avg 10.69/62.07/62.67 ms; no NIGHT CITY processes/timers/polling/network; typing responsive subjectively. Typing-latency comparison vs `agent-usage` not instrumented | **PASS (measured items)** / **NOT VERIFIED (typing comparison)** |
| NFR-002 | Configuration isolation | Protected Herdr and OpenCode files match baseline; only 6 manifest targets added; no repo paths in active files; no shipped/Herdr-owned file edited. Runtime `data/*` and `mods/tabs/{jsconfig.json,gpui-kit.d.ts}` are app-managed (also generated in isolated homes) | **PASS (protected configs)** with runtime-state note |
| NFR-003 | Reversibility | Backup manifest lists all 6 targets as ABSENT plus directory pre-states; rollback instructions documented and drill/re-integration recorded in M7; independent rollback not re-executed in this audit (would mutate active state) | **PASS (manifest/procedure + recorded drill)**; independent re-execution **NOT VERIFIED** |
| NFR-004 | Readability | Independent validator recomputation: fg/bg 16.27, fg/surface 14.85, muted 7.89, dim 5.19, accent 14.76, working 11.41, blocked 4.87, done 10.85, idle 6.13; screenshots legible; `minimum_contrast` unchanged | **PASS** |
| NFR-005 | Windows/PowerShell 5.1 compatibility | PS 5.1.26100.7019 only; `pwsh` absent; profile 0 parse errors and renders under 5.1; ASCII-only profile; no PS7 syntax | **PASS** |
| NFR-006 | Error resilience | Validator negative self-tests pass; no `*.error`; `herdr-app status` errors empty; OpenCode config clean; profile degrades cleanly without Starship (Branch B). Herdr invalid-active-file fallback not live-reproduced | **PASS (tested paths)** |
| NFR-007 | Security/secrets hygiene | No secret files/content in repo/backups; secret scan clean; no custom mods; no network/fetch/exec in staged files; no new dependencies | **PASS** |
| NFR-008 | Minimal footprint | Repo contains only SPEC artifacts + docs/evidence/backups; `herdr/mods` and `starship` empty; no fonts/icons/sounds/lockfiles added. **However** active `cli.json` selector is not in the SPEC artifact table / NFR-008 list ("optional 1 OpenCode JSON" only) and the normative spec was not amended | **FAIL (spec/footprint alignment, documentation)** / repo footprint otherwise PASS |
| NFR-009 | Visual consistency | Palette hex parity across Herdr/OpenCode/profile PASS via validator; Herdr + prompt roles match Design System. OpenCode V2 theme maps `interactive` to cyan and isolated TUI screenshot uses cyan as primary prompt/input/mode accent, while DESIGN_SYSTEM §1.3/§9.1 and NFR-009 reserve yellow for focus/primary and cyan for working/informational | **FAIL (OpenCode accent role); palette parity PASS** |

### 3.3 Undocumented / Incomplete Items Found

- **`cli.json` selector is outside the normative artifact list**: documented in `docs/API_CONTRACTS.md` §8, M7 report, and `MANIFEST.txt`, but absent from SPEC §Staged artifact paths, NFR-008, and D-002 (which only names `opencode.json`/`opencode.jsonc`). This needs a spec amendment or explicit decision record.
- **Stale status headers**: `PRD.md`, `SPEC.md`, `ARCHITECTURE.md`, and `IMPLEMENTATION_PLAN.md` still describe Phase 2 "awaiting approval", "nothing applied/executed", and phases 3–5 "not started". `docs/API_CONTRACTS.md` status line also says Phase 2 despite §8/§11 updates. This contradicts the actual integrated state and is a traceability/documentation defect.
- **M1/M2 implementation reports absent**: only `docs/M1_REVIEW.md` and `docs/M2_REVIEW.md` exist; M3–M8 have implementation reports. The scope requested "all M1–M8 implementation reports" — M1/M2 are review-only, not implementation reports.
- **D-002/D-003 resolution records**: D-003 resolved to Branch B and D-002 effectively bypassed via `cli.json`, but neither PRD decision table carries an updated resolution entry.

## 4. Functional Test Results

| Area | Test / observation | Result |
|---|---|---|
| Herdr startup & health | `herdr-app status` returns active `agent-usage`, zoom 1.0, `errors: []`; no `*.error` files | **PASS** |
| Herdr layout/theme rendering | Active `night-city` files byte-identical to validated staged; evidence shows sidebar chrome `#0E141B`, terminal `#0B0F14`, canvas gap `#07090C`, yellow cursor/focus, split pane framing, headers, Settings preview "NIGHT CITY" | **PASS** |
| Herdr existing layouts preserved | `agent-usage`, `main`, `terminals`, `win98` files match baseline; M7 screenshot `m7-active-agent-usage.png` / report records no theme leak; `shared.json`/`view.json` baseline hashes restored | **PASS** |
| Sidebar behavior | Commands for resize/clamp (44–420), rail at 100/44, toggle, space/agent navigation recorded and consistent with current layout; pointer clicks/drag and physical `ctrl-shift-b` not exercised | **PASS (command/visual)** / **NOT VERIFIED (pointer/physical key)** |
| Tabs/splits/pane styling | M3 screenshots inspectable: `m3-split-3.png` shows 3 panes, 6 px gaps, headers, yellow focus border; `m8-zoom-3.0.png` shows stock zoom clipping; `m7-reintegrated-night-city.png` shows split layout | **PASS**; drag/pointer/branch label **NOT VERIFIED** |
| Agent status communication | OpenCode 2.6.7 drives Herdr agent rows; working/idle observed in M3/M4 evidence and active status reports an agent. Blocked/done/unknown live transitions, urgency order, and pane-header idle badge not observed | **PASS (working/idle)** / **NOT VERIFIED (remaining states/urgency)** |
| Notifications | No evidence of blocked/done unfocused toast, sound, or toast click-through; settings preserved and no fake statuses | **NOT VERIFIED** |
| OpenCode theme rendering | Isolated `opencode --standalone` in isolated Herdr produced visibly different themed TUI (`m5-opencode-tui.png`: blue-black surfaces, cyan accent; default comparison `m5-opencode-default.png`: grey panel, blue accent). Live active TUI was intentionally not restarted and still shows prior theme in `m7-reintegrated-night-city.png` | **PASS (isolated)** / **NOT VERIFIED (active live TUI)** |
| OpenCode health | `v2.6.7`; `debug config` 28,704 chars with no error-like lines; `plugin list` = ponytail 5.3.3; `cli.json` and theme active; protected configs hash-identical | **PASS** |
| PowerShell prompt | PS 5.1 parse 0 errors; independent render has two lines, cyan/yellow ANSI; M6 screenshots show clean yellow `main`, dirty magenta `main*`, magenta error marker, non-repo clean; timing ≤62.67 ms avg; current active profile matches staged hash | **PASS** |
| Starship | Not installed; Branch B selected; `starship/` empty; no `starship.toml`; no Starship dependency introduced | **PASS (Branch B)**; Branch A **NOT VERIFIED / N/A** |
| Cross-component integration | Same palette tokens and role colors across Herdr theme, prompt, OpenCode file; validator palette parity passes; OpenCode live TUI role accent mismatch (cyan vs yellow primary) noted | **FAIL (OpenCode accent role)** / otherwise **PASS** |
| Regression / startup / config loading | `herdr-app status` clean, OpenCode clean, PS profile clean, protected hashes baseline, no repo path runtime dependency | **PASS** |
| Rollback procedures | Manifest lists all six absent targets and pre-state dirs; backup contains only manifest/hash files; rollback instructions match actual active paths; prior rollback drill recorded. Independent re-execution not performed (audit-only) | **PASS (procedure/evidence)** / independent drill **NOT VERIFIED** |

## 5. Visual Review

Compared against `docs/DESIGN_SYSTEM.md` §1–§9 and inspected evidence screenshots:

- **Palette & contrast — PASS.** Theme values match §1.1/§1.2 exactly; validator recomputation matches §1.4 ratios; sampled screenshot pixels include `#0E141B` chrome, `#0B0F14` terminal, `#07090C` pane gap, `#111922` OpenCode panel. Terminal foreground on background 16.27:1 (≥7), all status colors ≥4.5:1 on surface.
- **Typography & density — PASS.** Layout pins JetBrains Mono 14 px, weights 500/700, Geist UI, line/cell 1.0, padding `[8,10]`; screenshots show clean monospace and no overlap at 1024×700/1280×720/1440×882/1554×882. No custom fonts/glow/shadows/blur.
- **Spacing, hierarchy, borders — PASS.** Sidebar 264 (44–420), tab strip 36, pane header 28, gap/radius 6, 1 px border/focus accent; `m3-split-3.png` shows dark surfaces, chrome sidebar, yellow focus border on focused split pane. SVG preview metrics (147/800 sidebar, 20/500 tab strip) correspond to 264/1440 and 36/900 proportions.
- **Prompt visual language — PASS.** `m6-prompt-clean.png` / `m6-prompt-dirty.png`: cyan directory, yellow `❯` and clean branch, magenta `main*` dirty state, magenta error marker in M6 error evidence; two-line layout matches §2/FR-006.
- **OpenCode role accent — FAIL (Major).** In `m5-opencode-tui.png` the primary interactive surface (input panel border/left bar and "Build" mode label) is cyan, and the theme file sets `dark.hue.interactive = $hue.cyan` with `accent = $hue.yellow`. No yellow primary/focus accent is visible in the themed TUI. DESIGN_SYSTEM §1.3 and §9.1 and NFR-009 state yellow is brand/focus/primary and cyan is working/informational. The hexes match the palette, but the role semantics diverge.
- **Preview vs live divergence — PASS with documented limitation.** `m8-settings-layout-picker.png` shows NIGHT CITY preview with `In use`; SVG depicts a framed terminal/header while the default lone pane is unframed/headerless (`lone:false`). Structurally identifiable; documented in M8/API_CONTRACTS.
- **Zoom 3.0 — FAIL vs literal criterion (Minor, stock Herdr).** `m8-zoom-3.0.png` shows tab title and terminal text clipped at the viewport edge. Layout does not overlap or garble; reset restores 1.0; 0.5/1.0/2.0 pass. This is Herdr global zoom behavior, not a layout defect, but AC-FR-009's "zoom scales without clipping" wording is not literally met.

## 6. Technical Findings

- **Configuration isolation — PASS for protected configs.** Independent comparison against `${NIGHT_CITY_BACKUP_DIR}/20261229-152936/baseline-herdr-app-sha256.txt` (590 files) and OpenCode baseline (6 files): zero removed files; zero protected/shipped files changed; 6 added files vs baseline (`layouts/night-city.json`, `layouts/night-city.svg`, `themes/night-city.json`, `mods/tabs/jsconfig.json`, `mods/tabs/gpui-kit.d.ts`, `data/agents/store.json`) plus 3 app-managed data files changed (`data/agent-usage-agents/store.json`, `data/sheet-side/store-cbdbec780f143f28.json`, `data/sheet-tabs/store.json`). The docs' runtime-delta table lists two changed data files; the third (`data/agent-usage-agents/store.json`) changed through normal app use since the report — not a NIGHT CITY artifact.
- **Dependencies — PASS.** Zero unnecessary dependencies: no Starship install (Branch B), no custom mods, no fonts/icons/sounds/packages added; validator uses only PS 5.1 built-ins.
- **API usage — PASS.** Layout/theme fields are documented Herdr 0.1.21 fields; OpenCode V2 theme uses the verified `$schema`/`base`/`dark`/`hue` structure; PowerShell profile uses 5.1-compatible syntax; no undocumented API calls. `cli.json` mechanism is documented in API_CONTRACTS §8 but not in SPEC (see §3.3).
- **Error handling — PASS for tested paths.** Validator rejects malformed fixtures and reads only (main mode); no `*.error`; profile tolerates absence of git/Starship and restores `$LASTEXITCODE`; OpenCode debug config clean. Note: validator self-test still lacks fixtures for ANSI count 17, forbidden `titlebar`/`shadow`/`corners`, bad/missing preview, `url(http)` SVG, and per-file encoding reporting (M1 review carry-over; low severity). OpenCode's one-time post-reload `plugin list` transient (`No plugins found`) was documented and current state is correct.
- **Maintainability — PASS with documentation debt.** Small declarative JSON/SVG, read-only validator, clear separation of concerns; but normative docs are stale relative to delivered state and the OpenCode selector is outside SPEC's artifact table. Those are documentation/traceability failures, not code-quality failures.
- **Encoding — PASS.** Staged artifacts are valid UTF-8/ASCII without BOM; PowerShell profile is ASCII-only with glyphs built from `[char]` codes.

## 7. Security Findings

| Check | Result | Classification |
|---|---|---|
| No credentials/tokens in repo, docs, staged files, or backups | No `service.json`/`auth.json`/`account.json` anywhere in repo/backups; regex scan finds only the synthetic `password = "hunter2"` fixture in `docs/TEST_PLAN.md:36`; backup contains only manifest and hash lists | **PASS** |
| No secrets copied from OpenCode data dirs | No `service.json`/`auth.json`/`account.json` content observed; protected OpenCode configs unchanged | **PASS** |
| Backups preserved | `${NIGHT_CITY_BACKUP_DIR}/20261229-152936/{MANIFEST.txt, baseline-herdr-app-sha256.txt, baseline-opencode-protected-sha256.txt, source-sha256.txt}` present; manifest lists all six targets as ABSENT with source hashes and rollback steps | **PASS** |
| No unrelated configuration overwritten | Protected Herdr files and OpenCode files match baseline; all six targets were absent pre-integration; app-managed runtime deltas are not overwritten user configs | **PASS** |
| No custom unsandboxed mod code | `herdr/mods/` empty in repo; no custom mod integrated | **PASS** |
| No network/exec in staged artifacts | Validator scan + manual review: only local Git call in profile; SVG has only namespace URL; OpenCode `$schema` URLs are identifiers, not runtime fetches | **PASS** |
| Active integration scope | `cli.json` is a new active OpenCode file outside SPEC's explicit artifact list; recorded in manifest/API_CONTRACTS/M7, authorized by M3–M8 instruction, but normative SPEC not amended | **FAIL (documentation/spec alignment, Major)** |

## 8. Known Limitations (as delivered / documented)

1. Blocked/done notifications, toast appearance, sound, click-through, and blocked/done/unknown agent status visuals and urgency order were not observed live.
2. Physical keypress tests (including plain `Ctrl+R`, `ctrl-shift-u`, `ctrl-alt-shift-escape`) and pointer interactions (drag, resize, rail clicks, copy/paste/search, right-click/link) were not performed.
3. Exact display sizes 1440×900, 1920×1080, and 2560×1440 were unavailable on the current logical display (max achieved 1554×882); zoom 3.0 clips content at viewport edge.
4. Existing live OpenCode TUI was not restarted after integration; fresh isolated TUI proves the theme, active TUI needs restart to adopt it.
5. Single-pane default view is unframed/headerless (`lone:false`) while the SVG preview depicts a framed terminal.
6. Typing latency was not instrumented against `agent-usage`.
7. Starship Branch A was not implemented or validated; Branch B (pure PowerShell 5.1) is the delivered and working prompt.
8. `docs/PROTOTYPE_NOTES.md` still has stale M1 screenshot dimensions (1600×1031 vs actual 1600×1020) and stale Phase 2 status wording in PRD/SPEC/ARCHITECTURE/IMPLEMENTATION_PLAN.
9. OpenCode post-reload plugin list exhibited a one-time transient `No plugins found`; subsequent calls report ponytail 5.3.3.

## 9. Issues by Severity

### Critical

| ID | Classification | Issue |
|---|---|---|
| C-1 | **NOT VERIFIED** | **FR-007 / AC-FR-007 notifications and appearance**: unfocused blocked/done toast, sound playback, and toast click-through were never triggered or observed. This is a required functional requirement; it cannot be treated as passing. Evidence needed: a real agent reaching blocked/done while another tab/pane is focused, capturing toast, sound setting, and click-through. |

### Major

| ID | Classification | Issue |
|---|---|---|
| M-1 | **NOT VERIFIED** | **FR-005 residual**: blocked, done, and unknown status visuals in sidebar/pane headers and urgency ordering (`blocked > done > working > idle`) with multiple agents were not observed live. Working/idle and all theme tokens are verified. |
| M-2 | **NOT VERIFIED** | **FR-008 physical keyboard**: binding map and commands verified, but actual keypresses for `ctrl-shift-b`, space/tab/pane/agent bindings, `ctrl-shift-u` in `agent-usage`, plain `Ctrl+R`, and `ctrl-alt-shift-escape` were not exercised. |
| M-3 | **NOT VERIFIED** | **FR-004/TT-09/WC-07 pointer & terminal actions**: pane drag, divider drag/hover accent, pointer clicks on rails/spaces/agents, copy/paste/search shortcuts, right-click terminal menu/link handlers, and branch label in pane header were not tested. |
| M-4 | **NOT VERIFIED** | **FR-010 active TUI**: active user OpenCode TUI predates `cli.json` and still shows the prior theme; isolated fresh TUI is verified themed. A restart/fresh TUI check is required for active-session evidence. |
| M-5 | **FAIL** | **NFR-009 / visual consistency**: OpenCode theme uses cyan as primary interactive accent (`interactive = $hue.cyan`; themed screenshot shows cyan input border/"Build" label) instead of yellow primary/focus (`accent`) specified by DESIGN_SYSTEM §1.3/§9.1. Either change OpenCode role mapping/re-run TUI evidence or record an explicit approved deviation in the design system. |
| M-6 | **FAIL** | **Specification traceability**: `cli.json` selector is not listed in SPEC artifact table/NFR-008 and D-002 only names `opencode.json`/`opencode.jsonc`; PRD/SPEC/ARCHITECTURE/IMPLEMENTATION_PLAN status sections still say Phase 2/not started. Normative documentation must be updated to match delivered state before release sign-off. |

### Minor

| ID | Classification | Issue |
|---|---|---|
| m-1 | **FAIL** | **AC-FR-009 literal zoom-3.0 clipping**: stock Herdr 0.1.21 global zoom clips tab title/terminal text at the viewport edge at 3.0 on the tested 1440-wide window. No layout-level fix is available; accept as documented stock-Herdr limitation or amend the criterion. |
| m-2 | **NOT VERIFIED** | **AC-FR-009 display-limited sizes**: exact 1440×900, 1920×1080, and 2560×1440 were not achievable on the current display; only 1024×700, 1280×720, 1440×882, and 1554×882 were verified. |
| m-3 | **NOT VERIFIED** | **NFR-001 typing-latency comparison** against `agent-usage` was subjective only; prompt timing and absence of timers/processes pass. |
| m-4 | **PASS with limitation** | **Preview divergence**: SVG shows framed terminal; default lone pane is unframed/headerless. Documented and still identifiable. |
| m-5 | **PASS with note** | **Validator self-test coverage gaps**: self-test does not cover ANSI-17, `titlebar`/`shadow`/`corners`, bad/missing preview, `url(http)`, or per-file encoding reporting. Logic appears present; fixtures should be added. |
| m-6 | **PASS with note** | **Documentation staleness**: runtime delta table lists two changed `data/*` files; independent diff found three (extra `data/agent-usage-agents/store.json`, normal app-managed state). M1 note still says screenshot is 1600×1031 vs actual 1600×1020. |

## 10. Final Release Recommendation

**NOT READY FOR RELEASE**

Reasons (all evidence-based):

1. Required functional requirement **FR-007 / AC-FR-007** (blocked/done notification, sound, click-through) is **NOT VERIFIED**; the project's own `FINAL_VALIDATION_REPORT.md` already flagged it as critical unresolved.
2. **FR-005**, **FR-008**, **FR-004/TT-09/WC-07**, **FR-010 active TUI**, exact wide display sizes, and typing-latency comparison remain **NOT VERIFIED** (manual/physical/display-limited evidence missing).
3. **NFR-009** has a demonstrated **FAIL**: OpenCode interactive accent is cyan rather than the design system's yellow primary/focus role.
4. Normative specification documents do not reflect the delivered `cli.json` selector or the integrated state (**FAIL** traceability).

What is confirmed good: validated staged artifacts, byte-identical active copies, protected-config isolation, preserved backups, clean Herdr/OpenCode/PowerShell/Starship-Branch-B health, strong palette/contrast readability, and working prompt/theme mechanics.

To move to **APPROVED WITH KNOWN LIMITATIONS** (or better): complete and record the manual checks in C-1 and M-1…M-4; resolve or explicitly accept M-5 and m-1; and amend `SPEC.md`/`PRD.md`/`ARCHITECTURE.md`/`IMPLEMENTATION_PLAN.md`/`API_CONTRACTS.md` to document `cli.json`, D-002/D-003 resolutions, and the current integration status.

---

**Audit-only note:** No staged artifact, active configuration, backup, or specification was modified by this audit. Only this report (`docs/FINAL_AUDIT.md`) was created.
