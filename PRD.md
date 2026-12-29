# NIGHT CITY — Product Requirements Document (PRD)

Status: Phase 2 specification, awaiting approval. Nothing in this document has been applied to an active application configuration.
Sources: `docs/DISCOVERY.md` (technical source of truth), installed Herdr 0.1.21 manual (`~/.config/herdr-app/AGENTS.md`), `herdr.d.ts`, active `keys.json` / `settings.json`.

Fact labels used across all Phase 2 documents:
- **Verified** — observed on this machine (DISCOVERY.md or read-only inspection of installed files).
- **Proposed** — a Phase 2 decision for implementation, not yet in effect.
- **Unverified** — assumed or externally documented only; must be confirmed before being relied on.

## 1. Product Vision

NIGHT CITY is a cohesive, dark, industrial "Night City Neon" work environment for the user's daily terminal and agent workflow. It spans three surfaces that already exist on the machine — **Herdr Desktop** (window, layout, sidebar, tabs, panes), **OpenCode** (agent TUI), and the **Windows PowerShell prompt** — using one shared palette and one visual language, without replacing or destabilizing the user's existing customizations.

It is not a game skin, not a new terminal emulator, and not a plugin ecosystem. It is a curated set of declarative themes, a layout, and a prompt that make the existing tools feel like one product.

## 2. Target Environment

| Item | Verified state | Impact |
|---|---|---|
| OS / shell | Windows; Windows PowerShell 5.1.26100.7019; PowerShell 7 absent | All scripts and profile must run on 5.1 |
| Herdr app | 0.1.21 at `%LOCALAPPDATA%\Programs\herdr-app\herdr-app.exe` | Theme/layout target |
| herdr-core (`hc`) | 0.1.23 at `%LOCALAPPDATA%\Programs\herdr-core\hc.exe` | Runs terminals/agents; unchanged |
| Herdr app home | `%USERPROFILE%\.config\herdr-app` | Integration destination for theme/layout |
| Active Herdr layout | `agent-usage` (user clone) with user mods `agent-usage*` | Must be preserved and remain usable |
| OpenCode | 2.6.7, config `%USERPROFILE%\.config\opencode`; `opencode.json` + `opencode.jsonc` both loaded; plugin `ponytail` 5.3.3 | Theme target; config ambiguity must not be disturbed |
| Windows Terminal | 1.23.20211.0 installed | Optional host for the PowerShell prompt; not themed by this project |
| Starship | Not installed; no profile scripts exist | Prompt approach depends on approval to install Starship or use a pure PowerShell prompt |
| Repo | `C:\Users\meztli\Documents\Projects\night-city-herdr`, not a git repo | Isolated staging area |

Target display assumption (**Unverified**): a single Windows desktop at 1920×1080 or 2560×1440, 100 % scaling. Behavior at other DPI/scaling is covered only through Herdr's own zoom.

## 3. User Experience Goals

1. **One identity.** Herdr, OpenCode, and the prompt share the same yellow / cyan / magenta accents on dark industrial surfaces (see `docs/DESIGN_SYSTEM.md`).
2. **Terminal first.** Text contrast and terminal readability are never sacrificed for decoration.
3. **Balanced density.** 14 px JetBrains Mono, 1.0 line height/cell width, a 264 px sidebar, 6 px pane gaps.
4. **Immediate orientation.** Spaces and agents live in a left sidebar; tabs sit above the workspace; the focused pane is marked in yellow; agent state is readable at a glance by color and text.
5. **No surprises.** Existing layouts, mods, keybindings, OpenCode providers/plugins, and the empty profile baseline remain valid. NIGHT CITY is additive and reversible.
6. **Native behavior.** Everything uses Herdr's documented surface. No HTML/CSS, no fake mockups, no undocumented APIs.

## 4. Primary Use Cases

| ID | Use case | Success looks like |
|---|---|---|
| UC-1 | Open a terminal workspace for a project | Switch to `night-city`; sidebar lists spaces/agents; tabs and panes render in the NIGHT CITY theme; typing works immediately |
| UC-2 | Run several agents (e.g. OpenCode) across tabs | Agent rows/pane headers show working/blocked/done/idle in cyan/magenta/green/neutral; blocked/done still toast and sound |
| UC-3 | Navigate quickly without the mouse | Existing keys select spaces/tabs/agents, split/zoom panes, fold the sidebar, cycle layouts |
| UC-4 | Run OpenCode inside a Herdr terminal | The OpenCode TUI uses the NIGHT CITY palette if 2.6.7 supports custom themes; otherwise the limitation is documented and no dead config is installed |
| UC-5 | Open a PowerShell tab or Windows Terminal | The prompt renders the NIGHT CITY two-line prompt with folder and Git context, with or without Starship as decided |
| UC-6 | Work on a narrow window | Sidebar folds to a rail (or hides via `ctrl-shift-b`); the workspace keeps usable width |
| UC-7 | Something breaks | Invalid file falls back to last good version; backups and documented rollback restore the previous state |

## 5. Functional Requirements (summary; normative detail in `SPEC.md`)

| ID | Requirement | Milestone |
|---|---|---|
| FR-001 | Herdr NIGHT CITY color theme (dark palette, ANSI 16, semantic overrides, layout-scoped) | M1 |
| FR-002 | Herdr NIGHT CITY base layout (`night-city`, sidebar + workspace, fonts/metrics) | M1 |
| FR-003 | Sidebar and navigation (spaces + agents, resizable, rail, foldable) | M2 |
| FR-004 | Terminal tabs and pane styling (tab strip, pane frames, headers) | M3 |
| FR-005 | Agent status visualization (working/blocked/done/idle/unknown) | M4 |
| FR-006 | Prompt appearance (Starship or pure PowerShell 5.1 fallback) | M6 |
| FR-007 | Notification behavior and appearance | M4 |
| FR-008 | Keyboard interaction (existing bindings keep working; no `keys.json` change) | M2, M7 |
| FR-009 | Responsive behavior (window sizes, rail, fold, zoom) | M2, M8 |
| FR-010 | OpenCode NIGHT CITY theme (conditional on verified support) | M5 |
| FR-011 | Layout identity and preview (title "NIGHT CITY", settings preview SVG) | M1, M8 |

## 6. Non-Functional Requirements (summary; normative detail in `SPEC.md`)

| ID | Requirement |
|---|---|
| NFR-001 | Terminal responsiveness and performance — no added polling/animations or input lag |
| NFR-002 | Configuration isolation — assets stay in the repo until integration; no Herdr-owned files edited; existing user work preserved |
| NFR-003 | Reversibility — backup before every active write; rollback removes only NIGHT CITY artifacts |
| NFR-004 | Readability — key text pairs ≥ 4.5:1 contrast; terminal body ≥ 7:1 |
| NFR-005 | Windows / PowerShell 5.1 compatibility |
| NFR-006 | Error resilience — invalid files never take down the running UI or shell |
| NFR-007 | Security and secrets hygiene — no credentials in repo; no new network calls; no custom unsandboxed mod code |
| NFR-008 | Minimal footprint — only listed artifacts; no new dependencies except Starship if approved |
| NFR-009 | Visual consistency — one palette and accent usage across all three surfaces |

## 7. Scope

### In scope
- `herdr/themes/night-city.json` (Herdr theme, dark only).
- `herdr/layouts/night-city.json` and `herdr/layouts/night-city.svg` (layout + preview).
- Use of shipped Herdr mods `spaces`, `agents`, `tabs`, `pane` (and `toast` as default).
- `opencode/themes/night-city.json` **only if** OpenCode 2.6.7 theme support is verified; otherwise documented limitation.
- `starship/starship.toml` + `powershell/profile.ps1` (Branch A: Starship approved and installed) **or** `powershell/profile.ps1` only (Branch B: pure PowerShell 5.1 prompt).
- `tools/validate-night-city.ps1` (zero-dependency validator, PS 5.1, self-test mode).
- Documentation and backups (`backups/<timestamp>/`, prototype/integration/validation reports).

### Out of scope
- Editing or restyling the existing `agent-usage` layout, its mods, or its `keys.json` section.
- Any new or modified custom Herdr mod (only reconsidered if an acceptance criterion fails with shipped mods).
- Light theme variant or runtime light/dark switching.
- Custom window titlebar (`titlebar: "none"`), custom window controls, window blur, glow animations, background images.
- Windows Terminal theme/settings, prompt sounds, shell aliases/functions beyond the prompt, PowerShell 7 installation, WSL changes.
- OpenCode providers, models, plugins (`ponytail`), agent configuration, or resolving `opencode.json` vs `opencode.jsonc` beyond what the theme requires (decision D-002).
- Installing dependencies other than Starship (and only with explicit approval).
- Telemetry, update settings, font installation, or `settings.json` changes.

## 8. Technical Constraints

| ID | Constraint | Source |
|---|---|---|
| TC-1 | Herdr has no HTML/CSS/web view and no DOM; mods are GPUI JavaScript if any are written | Verified (DISCOVERY) |
| TC-2 | Only the root look applies in Herdr 0.1.21; per-block look is not available | Verified (Herdr manual) |
| TC-3 | Herdr layouts have no documented responsive breakpoints; only `min`/`max`/`size`, the shipped rail behavior, and manual fold | Verified (Herdr manual) |
| TC-4 | Herdr theme colors are `#rrggbb`; layout colors are theme names or `#rrggbb[aa]` | Verified |
| TC-5 | A theme file named like a layout is scoped to that layout | Verified |
| TC-6 | OpenCode custom theme support in 2.6.7 is unverified; both `opencode.json` and `opencode.jsonc` are loaded and precedence is undocumented locally | Verified gap (DISCOVERY) |
| TC-7 | Starship is absent; installing it is a new dependency requiring approval | Verified |
| TC-8 | PowerShell 5.1 only; no `pwsh`-only syntax | Verified |
| TC-9 | Herdr-owned files (`AGENTS.md`, `.d.ts`, `frame/`, `icons/`, shipped layouts/mods/themes, `layouts/.state/`) are read-only | Verified |
| TC-10 | On Windows, `ctrl+alt` is AltGr; plain ctrl+letter bindings are reserved by terminal programs | Verified |
| TC-11 | `setBadge` is ignored on Windows; notifications rely on Herdr toasts and sounds | Verified |

## 9. Risks and Assumptions

### Risks

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-1 | A layout/theme edit breaks the live Herdr UI | Low | High | New files only; `herdr-app status` errors empty; `herdr-app shot`; escape hatch `ctrl-alt-shift-escape`; backups |
| R-2 | Shipped `spaces`/`agents`/`tabs`/`pane` mods do not expose the desired look | Medium | Medium | Verify via screenshot at M2–M4; only if an AC fails, scope a custom mod with `herdr-app check` |
| R-3 | OpenCode 2.6.7 has no custom theme mechanism | Medium | Medium | Verify first (M5 gate); if unsupported, FR-010 ends as documented limitation, no files integrated |
| R-4 | Installing Starship is rejected or its PS 5.1 init misbehaves | Medium | Medium | Branch B pure PowerShell prompt is specified; profile guards with `Get-Command starship` |
| R-5 | Agent status never appears because OpenCode 2.6.7 does not emit OSC 7501 reports | Medium | Medium | **Unverified**; test in M4 with a real agent; status colors still themed; limitation documented if absent |
| R-6 | Windows PowerShell 5.1 rejects profile syntax that works in PS 7 | Low | High | Parse with 5.1 parser; live 5.1 session test; no ternary/null-coalescing syntax |
| R-7 | Existing `agent-usage` work or OpenCode config is disturbed during integration | Low | High | Explicit destination list; backup-first; `keys.json`/`settings.json` untouched; diff before/after |
| R-8 | Palette colors drift between Herdr, OpenCode, prompt, and docs | Medium | Low | Single token table in DESIGN_SYSTEM; validator checks hex values across staged files |

### Assumptions

| ID | Assumption | Status |
|---|---|---|
| A-1 | Shipped mods `spaces`, `agents`, `tabs`, `pane`, `toast` remain available in Herdr 0.1.21 and are restored if edited | Verified in manual; re-verify at integration |
| A-2 | The installed Herdr's `colors` override keys match the documented `theme()` names | Verified from manual; validator does not reject unknown keys, `herdr-app status` is the final check |
| A-3 | OpenCode inherits terminal fonts/background from the hosting Herdr terminal | Unverified; visual check in M5 |
| A-4 | Starship's official config format and `starship init powershell` work under Windows PowerShell 5.1 | Unverified (not installed); confirmed in M6 if Branch A chosen |
| A-5 | A Herdr window can be sized to at least 1024×700 for responsive checks | Unverified until test; minimum window size undocumented |
| A-6 | The repo path is stable during the project; integrated configs must not reference the repo path at runtime | Proposed; prompt config is copied to `%USERPROFILE%\.config\starship.toml` |

## 10. Open Decisions (blockers or branch points)

| ID | Decision | Proposed default | Needed by |
|---|---|---|---|
| D-001 | Canonical location of `ARCHITECTURE.md` / `IMPLEMENTATION_PLAN.md` (requested under `docs/`, existing drafts at repo root) | Keep repo-root files as canonical; no duplicates | Document approval |
| D-002 | OpenCode config source of truth (`opencode.json` vs `opencode.jsonc`) and whether a theme key must be added there | Do not edit either file unless the verified theme mechanism requires it | M5 |
| D-003 | Install Starship (`scoop install starship`) or use pure PowerShell 5.1 prompt | Branch B (no new dependency) works immediately; Branch A preferred for Git/module prompt | M6 |
| D-004 | Confirm NIGHT CITY as a new layout name that does not auto-activate | New `night-city` layout/theme; `agent-usage` stays active and untouched | M1 integration |
| D-005 | Hiding the system titlebar for a fully custom chrome | Keep system titlebar in v1 | Out of scope unless requested |

## 11. Success Definition

Phase 2 succeeds when this PRD, `SPEC.md`, `ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/API_CONTRACTS.md`, `docs/ACCEPTANCE_CRITERIA.md`, `docs/TEST_PLAN.md`, and `IMPLEMENTATION_PLAN.md` are internally consistent, every functional requirement has measurable acceptance criteria, every milestone maps to requirements, and the open decisions above have an owner. No application configuration is modified in Phase 2.
