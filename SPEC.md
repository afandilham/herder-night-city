# NIGHT CITY — Technical Specification

Status: Phase 2 specification, awaiting approval. No active configuration is modified by this document.
Normative language: **MUST** / **MUST NOT** define conformance for implementation; **SHOULD** marks a default that can be changed with a recorded decision. Requirement IDs are stable and are referenced by `docs/ACCEPTANCE_CRITERIA.md`, `docs/TEST_PLAN.md`, and `IMPLEMENTATION_PLAN.md`.
Fact labels: **Verified**, **Proposed**, **Unverified** as defined in the PRD.

Staged artifact paths (repo-relative, Proposed):

| Artifact | Repo path | Active destination (only after approval) |
|---|---|---|
| Herdr theme | `herdr/themes/night-city.json` | `%USERPROFILE%\.config\herdr-app\themes\night-city.json` |
| Herdr layout | `herdr/layouts/night-city.json` | `%USERPROFILE%\.config\herdr-app\layouts\night-city.json` |
| Layout preview | `herdr/layouts/night-city.svg` | `%USERPROFILE%\.config\herdr-app\layouts\night-city.svg` |
| OpenCode theme (conditional) | `opencode/themes/night-city.json` | `%USERPROFILE%\.config\opencode\themes\night-city.json` (only if supported) |
| Starship config (Branch A) | `starship/starship.toml` | `%USERPROFILE%\.config\starship.toml` |
| PowerShell profile | `powershell/profile.ps1` | `%USERPROFILE%\Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1` |
| Validator | `tools/validate-night-city.ps1` | repo only (never integrated) |

Nothing is written to `keys.json`, `settings.json`, `programs.json`, `opencode.json(c)`, `tui.json`, `plugins/`, `service.json`, or `AGENTS.md` by this specification. If M5 verifies that OpenCode requires a key in a config file, that is a separate approved change under D-002.

---

## 1. Herdr Theme — FR-001

**Identifier:** `herdr/themes/night-city.json`. **Milestone:** M1.

Normative content:

```json
{
  "background": "#0B0F14",
  "foreground": "#E6EDF3",
  "selection": "#23405A",
  "cursor": "#FCE300",
  "ansi": [
    "#0B0F14", "#FF3B5C", "#2EE6A6", "#FCE300", "#3D8BFF", "#FF3DCB", "#00E5FF", "#C9D6E0",
    "#6F8494", "#FF6B84", "#5CF2BF", "#FFF066", "#6FAEFF", "#FF7ADB", "#5CF0FF", "#F2F7FB"
  ],
  "colors": {
    "background": "#0B0F14",
    "canvas": "#07090C",
    "chrome": "#0E141B",
    "foreground": "#E6EDF3",
    "selection": "#23405A",
    "surface": "#121A22",
    "popover": "#111922",
    "raised": "#18232E",
    "hover": "#1C2A36",
    "selected": "#22384A",
    "border": "#263542",
    "input": "#3A4E5E",
    "muted": "#9FB0BF",
    "dim": "#7C8E9D",
    "accent": "#FCE300",
    "accent_foreground": "#0B0F14",
    "solid": "#FCE300",
    "solid_foreground": "#0B0F14",
    "working": "#00E5FF",
    "blocked": "#FF2E63",
    "done": "#2EE6A6",
    "idle": "#8A9BA8",
    "unknown": "#7C8E9D"
  }
}
```

- Top-level keys `background`, `foreground`, `selection`, `cursor`, `ansi` and `colors` overrides are **Verified** theme fields in Herdr 0.1.21 (DISCOVERY §1; installed manual "The look").
- `ansi` MUST contain exactly 16 `#rrggbb` values in the order black, red, green, yellow, blue, magenta, cyan, white, then bright variants (Design System §1.2).
- The theme name `night-city` MUST match the layout name so Herdr scopes it to that layout only (Verified behavior for `themes/win98.json`). Other layouts and the global theme setting MUST remain unaffected.
- Dark only. No light variant and no `{light, dark}` mapping is authored.
- No `#rrggbbaa` alpha values are used in the theme file (theme colors are `#rrggbb` per Verified schema).
- Files in `herdr/themes/` are user-owned; no shipped theme is edited.

## 2. Layout Behavior — FR-002

**Identifier:** `herdr/layouts/night-city.json`. **Milestone:** M1.

Normative reference tree (validated in M1 against the installed manual and `herdr-app status`):

```json
{
  "id": "root",
  "type": "row",
  "title": "NIGHT CITY",
  "theme": "night-city",
  "preview": "layouts/night-city.svg",
  "background": "canvas",
  "font": "JetBrains Mono",
  "font_size": 14,
  "font_weight": 500,
  "font_weight_bold": 700,
  "ui_font": "Geist",
  "terminal_padding": [8, 10],
  "terminal_line_height": 1.0,
  "terminal_cell_width": 1.0,
  "divider": { "width": 1, "color": "border" },
  "children": [
    {
      "id": "sidebar",
      "type": "column",
      "size": { "px": 264 },
      "min": 44,
      "max": 420,
      "background": "chrome",
      "divider": { "width": 1, "color": "border" },
      "children": [
        { "id": "spaces", "type": "block", "size": { "weight": 1 }, "content": { "mod": "spaces" } },
        { "id": "agents", "type": "block", "size": { "weight": 2 }, "content": { "mod": "agents" } }
      ]
    },
    {
      "id": "work",
      "type": "column",
      "children": [
        {
          "id": "tabs",
          "type": "block",
          "size": { "px": 36 },
          "background": "chrome",
          "content": { "mod": "tabs" }
        },
        {
          "id": "terminal",
          "type": "block",
          "content": {
            "tab": "active",
            "pane": {
              "gap": 6,
              "radius": 6,
              "background": "background",
              "border": { "width": 1, "color": "border" },
              "focus": { "width": 1, "color": "accent" },
              "header": {
                "content": { "mod": "pane" },
                "height": 28,
                "position": "top",
                "reveal": "always"
              }
            }
          }
        }
      ]
    }
  ]
}
```

Normative behavior:

- The layout MUST be a new personal file named `night-city`; it MUST NOT edit or clone over `agent-usage`, `main`, `terminals`, or `win98`.
- Root fields used are **Verified** in the installed manual: `id`, `type`, `size`, `min`, `max`, `background`, `divider`, `gap`, `radius`, `border`, `focus`, `header` (`content`, `height`, `position`, `reveal`), `title`, `theme`, `preview`, `font`, `font_size`, `font_weight`, `font_weight_bold`, `ui_font`, `terminal_padding`, `terminal_line_height`, `terminal_cell_width`.
- `theme` MUST be the fixed string `"night-city"` so the layout stays dark regardless of the system appearance setting.
- Colors in the layout MUST be theme color names, not raw hex.
- The system title bar MUST stay enabled (`titlebar` omitted). `window_blur`, `shadow`, `corners`, `floating`, `options`, `link_handlers`, `terminal_menu`, and `toast` overrides are not authored in v1.
- Fonts: `JetBrains Mono` and `Geist` are bundled with Herdr (Verified); if a font is missing at runtime Herdr falls back to JetBrains Mono (Verified). No font files are added.
- Layout activation is manual (`layout.switch`, layout picker, or `herdr-app do layout.switch --name night-city`). Integration MUST NOT change the active layout or `shared.json`.
- Editing the staged file later applies only on re-integration; the active copy is the runtime source.

## 3. Sidebar and Navigation — FR-003

**Milestone:** M2. Uses shipped user-owned-exempt mods `spaces` and `agents` (Verified as shipped and reusable in personal layouts, AGENTS.md line ~219).

- The sidebar MUST be a column with block id **`sidebar`** (required by the existing `layout.toggle:sidebar` binding), child blocks id `spaces` and `agents`, default width 264 px, `min` 44, `max` 420, background `chrome`. The resizable sidebar/work boundary divider MUST be a 1 px `border` on the parent `root` row (Herdr 0.1.21 row-divider semantics, corrected in M2 review); the sidebar column's own divider (`spaces`/`agents` separator) is also 1 px `border`.
- Spaces and Agents MUST both be visible by default with weight 1 : 2; the sidebar MUST stay user-resizable (default `resizable: true`).
- The sidebar MUST remain collision-free with the shipped rail behavior: when narrower than 160 px the shipped mods draw the compact rail; folding resizes to 44 px (Verified Herdr behavior).
- The sidebar MUST show all spaces and agents that the shipped mods normally show (including sub-agents/helpers per the user's existing Helpers setting) — NIGHT CITY adds no filtering, hiding, or reordering logic.
- No new navigation mod or command is introduced. Space/tab/agent actions MUST continue to use Herdr's built-in commands and the existing `keys.json` (including `layout:agent-usage`'s `ctrl-shift-u` binding, which remains valid elsewhere).
- Layout options (`options` / `layoutOptions()`) are not declared in v1.

## 4. Terminal Tab and Pane Behavior — FR-004

**Milestone:** M3.

- Tab strip: block id `tabs`, height 36 px, background `chrome`, content `{ "mod": "tabs" }`. It MUST show the active space's tabs, new-tab affordance, and follow agent tabs as the shipped mod does (Verified `tabs` mod behavior).
- Terminal area: block id `terminal`, content `{ "tab": "active", "pane": {...} }` so the active tab's terminals are shown with the tab's own split arrangement.
- Pane frame (shared by all panes of the tab): gap 6 px, radius 6 px, fill `background`, border 1 px `border`, focused border 1 px `accent`, header mod `pane`, height 28 px, position top, reveal always.
- Pane headers MUST show the shipped `pane` mod content (title/folder/branch/agent status/buttons) in NIGHT CITY colors; header content MUST NOT be replaced by a custom mod in v1.
- `lone` is left at its default (frame appears when a tab is split); zoom, splits, pane drag, and full-screen programs MUST behave as stock Herdr. No `veil` is used.
- Terminal text drawing, scrolling, selection, search, and link handling are Herdr/terminal-owned and MUST NOT be altered. No `terminal_opacity` below 1.
- Full-screen programs (e.g. OpenCode, editors) MUST render legibly inside the themed pane; if the program's own background conflicts with the theme, the terminal padding rule documented by Herdr applies and is not worked around with layout hacks.
- The layout MUST NOT break when there are zero tabs/spaces (empty workspace): Herdr draws its normal empty state; no layout error.

## 5. Agent Status Behavior — FR-005

**Milestone:** M4.

- Status vocabulary is Herdr's verified OSC 7501 set: `working`, `blocked`, `idle`, `done` (done becomes idle once viewed), plus `unknown` as a theme fallback. Urgency order is Herdr-owned: blocked > done > working > idle.
- Status colors MUST be as defined in FR-001: working `#00E5FF`, blocked `#FF2E63`, done `#2EE6A6`, idle `#8A9BA8`, unknown `#7C8E9D`.
- Status MUST be visible in (a) the sidebar `agents` block and (b) pane headers via the shipped mods; NIGHT CITY MUST NOT add duplicate status widgets, timers, or polling.
- Color MUST NOT be the only indicator: the shipped mods' status labels/icons remain; NIGHT CITY MUST NOT hide them via the theme (all status text stays ≥ 4.5:1 on `surface`/`chrome`).
- NIGHT CITY MUST NOT emit or fake OSC 7501 statuses, and MUST NOT alter agent navigation order.
- **Unverified dependency:** whether OpenCode 2.6.7 reports OSC 7501 statuses when run inside a Herdr terminal. M4 MUST test with a real agent and record the result; if OpenCode reports nothing, status theming still applies to any reporting agent and the limitation is documented (no workaround mod in v1).

## 6. Prompt Appearance — FR-006

**Milestone:** M6. Two mutually exclusive branches; the branch is chosen by D-003.

Common requirements (both branches):
- The prompt MUST render in **Windows PowerShell 5.1** and MUST NOT require PowerShell 7.
- The active entry point is `%USERPROFILE%\Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1` (currently absent — Verified). The profile is sourced from the repo at prototype time and copied at integration.
- The prompt MUST be two lines: line 1 = directory + Git context; line 2 = `❯` (`U+276F`, yellow) followed by the command line. It MUST show a visible non-zero exit indicator on failure and MUST NOT print errors outside a Git repository or in a non-Git directory.
- Color cues: directory in cyan `#00E5FF`, Git branch/state in magenta `#FF2E63` when dirty or in yellow `#FCE300` when clean, prompt glyph in yellow `#FCE300`, error marker in magenta `#FF2E63`. No color may be the only carrier of information (branch text/status symbols are always present).
- The prompt MUST NOT slow down interactive input noticeably (no network calls, no background jobs, no per-prompt package-manager installs).
- The profile MUST be idempotent and MUST NOT assume the repo remains at its current path at runtime.

**Branch A — Starship (only if D-003 approves installing Starship):**
- `starship/starship.toml` (TOML) defines palette colors and `format` / `[git_branch]` / `[directory]` / `[character]` modules using Starship's documented configuration (**Unverified locally**; Starship is absent).
- Active config is copied to `%USERPROFILE%\.config\starship.toml`; the profile guards with `Get-Command starship -ErrorAction SilentlyContinue` and, only if found, sets `$env:STARSHIP_CONFIG` to that file and initializes Starship for PowerShell.
- If Starship is removed later, the guarded profile MUST leave an error-free plain PowerShell prompt.

**Branch B — Pure PowerShell 5.1 (default if Starship is not approved):**
- `powershell/profile.ps1` defines a `prompt` function only, using ANSI/VT color output compatible with Windows PowerShell 5.1 inside Herdr and Windows Terminal.
- Git context is read from `git -C <cwd>` only when `.git` is detected in the current or an ancestor folder; no Git calls in non-repo directories.
- No Starship files are integrated; `starship/starship.toml` is not created.

## 7. Notification Behavior — FR-007

**Milestone:** M4.

- Notification mechanism stays Herdr-owned: the shipped `toast` mod renders app and `notify()` notifications, and `settings.json` `sounds.enabled: true` (Verified current) remains unchanged.
- The theme's `blocked` and `done` colors MUST apply to agent attention state in the toast/agent UI where Herdr uses them; toast surfaces use `popover`/`border`/`foreground` with ≥ 4.5:1 contrast for body text.
- Attention behavior MUST NOT be suppressed: when an agent blocks or finishes while unfocused, Herdr's existing toast + sound behavior applies unchanged. Agents that are focused when they finish do not toast (Herdr rule).
- NIGHT CITY MUST NOT add custom notification mods, sound files, OS-native toasts, or notification keybindings.
- Clicking a toast still navigates to the agent (Herdr-owned).

## 8. Keyboard Interaction — FR-008

**Milestone:** M2 (sidebar toggle), M7 (full verification). No new keybindings are added in v1; `keys.json` MUST NOT be modified.

Bindings that MUST keep working inside `night-city` (all **Verified** in active `keys.json` / Herdr manual):

| Key | Action | Requirement link |
|---|---|---|
| `ctrl-shift-b` | `layout.toggle:sidebar` (requires block id `sidebar`) | FR-003 |
| `alt-1` … `alt-9` | `space.select:N` | Sidebar navigation |
| `ctrl-shift-pageup` / `ctrl-shift-pagedown` | `space.prev` / `space.next` | Sidebar navigation |
| `ctrl-1` … `ctrl-9`, `ctrl-tab`, `ctrl-shift-tab`, `alt-[`, `alt-]` | tab selection / next / prev | FR-004 |
| `ctrl-shift-t`, `ctrl-shift-w`, `f2` | `tab.new`, `tab.close`, `tab.rename` | FR-004 |
| `alt-up` / `alt-down` | `agent.prev` / `agent.next` | FR-005 |
| `alt-h/j/k/l` | `pane.go` | FR-004 |
| `ctrl-shift-o`, `ctrl-shift-e`, `ctrl-shift-x`, `ctrl-shift-z` | split right, split down, close pane, zoom pane | FR-004 |
| `ctrl-shift-l` | `layout.switch` | Layout switching |
| `ctrl-+`, `ctrl--`, `ctrl-0` | zoom in / out / reset | FR-009 |
| `ctrl-shift-f`, `ctrl-shift-c`, `ctrl-shift-v` | terminal search, copy, paste | Terminal behavior |

- NIGHT CITY MUST NOT bind plain `ctrl+<letter>` combinations, `ctrl+alt+<key>` (AltGr on Windows), or override `terminal`-section bindings.
- No layout-specific `layout:night-city` section is required. If one becomes necessary, it MUST be a separate approved change staged as `herdr/keys/night-city.keys.json` and merged (never replacing `keys.json`) with a backup.
- `ctrl-alt-shift-escape` remains the always-available reset and MUST be documented in rollback instructions (Verified).

## 9. Responsive Behavior — FR-009

**Milestones:** M2 (rail/fold), M8 (matrix). Herdr 0.1.21 has no conditional breakpoints in layouts (Verified; AGENTS.md documents only fixed/weighted sizes, `min`/`max`, and rail behavior).

- Default state at ≥ 1280 px window width: sidebar 264 px, workspace remaining width, tab strip and terminal area full workspace width.
- Sidebar MUST be resizable between 44 and 420 px; below 160 px the shipped rail MUST remain usable; `ctrl-shift-b` MUST fold/hide it; folding MUST give the workspace the freed width.
- At a 1024×700 window (if the OS/Herdr permits that size; otherwise the smallest achievable size is recorded): with the sidebar at default or folded, the active terminal pane MUST be visible, its header controls MUST be clickable, and typing MUST work. Horizontal truncation of long tab/sidebar labels is acceptable; overlap or inaccessible controls is not.
- At 1920×1080 and 2560×1440: no stretched or empty gutters; terminal area fills the workspace; sidebar stays 264 px unless the user resizes it.
- App zoom 0.5–3.0 MUST scale the layout normally (Herdr-owned); at zoom 1 the reference proportions in Design System §7 hold.
- No custom auto-hide or breakpoint logic is built.

## 10. OpenCode Theme — FR-010 (conditional)

**Milestone:** M5 (starts with a verification gate).

- Gate 1: Determine from OpenCode 2.6.7 official documentation and/or a safe isolated check whether custom themes are supported, and if so the exact file location, filename convention, schema, and how a theme is selected. No `opencode/` artifact may be authored against a guessed schema.
- Gate 2 (only if supported): `opencode/themes/night-city.json` MUST use the verified schema and the NIGHT CITY tokens from FR-001/Design System (same hex semantics: background `#0B0F14`, foreground `#E6EDF3`, yellow accent `#FCE300`, cyan `#00E5FF`, magenta `#FF2E63` and the rest of the palette mapped to the schema's verified fields). Surfaces not expressible in the verified schema are omitted, not invented.
- If the verified mechanism requires selecting the theme in a config file, that edits only the file chosen under D-002, is backed up, and is approved separately. Existing `$schema`, providers/models, `plugins` (`ponytail`), and `tui.json` `plugin: []` MUST be preserved.
- If custom themes are NOT supported: FR-010 closes as **Not applicable — documented limitation** in `docs/API_CONTRACTS.md` and the validation report; no file is placed under `opencode/themes/`; the existing OpenCode TUI look remains unchanged. This is an accepted outcome, not a failure, provided the gate evidence is recorded.
- Never copy `service.json`, `auth.json`, `account.json`, logs, or storage into the repo or docs.
- OpenCode validation unaffected by theming: `opencode --version` still reports 2.6.7, `opencode debug config` loads without errors, `opencode plugin list` still lists `ponytail` 5.3.3.

## 11. Layout Identity and Preview — FR-011

**Milestones:** M1 (asset), M8 (visual check).

- Root `"title"` MUST be `"NIGHT CITY"` (shown in Settings).
- `herdr/layouts/night-city.svg` MUST exist, be valid standalone SVG (no scripts, no external references, no embedded fonts), and depict the actual structure: left sidebar (spaces + agents), top tab strip, framed terminal area with an accent focus border, dark surfaces, and yellow/cyan/magenta accent marks.
- Root `"preview"` MUST be `"layouts/night-city.svg"` (path relative to the Herdr app home, as verified in the manual).
- The preview MUST appear for the layout in Settings and MUST resemble the captured live window (`herdr-app shot`) closely enough to identify the layout (screenshot comparison in M8).

## 12. Configuration Requirements — NFR-002 (normative detail)

- **NFR-002 (Configuration isolation):**
  - All NIGHT CITY artifacts are authored under the repo paths in the table above. Until the integration gate, no file under `%USERPROFILE%\.config\herdr-app`, `%USERPROFILE%\.config\opencode`, `%USERPROFILE%\Documents\WindowsPowerShell`, `%USERPROFILE%\.config\starship.toml`, or `%LOCALAPPDATA%` is created, modified, or deleted.
  - Herdr-owned files (AGENTS.md, `.d.ts`, `frame/`, `icons/`, shipped layouts/mods/themes, `layouts/.state/`) MUST NOT be edited.
  - `layouts/agent-usage.json`, `mods/agent-usage*`, `keys.json`, `settings.json`, `shared.json`, `view.json`, OpenCode's `opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `plugins/` MUST remain byte-identical through the NIGHT CITY integration (except any explicitly approved OpenCode config edit under D-002, which must be limited to the theme key).
  - Exactly one source of truth per artifact: repo file → active copy. Integrated configs MUST NOT point back into the repo at runtime (Branch A copies `starship.toml` to `%USERPROFILE%\.config\starship.toml`; the profile contains no repo path).
  - Each staged JSON file MUST parse with PowerShell 5.1 `ConvertFrom-Json`, contain no secrets/credentials/tokens, and pass `tools/validate-night-city.ps1`.

- **NFR-003 (Reversibility):**
  - Before the first active write, a timestamped backup folder `backups/<YYYYMMDD-HHMMSS>/` MUST contain every existing target file (or a manifest line marking it absent). Because all four active targets are currently absent (Verified: no `night-city` layout/theme, no OpenCode themes dir, no PowerShell profile), the manifest MUST still record the pre-state listing for each target directory.
  - Rollback removes only the NIGHT CITY files listed in the manifest. Any file that existed before integration is restored from the backup. If a config file was edited under D-002, it is restored from backup.
  - Herdr escape hatch `ctrl-alt-shift-escape` is documented as an emergency reset; it is not the primary rollback (it also sets aside `keys.json` and switches to `main`).

- **NFR-007 (Security and secrets):**
  - No file under `backups/`, `docs/`, or staged artifact folders may contain the contents of `service.json`, `auth.json`, or `account.json`; backups cover only target files (none of which are secrets).
  - No new network endpoints, `fetch` calls, `exec` calls in mods, or third-party code are introduced.
  - No custom Herdr mod is written in v1, so no new unsandboxed trusted code is added. `tools/validate-night-city.ps1` MUST perform file reads only and MUST NOT invoke `exec`, `hc`, or network calls.
  - Dependencies: only Starship, and only if D-003 approves installing it. No other installs.

## 13. Error Handling — NFR-006 (normative detail)

| Failure | Required behavior |
|---|---|
| Invalid `night-city.json` layout | Herdr keeps the last good layout and writes `layout.error`; M1–M8 checks require `herdr-app status` `errors: []` after every integration edit |
| Invalid `night-city.json` theme | Herdr keeps the last good build and writes an error; `herdr-app status` must show no errors; validator must reject malformed hex/ANSI before integration |
| Missing shipped mod (e.g. `pane`) | Herdr reports the missing mod and hides/falls back for that optional block; record and stop integration rather than writing a replacement mod without approval |
| Theme/font missing | Herdr falls back to bundled JetBrains Mono/Geist (Verified); no custom font dependency exists |
| OpenCode theme unsupported or rejected | No dead files; Gate 1 closes FR-010 as documented limitation; if a file was integrated and `opencode debug config`/TUI shows an error, roll it back from backup and re-run `opencode reload` |
| Starship missing after Branch A | Profile's `Get-Command starship` guard skips Starship init; prompt falls back to default PowerShell prompt without throwing |
| `starship.toml` syntax error | `starship` prints a config warning; fix or roll back config and restart the shell; validator parses TOML only if a parser exists locally (not assumed) — otherwise live `starship` invocation is the check |
| PowerShell profile error | Profile is parsed with the 5.1 parser before integration and tested in a real 5.1 session; on failure restore the prior profile (absent → remove) from backup |
| Profile file already exists on a later run | Integration MUST NOT overwrite; it appends nothing and stops for manual merge, or (if approved) merges only the guarded Starship/prompt block after backing up the file |
| Partial integration | Every active write is listed in the integration manifest; rollback uses the manifest; re-running integration is idempotent (same content) |
| Validator script error | Non-zero exit code, message naming the file and check; never modifies any file |

- **NFR-001 (Responsiveness):** no custom mods, timers, polling, animations, background jobs, or network calls are added. The only runtime additions are declarative config and the PowerShell prompt function, whose Git check is local and limited to repositories. The prompt MUST NOT make more than one `git` invocation per prompt render for branch and one for status (or a single combined call).
- **NFR-004 (Readability):** contrast pairs in Design System §1.4 are normative; `settings.json` `minimum_contrast` stays at its verified value `1` so palette colors are not auto-adjusted; text pairs below 4.5:1 are a failure.
- **NFR-005 (Compatibility):** all PowerShell code runs on 5.1 (no `??`, `?.`, ternary, `ForEach-Object -Parallel`, `pwsh` shebang, or PS 7-only parameters). JSON files use UTF-8 without BOM where Herdr expects plain JSON (verify at integration) and LF or CRLF consistently.
- **NFR-008 (Minimal footprint):** file set is limited to: 2 Herdr JSON files, 1 SVG, optional 1 OpenCode JSON, 1 Starship TOML (Branch A), 1 PowerShell profile source, 1 validator script, docs, and backups. No new mods, fonts, images, or packages.
- **NFR-009 (Visual consistency):** the hex values in FR-001 are the single source; OpenCode theme tokens and prompt colors MUST use the same hex values for equivalent roles; Design System §9 rules apply.

## 14. Requirement Conflict Register

| ID | Conflict | Resolution in this spec |
|---|---|---|
| C-1 | Task names `docs/ARCHITECTURE.md` and `docs/IMPLEMENTATION_PLAN.md`; existing drafts and DISCOVERY reference sit at repo root | Root files are updated as canonical (D-001); no duplicate copies under `docs/` |
| C-2 | "Do not overwrite existing files" vs producing documents into existing zero-byte placeholders and updating existing drafts | Only zero-byte placeholders were filled and the two Phase 1 drafts updated in place; no other file touched; recorded in the handoff |
| C-3 | "Full experience across Windows Shell" vs Starship absent and no installs allowed | FR-006 has two branches; Branch B needs no dependency; installing Starship requires D-003 approval |
| C-4 | Custom OpenCode theme required vs theming unverified in 2.6.7 | FR-010 is gated; documented-limitation outcome is acceptable and requires no config edits |
| C-5 | Dark industrial direction vs system light appearance | Layout pins the fixed dark theme `night-city`; light mode explicitly out of scope |
| C-6 | Per-pane or per-block visual styling vs Herdr 0.1.21 honoring only root look and shared pane style | Design uses only root look + tab-block `pane` style; no per-pane styling |
| C-7 | "Responsive" vs no documented Herdr breakpoints | Responsive = min/max, shipped rail, manual fold, zoom; verified across a window-size matrix |
| C-8 | Existing user layout `agent-usage` is active and customized vs NIGHT CITY layout | New `night-city` files only; `agent-usage` untouched and remains selectable; no auto-switch |
| C-9 | Custom cyberpunk titlebar vs no custom mods/minimal footprint | System title bar kept in v1 (`titlebar` omitted); visual identity carried by colors/surfaces |
| C-10 | OpenCode config ambiguity (`opencode.json` vs `opencode.jsonc`) vs needing a theme selector | D-002 must be resolved before any OpenCode config edit; no edit in v1 default |

## 15. Requirement-to-Artifact Matrix

| Requirement | Primary artifact(s) |
|---|---|
| FR-001 | `herdr/themes/night-city.json` |
| FR-002 | `herdr/layouts/night-city.json` |
| FR-003 | `herdr/layouts/night-city.json` (ids `sidebar`, `spaces`, `agents`) |
| FR-004 | `herdr/layouts/night-city.json` (ids `tabs`, `terminal`, `pane`) |
| FR-005 | `herdr/themes/night-city.json` (`working`/`blocked`/`done`/`idle`/`unknown`) |
| FR-006 | `powershell/profile.ps1`; `starship/starship.toml` (Branch A only) |
| FR-007 | `herdr/themes/night-city.json` (`popover`, `border`, `foreground`, `blocked`, `done`); no file change to settings |
| FR-008 | unchanged `keys.json`; block ids in `herdr/layouts/night-city.json` |
| FR-009 | `herdr/layouts/night-city.json` (`min`, `max`, weights) |
| FR-010 | `opencode/themes/night-city.json` (conditional) |
| FR-011 | `herdr/layouts/night-city.svg` + root `title`/`preview` |
| NFR-001…009 | All artifacts; `tools/validate-night-city.ps1`; manifests and logs |
