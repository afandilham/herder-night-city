# NIGHT CITY — System Architecture

Status: Phase 2 (updated from the Phase 1 draft). **Verified** = observed in `docs/DISCOVERY.md` or the installed app files; **Proposed** = Phase 2 design, not yet applied. Related: `SPEC.md`, `docs/DESIGN_SYSTEM.md`, `docs/API_CONTRACTS.md`, `IMPLEMENTATION_PLAN.md`.

## 1. System Boundaries

NIGHT CITY never replaces an application layer. Each artifact stays inside the extension surface of exactly one layer:

| Layer | Owner | NIGHT CITY touches | NIGHT CITY must not touch |
|---|---|---|---|
| Herdr UI (`herdr-app` 0.1.21) | Herdr app, `${HERDR_CONFIG_DIR}` | New theme `night-city.json`, new layout `night-city.json`, its preview SVG; uses shipped mods `spaces`, `agents`, `tabs`, `pane`, `toast` | Herdr-owned generated/shipped files, `layouts/agent-usage.json`, user mods `agent-usage*`, `keys.json`, `settings.json`, `shared.json` |
| herdr-core (`hc` 0.1.23) | herdr-core, `${HERDR_CORE_DATA_DIR}` | Nothing | Everything |
| OpenCode 2.6.7 | OpenCode, `${OPENCODE_CONFIG_DIR}` | Optional theme file `themes/night-city.json` **only if** verified supported; possibly a theme selector key in a config file under D-002 | `service.json`, `auth.json`, `account.json`, providers/models, `plugins/`, `ponytail`, `tui.json`, data/cache/state dirs |
| Windows Shell | Windows PowerShell 5.1 / Windows | `Microsoft.PowerShell_profile.ps1` (currently absent); optional `${STARSHIP_CONFIG_DIR}/starship.toml` | Windows Terminal settings, PS 7, system PATH, Scoop state (except an approved Starship install), other profile files |
| Repo (staging + tooling) | This project | `herdr/`, `opencode/themes/`, `starship/`, `powershell/`, `tools/`, `backups/`, `docs/` | Application directories before the integration gate |

```
┌──────────────────────────────────────────────────────────────────┐
│ Herdr window (herdr-app 0.1.21)                                  │
│  layouts/night-city.json  ── theme: "night-city" ──┐             │
│  themes/night-city.json  ◄─────────────────────────┘             │
│  layouts/night-city.svg (preview only)                           │
│  shipped mods: spaces | agents | tabs | pane | toast             │
│  keys.json / settings.json  (unchanged, verified inputs)         │
└───────────────────────────┬──────────────────────────────────────┘
                            │ controls + live state (core socket, Verified)
┌───────────────────────────▼──────────────────────────────────────┐
│ herdr-core / hc 0.1.23  (terminals + agents keep running)        │
└───────────────────────────┬──────────────────────────────────────┘
                            │ child processes, OSC 7501 agent status (Verified states)
┌───────────────────────────▼──────────────────────────────────────┐
│ Herdr terminal pane (JetBrains Mono 14, #0B0F14 background)      │
│  ├─ OpenCode 2.6.7 TUI   ← optional opencode/themes/night-city.json
│  └─ Windows PowerShell 5.1 ← profile.ps1 → [Starship + starship.toml]
└──────────────────────────────────────────────────────────────────┘
```

Layers are intentionally separate: the Herdr layout does not configure OpenCode, the OpenCode theme does not configure the shell, and the prompt does not restyle Herdr. They only share the palette and the terminal surface the user already runs.

## 2. Herdr Integration

### 2.1 Extension points used (all Verified in the installed manual)

| Need | Extension point | Artifact |
|---|---|---|
| Palette, ANSI, status colors | `themes/<name>.json` (`background`, `foreground`, `selection`, `cursor`, `ansi[16]`, `colors`) | `herdr/themes/night-city.json` |
| Window structure, fonts, metrics, pane framing | `layouts/<name>.json` root tree (`row`, `column`, `block`), `tab: "active"` + `pane` style + `header` | `herdr/layouts/night-city.json` |
| Sidebar | Shipped `spaces` and `agents` mods inside block id `sidebar` | layout JSON references only |
| Tabs | Shipped `tabs` mod in a 36 px block | layout JSON reference only |
| Pane headers | Shipped `pane` mod as `pane.header.content.mod` | layout JSON reference only |
| Layout picker art | Root `title`, `preview` pointing at `layouts/night-city.svg` | `herdr/layouts/night-city.svg` |
| Keys | Existing global/terminal sections in active `keys.json` | **No change**; `layout.toggle:sidebar` reuses block id `sidebar` |

### 2.2 Why no custom mods in v1 (Proposed)

The shipped `spaces`, `agents`, `tabs`, and `pane` mods already render all required information; mods cannot change terminal text rendering anyway; custom mods are unsandboxed trusted code with hot reload. Not writing one removes the largest failure and maintenance surface. Custom mods are reconsidered only if an acceptance criterion fails with shipped mods, and then only under a spec change with `herdr-app check`.

### 2.3 Theme scoping

Naming the theme `night-city` to match the layout name makes Herdr treat it as that layout's own theme (Verified behavior for `win98`). The layout root pins `"theme": "night-city"`, so selecting the layout yields the dark theme regardless of the system appearance. Other layouts and the global theme picker preference are untouched.

### 2.4 Verified constraints that shape the design

- Only the root look applies; per-block look is not available (0.1.21) → all visual tokens are root-level or the shared tab-block `pane` style.
- No responsive breakpoints in layout JSON → `min`/`max` + shipped rail + manual fold.
- Colors in layouts are theme names → the theme file is the single color source.
- Invalid layout/theme/keys/settings files keep the last good version and write `*.error`; `herdr-app status` is the health check.
- `ctrl-alt-shift-escape` resets shown layout and keys; it is an emergency exit, not the rollback plan.
- Windows default new-terminal shell falls back from absent PowerShell 7 (confirmed expectation: Windows PowerShell 5.1; exact fallback to be observed in M6/M7).

## 3. OpenCode Integration

### 3.1 Verified baseline

- 2.6.7; `opencode.json` and `opencode.jsonc` are both loaded by `opencode debug config`; only `.json` has `plugins` (`ponytail`), only `.jsonc` sets `"model"`. Local docs do not state merge precedence (DISCOVERY §2).
- Custom theme support is **Unverified** for 2.6.7: no `themes/` directory, no theme CLI command, no theme config key observed. `opencode/themes/` in the scaffold is an intended target, not observed support.

### 3.2 Integration gate (Proposed; M5)

1. Confirm official 2.6.7 theme documentation and/or a safe isolated check: location, filename, schema, selection mechanism.
2. If supported: author `opencode/themes/night-city.json` in that exact schema, map Design System tokens, and add a selector only if required — editing only the D-002-chosen config file, after backup.
3. If unsupported: no file, no config edit; record the limitation with evidence; FR-010 closes as not applicable.

### 3.3 Boundary rules

- Theme-only integration. Providers, models, plugins, agent settings, and data are outside the boundary.
- Never read or copy `service.json`, `auth.json`, `account.json`, logs, storage, or tool output into the repo or backups. Backups for OpenCode cover only the specific config file being edited (if any), copied directly to `backups/` without ever entering `docs/`.
- Validation after any change: `opencode debug config` (no errors; previously loaded documents still present), `opencode plugin list` (ponytail 5.3.3), `opencode reload`, then a live TUI check inside a Herdr terminal.

## 4. Starship and Windows Shell Integration

### 4.1 Verified baseline

- Windows PowerShell 5.1.26100.7019 is the only PowerShell; `pwsh` is absent.
- No `Microsoft.PowerShell_profile.ps1` exists in either profile directory.
- Starship is not installed (no `where.exe starship`, no Scoop/WinGet/Cargo binary), no `starship.toml` exists.
- Windows Terminal 1.23 is installed and is an optional host; Herdr terminals are the primary host.

### 4.2 Two approved-path candidates (Proposed; D-003)

**Branch A — Starship** (requires explicit approval to install, e.g. `scoop install starship`):
- Staged: `starship/starship.toml` and `powershell/profile.ps1`.
- Integrated: `${STARSHIP_CONFIG_DIR}\starship.toml` and `${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1`.
- Profile contract: idempotent; guarded by `Get-Command starship -ErrorAction SilentlyContinue`; sets `STARSHIP_CONFIG` to the absolute integrated path; runs Starship's PowerShell init; does nothing (no error) if Starship is missing.
- All Starship format/init assumptions are **Unverified** until installed; recorded in `docs/API_CONTRACTS.md`.

**Branch B — Pure PowerShell 5.1** (no new dependency; default if Starship is not approved):
- Staged: `powershell/profile.ps1` only.
- Integrated: `${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1`.
- Profile contract: defines only a `prompt` function plus the minimal helper it uses; local `git` calls only in detected repositories; no modules, no network, no PS 7 syntax.

Only one branch is integrated. The profile is absent today, so rollback of either branch is file removal plus restoring the backup manifest state.

## 5. Configuration Ownership

| File | Owner | NIGHT CITY policy |
|---|---|---|
| `${HERDR_CONFIG_DIR}/layouts/night-city.json`, `.svg` | User (new) | Created from repo; NIGHT CITY owns |
| `${HERDR_CONFIG_DIR}/themes/night-city.json` | User (new) | Created from repo; NIGHT CITY owns |
| `${HERDR_CONFIG_DIR}/layouts/agent-usage.json` | User (existing custom) | Read-only for this project |
| `${HERDR_CONFIG_DIR}/mods/agent-usage*` | User (existing custom) | Read-only |
| `${HERDR_CONFIG_DIR}/keys.json`, `settings.json` | User | Read-only for this project |
| `${HERDR_CONFIG_DIR}/shared.json`, `view.json`, `window.json`, `data/`, `frame/`, `icons/`, `layouts/.state/` | Herdr app / mods | Never touched |
| `${HERDR_CONFIG_DIR}/AGENTS.md`, `*.d.ts`, shipped layouts/mods/themes | Herdr app (regenerated) | Never edited |
| `${OPENCODE_CONFIG_DIR}/opencode.json(c)`, `tui.json`, `plugins/`, `package.json` | User / OpenCode | Untouched unless D-002 approves a theme selector edit |
| `${OPENCODE_CONFIG_DIR}/themes/night-city.json` | User (new, conditional) | Created from repo only if verified |
| `${STARSHIP_CONFIG_DIR}/starship.toml` | User (new, Branch A) | Created from repo |
| `${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1` | User (new) | Created from repo; never overwritten if present without a merge decision |
| Repo `herdr/`, `opencode/themes/`, `starship/`, `powershell/`, `tools/`, `docs/`, `backups/` | This project | Staging, validation, documentation |

One source of truth: the repo file is authored and validated; the active file is a byte copy. Runtime references to the repo path are forbidden (Starship config is copied to `${STARSHIP_CONFIG_DIR}\starship.toml`).

## 6. Component Dependencies

```
Herdr layout ──requires──► Herdr theme "night-city" (scoped by matching name)
     │
     ├──references──► shipped mods (spaces, agents, tabs, pane, optional toast)
     ├──requires────► block id "sidebar" for existing keybinding layout.toggle:sidebar
     └──requires────► preview asset layouts/night-city.svg (display only)

Herdr theme ──independent of──► OpenCode, Starship, PowerShell

OpenCode theme ──only if supported──► OpenCode 2.6.7 theme mechanism (+ selector config, D-002)
     └──palette parity──► Design System tokens

PowerShell profile ──(Branch A) requires──► Starship binary + starship.toml
     └──(Branch B) requires only──► Windows PowerShell 5.1 + git (present, Verified)

Validator script ──reads only──► staged files (no app dependencies)
```

- No component requires another to be installed first except Branch A (Starship before the profile's Starship init is useful). The Herdr work is fully independent of OpenCode and the shell.
- Palette parity is a documentation/validation dependency, not a runtime coupling.

## 7. Data Flow

1. **Authoring:** NIGHT CITY files are written in the repo.
2. **Static validation:** `tools/validate-night-city.ps1` parses JSON, checks hex/ANSI/schema essentials, checks palette parity across Herdr and (if present) OpenCode/prompt files, and scans staged text for secret patterns. It reads only.
3. **Backup:** integration creates `${NIGHT_CITY_BACKUP_DIR}/<timestamp>/` and records every target's pre-state (present → copy; absent → manifest line).
4. **Integration:** files are copied to the active destinations listed in SPEC; nothing is merged except a separately approved keys fragment or OpenCode selector (neither in v1 default).
5. **Runtime (Herdr):** app loads `layouts/night-city.json` → reads `theme: "night-city"` → loads `themes/night-city.json`; shipped mods read live `spaces()`, `agents()`, `panes()` and draw with theme colors. Agent status flows OpenCode/agent → OSC 7501 → herdr-core → `herdr` API → shipped mods/toasts. The layout does not own or transform that data.
6. **Runtime (OpenCode):** OpenCode reads its theme file/selector at startup/reload; no NIGHT CITY process runs.
7. **Runtime (shell):** PowerShell loads the profile on start → (Branch A) sets `STARSHIP_CONFIG` and initializes Starship → Starship renders each prompt from the TOML; (Branch B) the `prompt` function queries local Git state and renders.
8. **Validation and logging:** `herdr-app status`/`shot`, `opencode debug config`, real 5.1 session tests, and rollback checks are recorded in `docs/VALIDATION_REPORT.md` and `docs/INTEGRATION_LOG.md`.

No NIGHT CITY background process, daemon, service, or mod runs. There is no runtime state owned by NIGHT CITY.

## 8. Asset Management

| Asset | Format | Authoring rule |
|---|---|---|
| Theme | JSON, `#rrggbb` only | Single source of palette; layout-scoped by name |
| Layout | JSON | Theme color names only; no raw hex |
| Preview | Hand-authored SVG | Flat shapes, no scripts/external refs/embedded fonts; stored beside the layout JSON |
| OpenCode theme (conditional) | JSON per verified schema | Same palette hexes for equivalent roles; no invented fields |
| Starship config (Branch A) | TOML | Palette hexes inline; no env-var interpolation assumed unless documented |
| Profile | PowerShell 5.1 | Self-contained; no repo path |
| Validator | PowerShell 5.1 script | Read-only, zero external modules |

- No fonts, icons, images, sounds, or binaries are added. JetBrains Mono/Geist and program icons ship with Herdr; sounds use Herdr's bundled defaults.
- Assets are UTF-8 text. No lockfiles, manifests, or package installs are required for the repo.
- Secrets are never assets. Backups contain only the target config files being replaced, never OpenCode data/auth files.

## 9. Installation Architecture

Two gates per `AGENTS.md`:

**Prototype gate (repo only):** author files → static validation → (if any mod) `herdr-app check <mod>` → review against acceptance criteria that can be checked statically. No active writes.

**Integration gate (after explicit approval):**
1. Create `${NIGHT_CITY_BACKUP_DIR}/<YYYYMMDD-HHMMSS>/` with a `MANIFEST.txt` listing each target, whether it existed, and the backup path.
2. Copy validated files to the destinations in SPEC. Order: theme → layout JSON → preview SVG → (Branch A/B) prompt files → OpenCode theme last (only after Gate 1 passes).
3. Never overwrite an unexpected existing target silently: if a destination exists and differs from the staged file, stop and record it for a merge decision.
4. Verify immediately after: `herdr-app status` (errors empty), switch to `night-city`, `herdr-app shot`, typing test, `opencode debug config`/`plugin list` if touched, real PowerShell 5.1 prompt test.
5. If any check fails, roll back that artifact from the backup before continuing.
6. Record every action in `docs/INTEGRATION_LOG.md` (source, destination, backup, timestamp).

**Multi-machine / repeat runs:** integration is idempotent (same bytes). Re-running with unchanged files is a no-op; changed files require a new backup folder and a diff review.

**Uninstall:** restore backups and delete the NIGHT CITY files listed in the manifest. If Branch A and the user wants Starship removed too, uninstall it via the same package manager used to install it (`scoop uninstall starship`) — recorded in the rollback instructions at the time of install.

## 10. Rollback Architecture

| Trigger | Rollback scope | Procedure |
|---|---|---|
| Invalid layout/theme after integration | Herdr artifacts | Restore prior state from `${NIGHT_CITY_BACKUP_DIR}/<ts>/` (delete newly added files; restore any replaced ones). Emergency: `ctrl-alt-shift-escape`, then select `agent-usage`/`main` |
| OpenCode theme rejected or unwanted | OpenCode artifact (+ selector edit if any) | Delete integrated theme file; restore backed-up config; `opencode reload`; verify `opencode debug config` and plugins |
| Prompt breaks shell | PowerShell profile (+ Branch A config) | Remove profile (it was absent before) or restore backup; if Starship was installed and approved for removal, `scoop uninstall starship`; open a new shell to confirm |
| Herdr removes/renames shipped mod | Herdr layout | The layout shows the missing mod error; stop and update spec/milestone rather than patching shipped mods |
| Full project rollback | All | Remove the four/five integrated files per manifest, restore any backed-up originals, re-verify status; repo artifacts and docs remain as project history |

Rollback does not require rebuilding anything in the repo. All pre-existing state of every touched target is absent today (Verified for new layout/theme names, OpenCode themes dir, PowerShell profile, Starship config); the backup manifest still records each target's directory state so later runs with existing files are handled correctly.

## 11. Architecture Decisions (Proposed, awaiting approval)

| ID | Decision | Rationale | Consequence |
|---|---|---|---|
| AD-1 | New `night-city` layout + theme instead of restyling `agent-usage` | Preserves existing user work; theme scoping by name | User switches layout manually |
| AD-2 | Shipped mods only; no custom mods in v1 | Minimal code, no unsandboxed code, all required data already rendered | Visual customization bounded by shipped mods and theme tokens |
| AD-3 | Keep system title bar, no blur/glow/shadow | Reliability, readability, no window-control mod | Less "frameless" look; accepted |
| AD-4 | Theme fixed dark, scoped to layout | Matches design direction; zero effect on other layouts | No light mode |
| AD-5 | No `keys.json` change | Zero regression risk on user keys | Only existing shortcuts available |
| AD-6 | OpenCode theming gated; no-op outcome allowed | Avoids invented schema / dead files | OpenCode may remain unthemed |
| AD-7 | Starship optional; pure-PS fallback specified | No dependency without approval | Two prompt branches to validate (only one integrated) |
| AD-8 | Root-level `ARCHITECTURE.md`/`IMPLEMENTATION_PLAN.md` remain canonical | Matches existing files | No `docs/` duplicates unless user prefers otherwise (D-001) |
