# NIGHT CITY — API and Configuration Contracts

Status: Phase 2. This document lists **only** formats and interfaces that are verified on this machine, plus explicitly labeled **Unverified** items that block or condition a requirement. No method, property, or command name below is invented; anything not evidenced is marked Unverified and excluded from implementation until confirmed.

Evidence sources:
- `docs/DISCOVERY.md` (Phase 1, read-only audit — technical source of truth).
- Installed Herdr 0.1.21 manual: `${HERDR_CONFIG_DIR}\AGENTS.md` ("Verified").
- Installed Herdr type surface: `${HERDR_CONFIG_DIR}\herdr.d.ts` ("Verified").
- Active `keys.json` / `settings.json` (read-only inspection, "Verified").
- OpenCode 2.6.7 CLI/help and filesystem state from DISCOVERY ("Verified"); OpenCode docs for theming were **not** verified locally.

Legend: **Verified** = observed and documented here; **Unverified** = must be confirmed before implementation relies on it.

---

## 1. Herdr — Theme File

| Field | Value |
|---|---|
| Configuration name | `themes/<name>.json` (Herdr app theme) |
| Application version | Herdr app 0.1.21 |
| Source documentation | Installed `AGENTS.md`, "The look: on the layout, cascading" / "The files" |
| Staged/active path | `herdr/themes/night-city.json` → `${HERDR_CONFIG_DIR}\themes\night-city.json` |

**Input format (JSON, Verified):**

```json
{
  "background": "#rrggbb",
  "foreground": "#rrggbb",
  "selection": "#rrggbb",
  "cursor": "#rrggbb",
  "ansi": ["#rrggbb", "… 16 entries total"],
  "colors": { "<theme color name>": "#rrggbb" }
}
```

- Required per manual: `background`, `foreground`, `selection`, `ansi` (16 colors). `cursor` and `colors` are optional. All colors are `#rrggbb` (no alpha).
- `colors` overrides panel colors by theme color name. Names documented via `theme()` in the manual: `background`, `canvas`, `chrome`, `surface`, `popover`, `raised`, `hover`, `selected`, `border`, `input`, `foreground`, `muted`, `dim`, `accent`, `accent_foreground`, `solid`, `solid_foreground`, `selection`, `working`, `blocked`, `done`, `idle`, `unknown`, `ansi0`…`ansi15`. `cursor` is a separate top-level theme field, not a `colors` override.
- A theme whose name equals a layout name is scoped to that layout only.
- Output/effect: colors applied live; invalid file keeps last good version and writes an error file.
- Resolved theme precedence (manual): layout root `theme` > `settings.json` `theme` > `graphite`/`paper`; the theme picker overrides both.

**Limitations (Verified):**
- `#rrggbb` only in theme files; use layout node colors if alpha is needed (not used by NIGHT CITY).
- Light/dark: `theme` in a layout may be `{light, dark}`; NIGHT CITY intentionally uses a single fixed name.
- `colors` overrides apply to both appearances; NIGHT CITY uses a dark-only theme.

**Unverified:** none for the schema of the fields above. Exact hex choices are design decisions, not API claims.

**Validation method:** PowerShell 5.1 `ConvertFrom-Json`; validator checks exactly 16 ANSI entries and `^#[0-9a-fA-F]{6}$` on all theme colors; after integration `herdr-app status` shows `errors: []`; `herdr-app shot` confirms colors in the live app.

---

## 2. Herdr — Layout File

| Field | Value |
|---|---|
| Configuration name | `layouts/<name>.json` (Herdr app window layout) |
| Application version | Herdr app 0.1.21 |
| Source documentation | Installed `AGENTS.md`, "Layouts: `layouts/<name>.json`", "Pane frames", "The look" |
| Staged/active path | `herdr/layouts/night-city.json` → `${HERDR_CONFIG_DIR}\layouts\night-city.json` |

**Input format (JSON, Verified subset used by NIGHT CITY):**

```json
{
  "id": "root", "type": "row",
  "title": "NIGHT CITY", "theme": "night-city", "preview": "layouts/night-city.svg",
  "background": "canvas", "font": "JetBrains Mono", "font_size": 14,
  "font_weight": 500, "font_weight_bold": 700, "ui_font": "Geist",
  "terminal_padding": [8, 10], "terminal_line_height": 1.0, "terminal_cell_width": 1.0,
  "children": [
    { "id": "sidebar", "type": "column", "size": { "px": 264 }, "min": 44, "max": 420,
      "background": "chrome", "divider": { "width": 1, "color": "border" },
      "children": [
        { "id": "spaces", "type": "block", "size": { "weight": 1 }, "content": { "mod": "spaces" } },
        { "id": "agents", "type": "block", "size": { "weight": 2 }, "content": { "mod": "agents" } } ] },
    { "id": "work", "type": "column", "children": [
        { "id": "tabs", "type": "block", "size": { "px": 36 }, "background": "chrome", "content": { "mod": "tabs" } },
        { "id": "terminal", "type": "block", "content": {
            "tab": "active",
            "pane": { "gap": 6, "radius": 6, "background": "background",
                      "border": { "width": 1, "color": "border" },
                      "focus": { "width": 1, "color": "accent" },
                      "header": { "content": { "mod": "pane" }, "height": 28,
                                  "position": "top", "reveal": "always" } } } } ] } ] }
}
```

**Verified node and field reference (from the manual):**
- Node types: `block`, `row`, `column`, `stack`.
- `block.content`: `{ "mod": "<folder>", "props": {...} }`, `{ "terminal": "t7" }`, `{ "tab": "active" }`, `{ "agent": "focused" }`.
- Common node fields: `id`, `size` (`{px}` or `{weight}`), `min`, `max`, `hidden`, `background` (color name, gradient, or image), `border` (`{width, color}`), `radius`, `shadow` (`sm|md|lg`), `focus` (`{border: {...}}`), `padding`, `floating`, `window_drag`.
- Row/column: `gap`, `divider` (`{width, color, hover?, active?}`), `resizable`, `movable`.
- Root-only: `title`, `theme`, `preview`, `titlebar`, `window_blur`, `terminal_menu`, `link_handlers`, `toast`, `options`.
- Tab block with `content.tab: "active"`: `content.pane` accepts `gap`, `radius`, `background`, `border`, `focus`, `corners`, `header` (`content`, `height`, `position: top|bottom`, `reveal: hover|always`), `lone`, `focus_lone`.
- Look fields (root-applied in 0.1.21): `theme`, `colors`, `font`, `font_size`, `font_weight`, `font_weight_bold`, `ui_font`, `terminal_padding`, `terminal_opacity`, `terminal_line_height` (0.8–2), `terminal_cell_width` (0.8–2), `terminal_scroll_speed` (0.1–5).
- Theme named mods referenced: `spaces`, `agents`, `tabs`, `pane`, `toast` are shipped and explicitly allowed in personal layouts (manual: "Personal layouts can also use the shipped `spaces`, `agents`, `tabs`, `pane`, `workspace-chrome`, and `workspace-status` mods").

**Limitations (Verified):**
- Only the root's look applies in 0.1.21; per-block look not yet available.
- No documented conditional/breakpoint fields; sizing is `px`/`weight` with `min`/`max`.
- No `setTimeout`/`setInterval`, no HTML/CSS/DOM in mods; no drawing outside a mod's block except overlays.
- Shipped mods/layouts are read-only and restored on start; personal files are named `night-city`.
- Invalid layout keeps the last good version and writes `layout.error`.
- `preview` path is relative to the Herdr app home (`layouts/night-city.svg`).

**Unverified:** whether the exact header `reveal: "always"` + `pane` mod combination matches the reference visually; confirmed in M1–M3 by `herdr-app status` and `herdr-app shot`. `veil` placement (tab block vs pane) was not confirmed, so it is not used.

**Validation method:** validator schema subset (JSON parse, id uniqueness, required fields, referenced mods in the allowed shipped list, color names valid); after integration `herdr-app status`, `herdr-app do layout.switch --name night-city`, `herdr-app shot`.

---

## 3. Herdr — `keys.json`

| Field | Value |
|---|---|
| Configuration name | `keys.json` |
| Application version | Herdr app 0.1.21 |
| Source documentation | Installed `AGENTS.md`, "Keys: `keys.json`"; active `keys.json` |
| NIGHT CITY usage | **Read-only.** No change in v1. |

**Input format (Verified):** sections `global`, `layout:<name>`, `terminal`, `mod:<name>`. Action forms: `"command"`, `"command:value"`, `{"command": "...", "args": {...}}`, `"send:<text>"`, `"<mod>.<command>"`, `"terminal"`.

**Verified commands present in active `keys.json`:** `layout.toggle:sidebar`, `space.select:N`, `space.next`, `space.prev`, `space.new`, `tab.select:N`, `tab.next`, `tab.prev`, `tab.new`, `tab.close`, `tab.rename`, `space.rename`, `pane.go:<direction>`, `pane.swap:<direction>`, `pane.split:right`, `pane.split:down`, `pane.close`, `pane.zoom`, `agent.next`, `agent.prev`, `app.zoom_in`, `app.zoom_out`, `app.zoom_reset`, `app.help`, `app.palette`, `app.settings`, `layout.switch`, `terminal.copy`, `terminal.paste`, `terminal.search`, `terminal.paste_image`, `mod.open:picker`.

**Limitations (Verified):** `layout:<name>` applies only while that layout is shown; `terminal` overrides `layout:*` and `global`; invalid bindings show a toast and the key is not passed to the program; plain `ctrl+<letter>` are relied on by terminal programs; `ctrl+alt` is AltGr on Windows; edited `keys.json` is never auto-merged with new defaults; `ctrl-alt-shift-escape` cannot be rebound.

**Validation method:** compare active `keys.json` hash before/after integration (must be identical); exercise the bindings listed in SPEC §8 inside the layout; sidebar toggle proves block id `sidebar` is wired.

---

## 4. Herdr — CLI and App Commands

| Field | Value |
|---|---|
| Interface | `herdr-app` CLI and `herdr-app do <command>` |
| Application version | Herdr app 0.1.21; herdr-core 0.1.23 |
| Source documentation | DISCOVERY §1 ("CLI tools", "Supported Herdr customization surface"); installed manual "Changing things safely", "Commands" |

**Verified commands/interfaces used by this project:**

| Command | Input | Output / behavior |
|---|---|---|
| `herdr-app --version` (if supported; verify in M1) | none | Version string; Discovery verified 0.1.21 via install inspection |
| `herdr-app status` | none | Reports errors (`errors: []` observed), active layout, zoom |
| `herdr-app shot [file.png]` | optional output path | Saves current window frame PNG; prints absolute path; errors before first frame/GPU recovery |
| `herdr-app do <name> [--arg value …]` | command name + args | JSON result; errors exit 1 |
| `herdr-app do layout.switch --name night-city` | `name` (Verified arg `layout.switch {name}`) | Switches shown layout |
| `herdr-app do layout.clone '{"name":"main","as":"my-layout"}'` | JSON args | Clone a shipped layout (not used by NIGHT CITY) |
| `herdr-app check <mod folder>` | mod directory | Validates initial render/link rules; not needed unless a custom mod is approved |
| `herdr-app commands` | none | Lists every command and its arguments |
| `herdr-app do layout.resize` | `{id, px}` (arg format shown in manual example) | Resizes a layout node by id |

**Limitations (Verified):** unknown argument names are errors; target ids must be strings; `herdr-app check` loads mods and may run `init()`/`exec`/`hc` (guard with `checking()`), irrelevant while no custom mod exists; `herdr-app do` requires the running app.

**M1 confirmation (2026-12-28, isolated `HERDR_APP_HOME`):** `herdr-app do layout.switch --name night-city` executed successfully (`{"ok": true}`) and `herdr-app status` then reported `"layout": "night-city"`, `"errors": []`. `herdr-app commands` lists `layout.switch (name)` and `layout.toggle (id)`. The reference `night-city.json` loaded with no errors and applied theme/font/cursor colors. Also confirmed: with the default `lone` (false), a single-pane tab shows no pane frame or header; the `pane.header` only appears for split tabs unless `"lone": true` is set (verified option in the manual and in shipped `main.json`).

**M2 confirmation (2026-12-28, isolated `HERDR_APP_HOME`, 125 % scaling):** `layout.resize {id, px}` resizes the `sidebar` node and clamps to the layout's `min`/`max`: `px 100` → 100 logical px, `px 44` → 44, `px 500` → clamped to 420, `px 10` → clamped to 44. The shipped `spaces`/`agents` mods draw the compact rail below 160 logical px (observed at 100 and 44). `layout.toggle {id:"sidebar"}` hides/shows the sidebar; hiding gives the workspace the full width. `space.select {index}`, `space.next/prev`, and `agent.next/prev` all work in the layout and leave `errors: []`.

**M2 review correction (2026-12-28, applied before M3):** a row/column `divider` draws the boundary between that node's children, not the node's outer edge. The resizable sidebar/work boundary is therefore the **root row** divider; the sidebar column divider is only the Spaces/Agents separator. The root row now carries `{"width": 1, "color": "border", "hover": "accent", "active": "accent"}` and the sidebar column keeps `{"width": 1, "color": "border"}`. `m2-sidebar-264.png` from before this fix shows no `#263542` pixel at x=330; the corrected layout is re-checked in M3 evidence (`docs/evidence/m3-sidebar-264.png`). `hover`/`active` on the root divider load with no errors; pointer hover/drag remains a manual check (no pointer automation).

**Validation method:** run the commands in M1–M8; capture outputs in `docs/VALIDATION_REPORT.md`.

---

## 5. Herdr Mod API — `notify`, `theme`, `panes`, `agents` (reference for FR-005/FR-007)

| Field | Value |
|---|---|
| Interface | `herdr` module imported by mods, exposed as GPUI views by shipped mods |
| Application version | Herdr app 0.1.21 |
| Source documentation | `herdr.d.ts`; installed manual "The `herdr` module", "Agent status", "Commands" |

**Verified signatures (from `herdr.d.ts`):**

```ts
export function notify(n: {
  title: string;
  body?: string;
  level?: "info" | "success" | "warning" | "error";
  timeout?: number;
  icon?: string;
  action?: { name: string; args?: Record<string, unknown> };
}): string;

export function theme(): Record<string, string>;
export function spaces(): SpaceInfo[];
export function agents(): AgentInfo[];
export function panes(): PaneInfo[];
export function focused(): { space: string; tab: string; pane: string | null; terminal: string | null;
  shown: string | null; agent: string | null; cwd: string | null } | null;
export function layoutOptions(): Record<string, boolean | string>;
export function run(name: string, args?: Record<string, unknown>): null;
export function placement(): { edge: string; align: string; vertical: boolean; hovered: boolean; dragging: boolean } | null;
```

- `AgentInfo` includes `status: "working" | "blocked" | "idle" | "done"`, `address`, `pane`, `space`, `tab`, `app`, `since`, `focused`, `pinned`, `program`.
- `PaneInfo` includes `pane`, `terminal`, `tab`, `title`, `name`, `cwd`, `branch`, `status`, `app`, `program`, `focused`, `zoomed`, `movable`, `program_background`.
- Agent statuses are reported by programs via OSC 7501; aggregated space/tab status urgency is `blocked > done > working > idle` (Verified manual).
- Layout root `toast` selects the notification-rendering mod (default shipped `toast`); it receives `{title, body, level, icon, action, timeout, overlay}` props.
- Settings: `sounds: { enabled: true, done: "<file>", blocked: "<file>" }`; agent attention and completion play sounds and (unless looking) post a toast (Verified manual).

**Limitations (Verified):** mods are unsandboxed trusted code; no timers/`setTimeout` (use `cx.timer`/`cx.spawn`); `setBadge` ignored outside macOS; mods cannot change terminal text drawing. NIGHT CITY writes no mods in v1; the shipped `agents`, `pane`, `tabs`, and `toast` mods consume this API.

**Unverified:** whether OpenCode 2.6.7 emits OSC 7501 status reports inside Herdr terminals. Not documented in DISCOVERY. Must be tested in M4 with a real agent; no fake/mocked agent-status injection is assumed.

**Validation method:** `herdr-app status` errors empty; `herdr-app shot` for status colors; real agent observation; if no reporting agent exists, record the gap.

---

## 6. herdr-core (`hc`) — Agent Terminal Runner

| Field | Value |
|---|---|
| Interface | `hc` CLI (`run`, `ls`, `read`, `send`, `keys`, `wait`, `exec`, `machine`, `schema`) |
| Application version | herdr-core 0.1.23 |
| Source documentation | DISCOVERY §1; installed manual "herdr-core (`hc`)" |

- Terminals persist across app window closes. Agents are started by Herdr in a tab via `tab.new {argv, task}`.
- `hc` is **not called directly by NIGHT CITY**. It is listed here because it is the data path for terminal/agent state and the default-shell fallback.
- **Limitation / Unverified:** with `pwsh` absent, the default shell for new Herdr terminals is expected to be Windows PowerShell 5.1, but the exact argv/fallback is not yet observed (DISCOVERY gap 5). Confirm in M6 by opening a test terminal in Herdr and checking the shell banner (`$PSVersionTable.PSVersion`), not by assuming.

---

## 7. OpenCode — Configuration Files

| Field | Value |
|---|---|
| Configuration names | `opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `plugins/` |
| Application version | OpenCode 2.6.7 (`@opencode/cli` 2.6.7) |
| Source documentation | DISCOVERY §2; `opencode --help`; `opencode debug config` |
| Config home | `${OPENCODE_CONFIG_DIR}` |

**Verified state (from DISCOVERY, no secrets):**
- `opencode.json`: `$schema` (`https://opencode.ai/config.json`), `provider.ollama` (`@ai-sdk/openai-compatible`, `http://localhost:11434/v1`, models `qwen3:4b`, `qwen2.5-coder:3b`, `qwen2.5-coder:7b`), `plugins: ["@dietrichgebert/ponytail"]`.
- `opencode.jsonc`: `$schema`, same Ollama provider/models, `"model": "ollama/qwen3:4b"`, no `plugins`.
- Both documents are loaded (`opencode debug config` reports both). Merge/precedence rules are **not documented locally**.
- `tui.json`: `{ "plugin": [] }`. `package.json`: `@opencode-ai/plugin` 1.16.2. `plugins/` empty. Plugin `ponytail` 5.3.3 active.
- `service.json` contains a secret service password; `auth.json`/`account.json` live under `${OPENCODE_DATA_DIR}` — **excluded from all reads/copies**.

**Verified CLI commands:** `opencode --version`, `opencode debug config`, `opencode debug paths`, `opencode plugin list`, `opencode reload`, `opencode run`, `opencode serve`, `opencode models`, `opencode auth`, `opencode mcp`, `opencode session`, `opencode acp`, `opencode stats`.

**Limitations:** precedence of `.json` vs `.jsonc` unresolved (D-002); editing either without knowing precedence risks surprising overrides in the other.

**Validation method:** any approved change → `opencode debug config` (still loads the same documents, no errors) → `opencode plugin list` (ponytail still present) → `opencode reload` → live TUI check.

---

## 8. OpenCode — Custom Theme Mechanism (VERIFIED for 2.6.7; Gate 1 passed 2026-12-29)

| Field | Value |
|---|---|
| Application version | OpenCode 2.6.7 (V2 theme system) |
| Source documentation | Official docs `https://opencode.ai/docs/themes/` (fetched 2026-12-29); linked CLI settings page; schemas referenced by the installed CLI; isolated 2.6.7 TUI verification |
| CLI settings file | `${OPENCODE_CONFIG_DIR}\cli.json`; `$schema`: `https://opencode.ai/v2/cli.json` |
| Theme selection | `"theme": { "name": "night-city", "mode": "dark" }` in `cli.json`; `mode` is `system`, `dark`, or `light`; `name` is the theme filename without `.json` |
| Theme directory | Global `${OPENCODE_CONFIG_DIR}\themes\<name>.json` (project `.opencode/themes/` may override); `.json` only |
| Theme schema | `$schema`: `https://opencode.ai/theme.json`; complete `base` token tree plus at least one of `light`/`dark`; each mode palette provides 8 base hues (`gray`, `red`, `orange`, `yellow`, `green`, `cyan`, `blue`, `purple`) and 3 aliases (`accent`, `interactive`, `neutral`) with steps `100`–`900`; values are hex colors or `$hue.<name>.<step>` references |
| Precedence note | Docs state theme selection belongs in `cli.json`, not `opencode.json`. In isolated tests `cli.json` drove theme selection; `tui.json` (present, unchanged) did not override it. |
| NIGHT CITY artifact | `opencode/themes/night-city.json` (complete `base` + `dark` palette) and, from M7 integration, the new selector `cli.json` (theme `night-city`, mode `dark`) |
| Preserved (hash-verified) | `opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `package-lock.json`, `bun.lock`, `plugins/` — none edited or copied |

**Isolation and verification evidence (2026-12-29):** isolated `XDG_CONFIG_HOME`/`XDG_DATA_HOME`/`XDG_STATE_HOME`/`XDG_CACHE_HOME` with `opencode --standalone` inside an isolated Herdr terminal: themed and default screenshots visibly differ (`docs/evidence/m5-opencode-tui.png` vs `m5-opencode-default.png` — cyan accent/left bar and blue-black surfaces vs default blue accent/grey panel). The active OpenCode service/process (port 28894, PID 12364) was not killed; isolated config checks require `--standalone`. Commands on the active installation: `opencode --version` → `v2.6.7`; `opencode debug config` → both existing config documents, no errors; `opencode plugin list` → `ponytail 5.3.3`; `opencode reload` → `Configuration reloaded`. One immediate `opencode plugin list` after a reload returned `No plugins found`; retries ~2 s later consistently listed ponytail 5.3.3 (transient reload race; repeated reloads succeeded first try).

**Limitations:** theme selection/appearance only; provider/model/plugin behavior unchanged. A TUI process already running before `cli.json` was created can keep its prior theme until restarted; the user's live OpenCode session was left running, so live adoption by that existing process was not observed (fresh isolated TUI proved the theme). No secrets, auth, or account files were read or copied.

---

## 9. Starship — Configuration and PowerShell Init (UNVERIFIED — not installed)

| Field | Value |
|---|---|
| Configuration name | `starship.toml` (TOML), intended active path `${STARSHIP_CONFIG_DIR}\starship.toml`, selected via `STARSHIP_CONFIG` environment variable |
| Application version | Not installed — no version to record |
| Source documentation | DISCOVERY §3 (absence verified); official Starship documentation is **not locally available and not verified in this phase** |
| NIGHT CITY artifacts (Branch A only, pending D-003) | `starship/starship.toml`; Starship init lines inside `powershell/profile.ps1` |

**What is NOT claimed:** no specific Starship format module names, palette keys, config schema fields, init invocation behavior under PowerShell 5.1/Windows, or default config path behavior is verified locally. The implementation must confirm these against the installed Starship version and its official docs before authoring `starship.toml`, and record the verified version and schema subset here.

**Known verified environment facts:** `where.exe starship` returns nothing; no `starship.toml` exists; no `STARSHIP_CONFIG`/`PROFILE` variables are set; `scoop` is installed with only `macchina`; Windows PowerShell 5.1 is the target shell.

**Limitations:** installing Starship is a new dependency requiring explicit approval (D-003). If not approved, Branch B (pure PowerShell 5.1 prompt) is used and this contract is unused.

**Validation method (Branch A):** after approved install, `starship --version`, run `starship init powershell` and inspect its output for Windows PowerShell 5.1 compatibility, start a real 5.1 session (standalone and inside Herdr) and observe the prompt; confirm no error when Starship is removed (guard test with PATH temporarily adjusted in the test session only).

---

## 10. Windows PowerShell 5.1 — Profile Contract (VERIFIED environment, PROPOSED usage)

| Field | Value |
|---|---|
| Configuration name | `${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1` |
| Application version | Windows PowerShell 5.1.26100.7019 (Desktop edition) |
| Source documentation | DISCOVERY §3 (paths absent, version verified); PowerShell profile semantics are built-in behavior |
| NIGHT CITY artifact | `powershell/profile.ps1` → active path above |

**Input format:** PowerShell 5.1 script. The profile runs on every interactive PowerShell 5.1 start and may define a `prompt` function and/or initialize Starship (Branch A). No input data; output is the prompt string/terminal rendering.

**Verified environment facts:** both `${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1` and `${POWERSHELL7_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1` are absent; `pwsh` is absent; Windows Terminal 1.23.20211.0 and `git.exe` are present; `STARSHIP_CONFIG` unset.

**Limitations:** PowerShell 5.1 syntax only (no `??`, `?.`, ternary, `pwsh`-only parameters); Windows PowerShell 5.1 profile directory is `${POWERSHELL_CONFIG_DIR}`, not `${POWERSHELL7_CONFIG_DIR}` (the latter is PS 7's, absent here); output coloring depends on VT support in the hosting terminal (Herdr / Windows Terminal).

**Unverified:** VT color rendering in the Herdr PowerShell 5.1 terminal; prompt performance with Git on large repositories (must be measured during M6).

**Validation method:** parse with PowerShell 5.1's own parser (`[System.Management.Automation.Language.Parser]::ParseFile`), then start `powershell.exe -NoProfile`/profile sessions in M6 to confirm prompt rendering, Git context, non-repo behavior, and error-free start.

---

## 11. Unsupported / Unverified Register

| Item | Status | Handling |
|---|---|---|
| OpenCode 2.6.7 custom theme location/schema/selection | **Verified (M5 Gate 1; see §8)** | Theme authored (`opencode/themes/night-city.json`) and integrated with new `cli.json` selector at M7; isolated TUI screenshot proof; active pre-existing TUI restart not observed |
| OpenCode `opencode.json` vs `opencode.jsonc` precedence | **Unresolved; not required** | D-002: theme selector placed in `cli.json`; both configs left unchanged and load without error |
| OpenCode emitting OSC 7501 agent status | **Partially verified** | OpenCode 2.6.7 reports working/idle to Herdr (`Working 1` cyan, `Idle 1` grey observed). Blocked/done transitions, toast/sound, and click-through not observed/triggered (documented limitation in `docs/VALIDATION_REPORT.md`) |
| Starship config schema / `starship init powershell` on PS 5.1 | **Not applicable — Starship absent, Branch B chosen** | `starship/starship.toml` not created; pure PowerShell 5.1 prompt in `powershell/profile.ps1` |
| Herdr default shell fallback with `pwsh` absent | **Verified (PS 5.1)** | Herdr terminals use Windows PowerShell 5.1.26100.7019; `pwsh` still absent |
| Herdr `layout.switch` CLI spelling for `herdr-app do` | **Verified** | `herdr-app do layout.switch --name night-city` / `--name agent-usage` executed successfully in isolated and active homes |
| Herdr minimum window size for 1024×700 test | **Tested (M8)** | 1024×700 logical and 1280×720 achieved exactly; 1440×900 clamped to 1440×882; 1920×1080 and 2560×1440 clamped to 1554×882 (display-limited, logical desktop 1536×864) |
| Herdr global app zoom at 3.0 | **Observed limitation (M8)** | Stock Herdr 0.1.21 zoom scales the whole surface; at 3.0× on the 1440-wide window the scaled tab title and terminal text clip at the viewport edge; no layout overlap/garbling; reset restores |
| Herdr single-pane framing with default `lone:false` | **Observed behavior** | A lone single-pane tab renders unframed/headerless; split panes show frames, 6 px gaps, and 28 px headers. Preview SVG depicts the framed state (documented divergence) |
| Herdr `gpui-shell` generated files in active home | **Observed app behavior** | Loading the shipped `tabs` mod caused gpui-shell to write `mods/tabs/jsconfig.json` and `mods/tabs/gpui-kit.d.ts` (also observed in isolated homes); not NIGHT CITY files |

---

## 12. OpenCode TUI Plugin and Activity Events (VERIFIED for 2.6.7; v1.1, 2026-12-29)

| Field | Value |
|---|---|
| Application version | OpenCode 2.6.7 (Windows 11) |
| Installed types vs runtime | `@opencode-ai/plugin@1.16.2` local types describe the legacy V1 `tui` export; the 2.6.7 runtime accepted the V2 contract: `import { Plugin } from "@opencode/plugin/tui"` + `export default Plugin.define({ id, setup(ctx) })`. No legacy export was used. |
| Discovery | Global `${OPENCODE_CONFIG_DIR}\plugins\<dir>\tui.tsx` is auto-discovered by the TUI. `cli.json` `plugins: [{ "package": "./plugins/<dir>", "options": { ... } }]` resolves relative to the config directory and delivers `options` as `ctx.options`. When a directory is both auto-discovered and listed, it loaded once (verified in isolated config). |
| Import resolution | In an isolated config with no local `node_modules`, `@opencode/plugin/tui` and `solid-js` resolved inside `tui.tsx`; relative `.ts` imports also loaded. |
| `setup(ctx)` keys observed | `options, location, app, renderer, client, data, attention, theme, themeMode, markdown, keymap, storage, ui` |
| Slot used | `ctx.ui.slot({ append: "prompt.footer.status", render: (props) => ... })`; returns a stop function. `props` = `{ sessionID?, mode, showDetails }`; `sessionID` is absent on the home screen and present once a session exists. `sidebar.footer` also accepted (unused). JSX `<text fg="#RRGGBB">` rendered in the footer. `solid-js` `createSignal` re-renders reactively. |
| Event stream | `ctx.data.listen((e) => e.details.type, e.details.data)`; event types below are the V2 TUI event envelope, not the legacy SDK `Event` union. |
| Session lifecycle events observed | `session.execution.started`, `session.step.started`, `session.step.ended`, `session.tool.input.started`, `session.tool.input.ended`, `session.tool.called`, `session.tool.progress`, `session.tool.success`, `session.tool.failed`, `session.step.failed`, `session.reasoning.started`, `session.reasoning.ended`, `session.text.started`, `session.text.ended`, `session.retry.scheduled`, `session.execution.succeeded`, `session.execution.failed`, `session.execution.interrupted` |
| Lifecycle payload fields observed | `data.sessionID`; `session.step.started` adds `agent`; `session.tool.input.started` adds `id`, `name`; `session.tool.called` adds `id`, `input`; `session.tool.failed` adds `id`, `error` (`{type, message}`), optional `metadata`; `session.retry.scheduled` adds `attempt`, `error`; `session.execution.interrupted` adds `reason` (`"user"`). |
| Tool names observed live | `read`, `edit`, `glob`, `grep`, `shell`, `execute`. `todowrite`/`todoread` strings exist in the binary but no todo tool was exposed by the tested model; Planning is therefore also driven by the real `agent: "plan"` value. |
| Cancellation sequence observed | User pressed Esc twice on a running shell tool: `session.tool.failed` (`metadata.interrupted: true`, message `Command interrupted by the user ...`) -> `session.step.failed` (`error.type: "aborted"`) -> `session.execution.interrupted` (`reason: "user"`). The first Esc only arms the interrupt (`esc again to interrupt`). |
| Failure observed | Exhausted provider quota: `session.execution.failed`; missing-file read: `session.tool.failed` with `error.type: "tool.execution"` followed by `session.execution.succeeded` after the model replies. |
| Other SDK-declared events handled as safety nets | `session.idle`, `session.status` (`{sessionID, status}`), `session.error` - not observed in the V2 stream during live runs; handled without inventing state. |

### 12.1 NIGHT CITY indicator contract

State is per `sessionID` and changes only on the events above. No progress percentages and no timer-driven state transitions exist; the only timer cycles the Thinking glyph while a session is Thinking.

| Kind | Glyph | ASCII fallback | Label | Color (NIGHT CITY token) | Real trigger |
|---|---|---|---|---|---|
| Thinking | U+25C8 / frames U+25C8, U+25C7, U+25C6, U+25C7 | `[~]`, `[=]`, `[-]`, `[=]` | Thinking | `#FCE300` accent/yellow | execution/step/reasoning/text work with no active tool |
| Searching | U+2315 | `[?]` | Searching | `#00E5FF` working/cyan | tool `glob`, `grep`, `list`, `ls`, `websearch`, `codesearch`, `search` |
| Reading | U+25C7 | `[r]` | Reading | `#00E5FF` working/cyan | tool `read` |
| Editing | U+2318 | `[e]` | Editing | `#FCE300` accent/yellow | tool `edit`, `write`, `multiedit`, `patch`, `apply_patch` |
| Planning | U+229E | `[p]` | Planning | `#FCE300` accent/yellow | `agent == "plan"` with no active tool, or tool `todowrite`/`todoread`/`todo`/`plan`/`update_plan`, or `task` with plan subagent |
| Executing tools | U+2699 | `[>]` | Executing tools | `#FF3DCB` ANSI magenta | tool `shell`/`bash` with non-test command; any other/unrecognized tool |
| Running tests | U+25B0 | `[t]` | Running tests | `#FFF066` bright yellow (closest existing token to amber) | `shell`/`bash` command string matching the documented test-command heuristic |
| Completed | U+2713 | `[ok]` | Completed | `#2EE6A6` done/green | `session.execution.succeeded` |
| Warning | U+26A0 | `[!]` | Warning | `#FFF066` bright yellow | `session.retry.scheduled`; cleared by the next real work event |
| Failed | U+2715 | `[x]` | Failed | `#FF2E63` blocked/red | `session.execution.failed`, `session.error`, `session.tool.failed` (non-interrupt), `session.step.failed` (non-abort) |

**Transition rules:** execution start resets any terminal state and clears tool tracking; tool input/call sets the tool kind and clears terminal/warning phases; tool success returns to the agent's busy kind (Thinking or Planning); non-interrupt tool failure shows Failed until the next tool or terminal event, then Completed on success; interrupted tool failure and aborted step clear immediately (no Failed flash); `execution.interrupted` clears the session indicator; `session.idle`/idle status clears any in-progress or warning state as a safety net while keeping Completed/Failed; Completed and Failed are static terminal states replaced by the next execution start.

### 12.2 Plugin options (`ctx.options`)

| Option | Type | Default | Contract |
|---|---|---|---|
| `animation` | boolean | `true` | `false` disables the Thinking frame cycle (static first frame); no timer is created. |
| `intervalMs` | number | `160` | Clamped to 60..5000 ms; invalid values fall back to 160. Timer exists only while at least one tracked session is Thinking and `animation` is not false. |
| `ascii` | boolean | `false` | `true` selects printable-ASCII glyphs/frames for every indicator. |

**Limitations:** NIGHT CITY hex tokens are fixed in the plugin (no theme-JSON animation schema was found; no color-option UI was invented). Top-level `cli.json` `animations` is not automatically forwarded to plugin code; disable this plugin with its own `animation: false`. Running-tests detection is a command-string heuristic, not a test-runner integration. Tool names not in the mapping show Executing tools. Only observed TUI events drive state; message-part polling is not used. Completed/Failed persist until the next execution; cancellation clears the indicator entirely.
