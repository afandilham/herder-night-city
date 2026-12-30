# NIGHT CITY — Acceptance Criteria

Status: Phase 2. Every functional requirement (FR-001…FR-011) and non-functional requirement (NFR-001…NFR-009) in `SPEC.md` has one acceptance block below with: **Expected behavior**, **Verification procedure**, **Expected result**, **Failure conditions**.
Gates: **[P]** = prototype gate (repo only, no active config writes); **[I]** = integration gate (after explicit approval, using backups).
Requirement text lives in `SPEC.md`; this file is the pass/fail contract.

## Traceability

| Requirement | Acceptance ID | Milestone(s) | Gate |
|---|---|---|---|
| FR-001 | AC-FR-001 | M1 | P, I |
| FR-002 | AC-FR-002 | M1 | P, I |
| FR-003 | AC-FR-003 | M2 | P (static), I |
| FR-004 | AC-FR-004 | M3 | P (static), I |
| FR-005 | AC-FR-005 | M4 | P (static), I |
| FR-006 | AC-FR-006 | M6 | P (syntax), I |
| FR-007 | AC-FR-007 | M4 | P (static), I |
| FR-008 | AC-FR-008 | M2, M7 | I |
| FR-009 | AC-FR-009 | M2, M8 | I |
| FR-010 | AC-FR-010 | M5 | P (gate), I (if supported) |
| FR-011 | AC-FR-011 | M1, M8 | P, I |
| NFR-001 | AC-NFR-001 | M8 | I |
| NFR-002 | AC-NFR-002 | M7 | P, I |
| NFR-003 | AC-NFR-003 | M7 | I |
| NFR-004 | AC-NFR-004 | M1, M8 | P, I |
| NFR-005 | AC-NFR-005 | M6 | P, I |
| NFR-006 | AC-NFR-006 | M7 | P, I |
| NFR-007 | AC-NFR-007 | M7 | P, I |
| NFR-008 | AC-NFR-008 | M8 | P |
| NFR-009 | AC-NFR-009 | M8 | P, I |

---

## Functional Requirements

### AC-FR-001 — Herdr NIGHT CITY theme
- **Expected behavior:** `herdr/themes/night-city.json` exists with the palette in SPEC §1, is scoped to `night-city`, and renders the app in dark Night City colors.
- **Verification procedure:** [P] Run validator; confirm keys `background`, `foreground`, `selection`, `cursor`, `ansi[16]`, `colors`; confirm all 24 documented color names match SPEC §1 and Design System §1. [I] Copy to active themes dir; `herdr-app status`; switch to `night-city`; `herdr-app shot`.
- **Expected result:** validator passes; `errors: []`; screenshot shows `#0B0F14` terminal background, `#E6EDF3` text, yellow cursor/focus, cyan/magenta/green/neutral status colors; other layouts' looks are unchanged when switched back.
- **Failure conditions:** any invalid hex, ANSI length ≠ 16, undocumented color name, non-empty `errors`, wrong-looking default theme on `night-city`, any visible change to `agent-usage`/`main` while those layouts are active, or light appearance forcing a non-dark theme.

### AC-FR-002 — Herdr NIGHT CITY base layout
- **Expected behavior:** `herdr/layouts/night-city.json` matches the SPEC §2 reference semantics: root row, sidebar column + work column (tabs strip + active tab with pane style), fonts JetBrains Mono 14 / Geist, fixed dark theme, system title bar retained.
- **Verification procedure:** [P] Validator parses JSON, checks node ids (`root`, `sidebar`, `spaces`, `agents`, `work`, `tabs`, `terminal`), allowed mod references, theme color names, no `titlebar: none`, no `window_blur`, no raw hex. [I] Copy, `herdr-app status`, switch layout, `herdr-app shot`, open a terminal and run `Write-Host "NIGHT CITY OK"`.
- **Expected result:** validator passes; `errors: []`; layout listed as "NIGHT CITY" in Settings; sidebar, tab strip, and terminal pane visible in reference proportions at 1440×900 zoom 1; terminal typing/echo works; existing layouts remain listed and functional; active layout before switching was not modified.
- **Failure conditions:** any layout error, missing block/mod, wrong theme, system title bar hidden, layout auto-activates or replaces `agent-usage`, existing layouts disappear, or raw hex appears in layout JSON.

### AC-FR-003 — Sidebar and navigation
- **Expected behavior:** sidebar shows spaces and agents in `chrome`, 264 px default, resizable 44–420, id `sidebar`, shipped mods only, rail under 160 px.
- **Verification procedure:** [P] Static checks for ids/sizes/mod names. [I] In `night-city`: confirm spaces and agents lists; drag divider from 264 to 420, 160, 100, 44 and back; press `ctrl-shift-b` twice; click a space and an agent; run `herdr-app shot`.
- **Expected result:** both lists render and reflect real spaces/agents; width changes within bounds; below 160 px rail appears and remains clickable; `ctrl-shift-b` hides/folds and restores the sidebar using the existing binding; selecting entries changes the shown space/agent; no console/layout errors.
- **Failure conditions:** either list empty when data exists, sidebar cannot resize or exceeds 420 / goes below 44, rail unusable, `ctrl-shift-b` does nothing or throws, or a new nav mod/command is required.

### AC-FR-004 — Terminal tabs and pane styling
- **Expected behavior:** tab strip (36 px, `tabs` mod) above the active tab; pane frames gap 6, radius 6, border 1 px `border`, focused border 1 px `accent`, pane header 28 px top always using shipped `pane` mod.
- **Verification procedure:** [I] In `night-city`: create 3 tabs, split a pane right and down, zoom/unzoom, drag a pane, open a full-screen program (e.g. `opencode` or `vim`/`nano` if available), and a long-output command (`Get-ChildItem -Recurse ${NIGHT_CITY_WORKSPACE} | Select-Object -First 200`). Capture screenshots in single, split, zoomed, and full-screen states.
- **Expected result:** tabs show/select/close/rename; split panes show 6 px gaps with 6 px radius; focused pane has yellow border; header shows title/folder/branch/controls without overlap; full-screen and long output render legibly with no color-bleed in padding; input and selection work.
- **Failure conditions:** header text/controls clipped or overlapping, focus border missing or wrong color, full-screen program unreadable, padding visibly broken, tab strip/tab behavior regressed, or terminal rendering modified by NIGHT CITY.

### AC-FR-005 — Agent status visualization
- **Expected behavior:** statuses use working `#00E5FF`, blocked `#FF2E63`, done `#2EE6A6`, idle `#8A9BA8`, unknown `#7C8E9D` in sidebar agents and pane headers, with text labels retained.
- **Verification procedure:** [P] Theme/value check in validator. [I] Start an agent that reports OSC 7501 (try OpenCode 2.6.7 in a Herdr tab first; otherwise any reporting agent available). Observe working → blocked/idle/done transitions; capture shots. If no agent reports status, inspect a reporting state if obtainable and record the unverified dependency.
- **Expected result:** colors match SPEC §5 exactly; status is identifiable without relying on color alone; urgency matches Herdr's blocked > done > working > idle; no duplicate widgets or errors.
- **Failure conditions:** wrong colors, status invisible in sidebar or pane header, label removed, NIGHT CITY fakes statuses, or (if OpenCode reports nothing) the limitation is not recorded in the validation report. Reporting absence itself is a documented limitation, not an AC failure of the theme.

### AC-FR-006 — Prompt appearance
- **Expected behavior:** prompt renders in Windows PowerShell 5.1 per chosen branch (A Starship if D-003 approved and installed; B pure PowerShell otherwise), two-line, yellow/cyan/magenta cues, Git context in repos, error indicator on failure, no errors outside repos.
- **Verification procedure:** [P] Parse `powershell/profile.ps1` with the 5.1 parser; [Branch A] check `starship.toml` with the installed Starship before copying; validate colors via validator. [I] Open `powershell.exe` (not `pwsh`) standalone and inside a Herdr terminal: check home dir (not a repo), a Git repo (clean and dirty), a failing command (`cmd /c exit 1`), and a new shell with Starship guard exercised (Branch A).
- **Expected result:** two-line prompt with directory (cyan), `❯` (yellow), branch/state present and colored in a repo, non-zero exit marker visible, no error text outside repos, startup time indistinguishable from stock prompt, profile idempotent on re-source.
- **Failure conditions:** syntax error under 5.1, errors printed in non-repo dirs, Git context missing in a repo, prompt slower by >100 ms per render, colors unreadable (contrast below 4.5:1 for text), repo path hard-coded at runtime, profile breaks when Starship is absent (Branch A guard test), or Branch A config integrated without Starship installed.

### AC-FR-007 — Notification behavior and appearance
- **Expected behavior:** Herdr toasts/sounds still fire on blocked/done while unfocused, with NIGHT CITY toast colors and unchanged settings.
- **Verification procedure:** [P] Confirm `settings.json` and `shared.json` unchanged; validator confirms `blocked`/`done`/`popover`/`foreground` tokens and contrast. [I] Using the agent from AC-FR-005, let it reach blocked or finish while another tab/pane is focused; observe toast and sound; click the toast; screenshot the toast if capturable.
- **Expected result:** toast appears with readable text, theme-consistent colors, click navigates to the agent; sound still plays with `sounds.enabled: true`; no custom notification files/mods exist.
- **Failure conditions:** notifications suppressed or duplicated, toast unreadable, `settings.json` modified, a custom toast/sound/notification mod introduced, or toast click no longer navigates.

### AC-FR-008 — Keyboard interaction
- **Expected behavior:** all bindings in SPEC §8 work inside `night-city` without editing `keys.json`.
- **Verification procedure:** [P] Compare `keys.json` hash with the pre-Phase-2 hash. [I] In `night-city`, execute each row of the SPEC §8 table at least once; open a terminal program using a plain `ctrl+<letter>` (e.g. `Ctrl+R` history search) to confirm it is unaffected.
- **Expected result:** each action performs its documented function; `ctrl-shift-b` toggles the sidebar; plain ctrl keys still reach the program; `keys.json` hash identical; `layout:agent-usage` binding still present and functional when `agent-usage` is active.
- **Failure conditions:** any listed binding fails, a new/changed binding exists, `keys.json` changed, plain ctrl keys intercepted, or `ctrl-alt-shift-escape` stops working.

### AC-FR-009 — Responsive behavior
- **Expected behavior:** layout stays usable across window sizes and zoom; sidebar rail/fold works; no overlap or inaccessible controls.
- **Verification procedure:** [I] Resize the Herdr window to 1024×700 (or the smallest achievable, recorded), 1280×720, 1440×900, 1920×1080, 2560×1440 (if display permits; otherwise note). At each: default sidebar, sidebar at 44 px, sidebar hidden. Test app zoom 0.5, 1.0, 2.0, 3.0 at 1440×900. Screenshot the narrow and wide cases; type in the active pane at each narrow state.
- **Expected result:** sidebar stays 264 px by default on wide windows unless resized; rail/fold works; at narrow width with sidebar folded the terminal pane is visible, header controls clickable, typing works; zoom scales without clipping; no error toasts.
- **Failure conditions:** sidebar collapses the workspace to unusable width with no way to fold, header controls unreachable, layout overlap/clipping beyond label truncation, zoom breaks layout, or window refuses small sizes without recording the limit.

### AC-FR-010 — OpenCode theme (conditional)
- **Expected behavior:** custom theme is delivered only if OpenCode 2.6.7 support is verified; otherwise FR-010 is documented as not applicable with no leftover files.
- **Verification procedure:** [P] M5 Gate 1: record official documentation URL/date or installed-package evidence for theme location/schema/selection. If supported, append contract to `docs/API_CONTRACTS.md`, author `opencode/themes/night-city.json` in that schema, run validator palette check. [I] If supported: integrate (plus D-002-approved selector only), run `opencode debug config`, `opencode reload`, `opencode plugin list`; open TUI in a Herdr terminal and screenshot. If unsupported: confirm no `opencode/themes/night-city.json` and no OpenCode config diff.
- **Expected result:** supported path: TUI uses NIGHT CITY palette tokens, `opencode debug config` shows no new errors and same loaded documents, `opencode plugin list` still lists `ponytail` 5.3.3. Unsupported path: gate evidence recorded in `docs/VALIDATION_REPORT.md` and API_CONTRACTS §8, zero OpenCode changes.
- **Failure conditions:** theme authored against an unverified schema; provider/model/plugin behavior changed; service/auth/account data copied into repo, docs, or backups; unsupported branch leaves files or config edits behind; gate evidence missing.

### AC-FR-011 — Layout identity and preview
- **Expected behavior:** root `title` is `"NIGHT CITY"`, `preview` points to `layouts/night-city.svg`, and the SVG is a valid standalone depiction of the layout.
- **Verification procedure:** [P] Validator parses the SVG as XML, rejects `<script>`, external `href`/URLs, and embedded fonts; checks root fields. [I] Open Settings layout picker, screenshot; compare with `herdr-app shot`.
- **Expected result:** Settings shows "NIGHT CITY" with a preview matching the live structure (sidebar, tabs, framed terminal, accent colors) closely enough to identify it.
- **Failure conditions:** preview missing/blank, contains scripts/external refs, shows a different structure (e.g. no sidebar), or title is not "NIGHT CITY".

---

## Non-Functional Requirements

### AC-NFR-001 — Terminal responsiveness and performance
- **Verification procedure:** [I] Confirm no new mod folders, no timers/polling in staged files, no background processes spawned by NIGHT CITY. Type in a busy Herdr pane and measure subjective echo latency vs `agent-usage`; time prompt render (`Measure-Command { prompt }` 20 iterations) in a small and a large repo.
- **Expected result:** typing latency indistinguishable from `agent-usage`; prompt render median ≤ 100 ms in a typical repo; no idle CPU from NIGHT CITY artifacts.
- **Failure conditions:** measurable input lag attributable to NIGHT CITY, prompt render > 100 ms median or network calls, any polling/timer added.

### AC-NFR-002 — Configuration isolation
- **Verification procedure:** [P] `git`-less file listing before/after Phase 2 and M1–M8 confirms no writes outside repo. [I] Hash every protected file before/after: `layouts/agent-usage.json`, `mods/agent-usage*` contents, `keys.json`, `settings.json`, `shared.json`, `view.json`, OpenCode `opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `plugins/`, and all Herdr-owned generated/shipped files. Confirm integrated files contain no repo path.
- **Expected result:** all protected hashes identical; only the manifest-listed NIGHT CITY targets are new/changed; no Herdr-owned file edited.
- **Failure conditions:** any protected file changed, any repo path referenced by an integrated file, or any active change made during [P].

### AC-NFR-003 — Reversibility
- **Verification procedure:** [I] Before integration confirm `${NIGHT_CITY_BACKUP_DIR}/<YYYYMMDD-HHMMSS>/MANIFEST.txt` lists every target pre-state. After successful validation, perform a documented rollback drill: remove NIGHT CITY files, restore any backed-up config, switch Herdr back to `agent-usage`, open a new shell, re-check `herdr-app status`, then re-integrate from repo and re-verify AC-FR-001/002.
- **Expected result:** rollback drill returns the system to pre-integration state with zero errors; re-integration restores NIGHT CITY; manifest matches actual files.
- **Failure conditions:** missing backup or manifest entry, rollback removes unrelated files, post-rollback errors, or re-integration not reproducible.

### AC-NFR-004 — Readability
- **Verification procedure:** [P] Validator recomputes contrast ratios for Design System §1.4 pairs from the actual hex values; checks foreground ≥ 7:1 on `background` and every status text ≥ 4.5:1 on `surface`/`chrome`. [I] Visual check at 100% zoom of terminal text, agent rows, pane headers, toasts, and full-screen program output.
- **Expected result:** all checks pass with the specified ratios; screenshots show clearly legible text without relying on sharpening/glow.
- **Failure conditions:** any key text pair below 4.5:1 actual ratio, foreground on background below 7:1, or `settings.json` `minimum_contrast` changed.

### AC-NFR-005 — Windows / PowerShell 5.1 compatibility
- **Verification procedure:** [P] Parse all `.ps1` files with PowerShell 5.1 parser, scan for PS 7-only operators/parameters. [I] Run profile in `powershell.exe` 5.1 standalone and in a Herdr terminal (verify `$PSVersionTable.PSVersion.Major -eq 5` inside the Herdr terminal); run validator under 5.1.
- **Expected result:** zero parse errors, no PS 7 syntax, profile and validator run cleanly under 5.1.
- **Failure conditions:** any parse error under 5.1, any `pwsh` requirement, any PS 7-only syntax, or tests only performed in PS 7.

### AC-NFR-006 — Error resilience
- **Verification procedure:** [P] Validator negative tests (bad hex, ANSI length 15, duplicate ids, unknown mod, layout injection attempts, missing fields) must all fail with non-zero exit and untouched files. [I] Test error paths that are safe to test: temporarily switch to a valid unrelated layout while editing nothing active; for profile, simulate Starship absence in a child session (Branch A) and confirm no error; for OpenCode, only if a theme is integrated, confirm `opencode debug config` error-free. Confirm no `*.error` files exist after final integration.
- **Expected result:** validator rejects every negative fixture without modifying files; guarded profile degrades cleanly; final state has no `layout.error`, `keys.error`, `settings.error`, `programs.error`.
- **Failure conditions:** validator accepts a malformed file or writes any file, a broken config is left active, missing Starship breaks the shell, or errors remain in `herdr-app status`.

### AC-NFR-007 — Security and secrets
- **Verification procedure:** [P] Validator scans all staged/backup-excluded text files for `service.json`/`auth.json` secret patterns, tokens, and the literal contents/names of `service.json`; manual review confirms no network/fetch/exec calls in any staged file. Confirm no custom Herdr mod exists in `herdr/mods/`.
- **Expected result:** zero secret-pattern hits; no `service.json`, `auth.json`, `account.json` content anywhere in repo or backups; no custom mod files; only Starship (if approved) added as a dependency.
- **Failure conditions:** any secret or credential fragment present, any new unsandboxed code, any network call, or any unapproved dependency.

### AC-NFR-008 — Minimal footprint
- **Verification procedure:** [P] List all files added under `herdr/`, `opencode/`, `starship/`, `powershell/`, `tools/`, `docs/`, `backups/`. Compare to the SPEC artifact table.
- **Expected result:** only the listed files (plus expected docs, manifest, logs, backups) exist; `herdr/mods/` remains empty; no fonts/images/icons/sounds/binaries/lockfiles added.
- **Failure conditions:** extra mods, assets, dependencies, package manifests, or files outside the table without an approved spec change.

### AC-NFR-009 — Visual consistency
- **Verification procedure:** [P] Validator checks palette parity: Herdr theme hexes vs Design System table, and (if present) OpenCode theme and `starship.toml`/profile color values match equivalent roles. [I] Compare side-by-side screenshots of Herdr, OpenCode TUI (if themed), and PowerShell prompt.
- **Expected result:** identical hex values for equivalent roles across all delivered surfaces; yellow focus/primary, cyan working/info, magenta attention/blocked as specified; dark surfaces consistent.
- **Failure conditions:** palette drift, conflicting accent meaning, or a surface using an unregistered accent color.

---

## Definition of Done (project level)

All AC-FR-* and applicable AC-NFR-* pass; N/A items (e.g. AC-FR-010 unsupported branch) have recorded gate evidence; `docs/VALIDATION_REPORT.md` lists commands, outputs, screenshots, known limitations, and rollback verification; `docs/INTEGRATION_LOG.md` lists every integrated file with backup path; no active app config was modified before explicit approval.
