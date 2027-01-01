# NIGHT CITY

[![License: MITNC-1.1](https://img.shields.io/badge/License-MITNC--1.1-red.svg)](LICENSE)

NIGHT CITY is a dark, terminal-first desktop environment for Windows 11, inspired by the visual language of *Cyberpunk 2077* and Night City. It coordinates three existing tools through their supported extension surfaces:

- **Herdr Desktop** - window layout, theme, sidebar, tabs, pane styling, and agent status colours.
- **OpenCode** - a custom V2 theme and a local TUI plugin that shows real activity indicators in the prompt footer.
- **Windows PowerShell 5.1** - a two-line prompt with directory, Git, and command-status information.

The repository contains **source configurations, custom Herdr mods, documentation, evidence, and backups**. It does not contain an installer, a deployment script, or a backup script. Installation and restoration are manual procedures; `tools/validate-night-city.ps1` is a read-only validator.

> **Current state:** v1.0 artifacts, v1.1 activity indicators, and v1.2.x NIGHT CITY Herdr mods (custom tabs/top bar and the SQLite-backed Token Usage dashboard with Clear Token Usage) are implemented and integrated on the reference machine. Select the `night-city` layout when you want the NIGHT CITY layout. Earlier validation results remain in [Limitations](#l-limitations) and [docs/FINAL_VALIDATION_REPORT.md](docs/FINAL_VALIDATION_REPORT.md).

---

## A. Project Overview

### Purpose

NIGHT CITY gives the daily terminal and agent workflow one consistent visual identity without replacing or destabilising the installed applications. It uses a shared palette, shared status semantics, and a small amount of code only where the underlying application exposes a verified extension point.

### Design philosophy

- **Night City Neon** - deep blue-black industrial surfaces, readable terminal text first, and restrained yellow, cyan, and magenta accents.
- **Isolation** - each artifact stays inside one application's extension surface. Existing user layouts, keys, providers, models, and plugins are preserved.
- **Specification-driven** - discovery and API verification precede implementation; every active change is backed up first; unsupported or unverified behaviour is documented rather than invented.
- **Reversible** - source artifacts are copied to active configuration paths, and every pre-existing target is backed up before modification.
- **Honest state** - the OpenCode activity footer reports real session/tool events only. There are no synthetic states or progress percentages.
- **Minimal footprint** - only the two required Herdr mods (`night-city-tabs`, `token-usage`) are added; no fonts, packages, or background services are added by NIGHT CITY.

### Supported platform and applications

| Component | Verified version on the reference machine | Role |
|---|---|---|
| Operating system | Windows 11 | Only supported platform |
| Herdr Desktop (`herdr-app`) | 0.1.21 | Layout, theme, sidebar, tabs, panes, agent status, toasts |
| herdr-core (`hc`) | 0.1.23 | Terminal and agent runner behind Herdr; not configured directly by NIGHT CITY |
| OpenCode | 2.6.7 | V2 theme, local TUI activity plugin, and local SQLite token usage source |
| Windows PowerShell | 5.1.26100.7019 | Prompt target; PowerShell 7 (`pwsh`) is not installed or used |
| Starship | Not installed | **Not implemented**; the prompt uses pure PowerShell 5.1 |
| Git | 2.50.1.windows.1 | Optional; provides branch/status context in the PowerShell prompt |
| Bun | 1.3.11 | Optional; runs plugin/collector self-checks and provides a fallback SQLite runtime |
| Windows Terminal | 1.23.20211.0 | Optional terminal host; Herdr is the primary host |

---

## B. Features

Only implemented artifacts are listed here.

### Herdr

| Feature | Implementation |
|---|---|
| Night City theme | `herdr/themes/night-city.json`: dark-only palette, 16 ANSI colours, surface tokens, and status colours. The theme is named `night-city`, so it is scoped to the layout of the same name and does not restyle other layouts. |
| Base application layout | `herdr/layouts/night-city.json`: titled **NIGHT CITY**, background `canvas`, JetBrains Mono 14 terminal font, Geist UI font, system title bar kept, no blur/shadow/custom titlebar. |
| Sidebar and navigation | Root row with a 264 px default sidebar (`min` 44, `max` 420), `chrome` background, and shipped `spaces` and `agents` mods at 1:2 weight. Uses the existing global keybindings; the block id `sidebar` keeps `layout.toggle:sidebar` (`ctrl-shift-b`) working. The shipped compact rail appears below 160 px. No new navigation mod or keybinding is added. |
| Terminal tabs and pane styling | 36 px `tabs` block using the custom `night-city-tabs` mod (clone of the shipped `tabs` mod, adding a `Tokens` panel button and window controls); active-tab terminal area with configured gap 6, radius 6, `background` fill, 1 px `border`, 1 px `accent` focus border, and a 28 px top pane header using the shipped `pane` mod. With default `lone:false`, a lone single-pane tab renders unframed/headerless; frames and headers appear on split tabs. |
| Token Usage panel | Custom `token-usage` mod in `herdr/mods/token-usage/`: reads OpenCode's local SQLite database (`~/.local/share/opencode/opencode.db`) via `collect.js` (Node `node:sqlite`, Bun fallback) and renders Today / 7 Days / 30 Days / All Time totals, summary cards, period comparison, stacked usage chart, model/provider/session breakdowns, recent sessions with inspect details, and footer disclosure. Refreshes on open, manual Refresh, after clear, and every 20 seconds while visible. |
| Clear Token Usage | Destructive-styled `Clear` button in the Token Usage header opens the shipped `confirm` dialog. Confirming (`token-usage.clear`) removes token/cost usage keys from `session_message` (and legacy `message`/`part`/`session_part`) and zeroes `session_v2`/`session` aggregate token columns inside one transaction, preserving messages, sessions, settings, credentials, and schema. Reset selections, reload immediately, and show success/error notifications. |
| Agent status components | Status colours come from the theme: `working` cyan `#00E5FF`, `blocked` red `#FF2E63`, `done` green `#2EE6A6`, `idle` `#8A9BA8`, `unknown` `#7C8E9D`. The shipped `agents` and `pane` mods render status; NIGHT CITY adds no duplicate widgets and does not emit or fake OSC 7501 statuses. |
| Layout identity and preview | Root title `NIGHT CITY`, preview `layouts/night-city.svg`, a standalone hand-authored 800 x 500 SVG depicting the sidebar, tab strip, framed terminal area, and accent marks. |
| Existing keys and notifications | `keys.json`, `settings.json`, and `shared.json` are not modified. Existing Herdr keybindings and Herdr's shipped `toast`/sound notification path remain in use. |

### OpenCode

| Feature | Implementation |
|---|---|
| Night City theme | `opencode/themes/night-city.json`: OpenCode 2.6.7 V2 theme (`$schema` `https://opencode.ai/theme.json`, complete `base` token tree and a `dark` mode palette). Selected in `cli.json` with `theme: { "name": "night-city", "mode": "dark" }`. It uses existing NIGHT CITY palette hex values only. |
| Activity indicators | Local TUI plugin `night-city-activity` in `opencode/plugins/night-city-activity/`. It registers one indicator in the `prompt.footer.status` slot and tracks state per OpenCode `sessionID` from real TUI events. |
| Contextual activity icons | Each state has a distinct Unicode glyph, ASCII fallback, English label, and NIGHT CITY colour (table below). Colour is never the only signal. |
| Thinking animation | While a session is genuinely Thinking and animation is enabled, the glyph cycles through `◈ ◇ ◆ ◇` (`[~] [=] [-] [=]` in ASCII). A single timer exists only while at least one tracked session is Thinking; it is cleared on completion, failure, cancellation, warning, or idle. With `animation: false`, no timer is created. |
| Tool activity representation | Real tool calls map to Searching, Reading, Editing, Planning, Executing tools, or Running tests. Unknown/unrecognised tools are reported as Executing tools. Planning also appears for the real Plan agent when no tool is active. Cancellation clears the indicator immediately without flashing Failed. Completed and Failed are static terminal states retained until the next execution starts. |
| Unicode and ASCII fallback | Implemented. The Unicode glyph set is used by default; `ascii: true` in `cli.json` switches every indicator and Thinking frame to printable bracketed ASCII. Both modes were verified in isolated OpenCode 2.6.7 TUIs. |

#### Indicator contract

| State | Unicode | ASCII | Label | Colour (NIGHT CITY token) | Real trigger |
|---|---|---|---|---|---|
| Thinking | `◈` (frames `◈ ◇ ◆ ◇`) | `[~]` / `[=]` / `[-]` / `[=]` | Thinking | `#FCE300` yellow | Execution/step/reasoning/text work with no active tool |
| Searching | `⌕` | `[?]` | Searching | `#00E5FF` cyan | Tools `glob`, `grep`, `list`, `ls`, `websearch`, `codesearch`, `search` |
| Reading | `◇` | `[r]` | Reading | `#00E5FF` cyan | Tool `read` |
| Editing | `⌘` | `[e]` | Editing | `#FCE300` yellow | Tools `edit`, `write`, `multiedit`, `patch`, `apply_patch` |
| Planning | `⊞` | `[p]` | Planning | `#FCE300` yellow | Plan agent with no active tool, todo/plan tools, or `task` with a plan subagent |
| Executing tools | `⚙` | `[>]` | Executing tools | `#FF3DCB` magenta | `shell`/`bash` with a non-test command, or any other/unrecognised tool |
| Running tests | `▰` | `[t]` | Running tests | `#FFF066` bright yellow | `shell`/`bash` command string matching the documented test-command heuristic |
| Completed | `✓` | `[ok]` | Completed | `#2EE6A6` green | `session.execution.succeeded` |
| Warning | `⚠` | `[!]` | Warning | `#FFF066` bright yellow | `session.retry.scheduled`; cleared by the next real work event |
| Failed | `✕` | `[x]` | Failed | `#FF2E63` red | Execution failure, session error, non-interrupt tool failure, or non-abort step failure |

State rules:

- Cancellation events (`session.tool.failed` with `metadata.interrupted: true`, aborted step, `session.execution.interrupted`) clear the session immediately.
- A non-interrupt tool failure shows Failed until the next tool call or terminal execution event; a later successful execution replaces it with Completed.
- `session.idle` and idle `session.status` clear busy or warning state as a safety net while retaining Completed/Failed.
- State is isolated per session; the footer renders the indicator for the session currently shown in `prompt.footer.status`.

The full verified event/API contract is in [docs/API_CONTRACTS.md](docs/API_CONTRACTS.md) section 12; configuration and customization are in [docs/V1_1_ACTIVITY_INDICATORS.md](docs/V1_1_ACTIVITY_INDICATORS.md).

### PowerShell + Starship

**Starship is not part of the current implementation.** Starship is not installed, `starship/starship.toml` does not exist, and `starship/` is empty. The pure Windows PowerShell 5.1 "Branch B" prompt is implemented instead.

Implemented prompt (`powershell/profile.ps1`):

| Feature | Implementation |
|---|---|
| Custom prompt appearance | Two-line prompt with ANSI truecolour sequences compatible with Windows PowerShell 5.1. Line 1 is directory plus optional Git context; line 2 is an optional error marker, the prompt glyph `❯` (U+276F, yellow), and the command line. |
| Directory information | Current path in cyan `#00E5FF`; `$HOME` is shortened to `~` and paths beneath it to `~\...`. |
| Git information | Only when the current location is a file-system path and has a `.git` entry in the current or an ancestor directory, and only when `git` is available. One `git -C <cwd> status --porcelain=v2 --branch` call supplies both branch and working-tree state. Clean branch text is yellow; a dirty working tree is shown as `<branch>*` in magenta; detached HEAD is shown as `HEAD`. Non-repository directories produce no Git error or noise. |
| Runtime and command status indicators | The only command-status indicator is the red `✗` (U+2717) marker when the previous command failed (`$?` false); it clears after a successful command. There are **no** language/runtime version, duration, or exit-code-number indicators. `$LASTEXITCODE` is saved and restored around the prompt. |
| Integration details | The profile defines `global:prompt`, is safe to dot-source more than once, contains no repository paths, network calls, modules, or background jobs. PowerShell 5.1 is the only profile target (not PowerShell 7). |

### Shared palette

The full normative palette is in [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) and in the theme files. Core roles used across the surfaces:

| Role | Hex | Role | Hex |
|---|---|---|---|
| `canvas` | `#07090C` | `foreground` | `#E6EDF3` |
| `background` | `#0B0F14` | `muted` | `#9FB0BF` |
| `chrome` | `#0E141B` | `dim` | `#7C8E9D` |
| `surface` | `#121A22` | `accent` / cursor / yellow | `#FCE300` |
| `raised` | `#18232E` | `working` / cyan | `#00E5FF` |
| `border` | `#263542` | `blocked` / red | `#FF2E63` |
| ANSI magenta | `#FF3DCB` | `done` / green | `#2EE6A6` |
| Animations test amber | `#FFF066` | `idle` | `#8A9BA8` |

`#FFF066` (existing bright yellow) is the closest existing NIGHT CITY token to amber and is used for Warning and Running tests. Unknown status falls back to `#7C8E9D`.

---

## C. Architecture

### System architecture

```mermaid
flowchart TB
    subgraph Repo["Repository: source of truth, documentation, backups"]
        RH["herdr/themes + herdr/layouts"]
        RO["opencode/themes + opencode/plugins"]
        RP["powershell/profile.ps1"]
        RB["NIGHT_CITY_BACKUP_DIR/YYYYMMDD-HHMMSS/"]
        RV["tools/validate-night-city.ps1"]
    end

    subgraph Active["Active configuration: copies loaded by installed applications"]
        AH["Herdr app home (HERDR_CONFIG_DIR)"]
        AO["OpenCode config home (OPENCODE_CONFIG_DIR)"]
        AP["PowerShell profile (POWERSHELL_CONFIG_DIR/Microsoft.PowerShell_profile.ps1)"]
    end

    subgraph Runtime["Runtime"]
        H["Herdr Desktop 0.1.21<br/>layout, theme, shipped mods"]
        HC["herdr-core 0.1.23<br/>terminals and agents"]
        OC["OpenCode 2.6.7 TUI<br/>theme and night-city-activity"]
        FO["OpenCode prompt footer indicator"]
        PS["Windows PowerShell 5.1<br/>prompt function"]
    end

    RH -->|"manual copy"| AH
    RO -->|"manual copy"| AO
    RP -->|"manual copy"| AP
    RV -.->|"read-only validation"| RH
    RV -.->|"read-only validation"| RO
    RV -.->|"read-only validation"| RP
    RB -.->|"manual restore only; never loaded at runtime"| AH
    RB -.->|"manual restore only; never loaded at runtime"| AO
    RB -.->|"manual restore only; never loaded at runtime"| AP

    AH -->|"layout, theme, shipped mods"| H
    AO -->|"theme, plugin, options"| OC
    AP -->|"prompt function"| PS

    H -->|"commands and live state"| HC
    HC -->|"live terminal and agent data, including OSC 7501 status when emitted"| H
    H -->|"hosts terminal"| OC
    H -->|"hosts terminal"| PS
    OC -->|"ctx.data.listen real TUI events to prompt.footer.status"| FO
```

### Configuration boundaries

| Layer | Owner | NIGHT CITY uses | NIGHT CITY does not touch |
|---|---|---|---|
| Herdr UI | Herdr app, `${HERDR_CONFIG_DIR}` | New `themes/night-city.json`, `layouts/night-city.json`, `layouts/night-city.svg`; custom `mods/night-city-tabs`, `mods/token-usage`; shipped `spaces`, `agents`, `pane`, `toast` mods | Shipped layouts/mods/themes, `AGENTS.md`, `.d.ts`, `frame/`, `icons/`, `layouts/.state/`, `keys.json`, `settings.json`, `shared.json`, `view.json`, `agent-usage*` |
| herdr-core | herdr-core, `${HERDR_CORE_DATA_DIR}` | Nothing directly; it is the live data/terminal layer behind Herdr | Everything |
| OpenCode | OpenCode, `${OPENCODE_CONFIG_DIR}` | `themes/night-city.json`, `plugins/night-city-activity/{activity.ts,tui.tsx}`, and `cli.json` (theme selector + plugin options) | `opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `package-lock.json`, `bun.lock`, existing plugins such as `ponytail`, providers/models, `service.json`, `auth.json`, `account.json`, logs/storage/data |
| Windows PowerShell | Windows PowerShell 5.1, `${POWERSHELL_CONFIG_DIR}` | `Microsoft.PowerShell_profile.ps1` | Windows Terminal settings, PowerShell 7, system PATH, other profile directories |
| Repository | This project | `herdr/`, `opencode/`, `powershell/`, `starship/`, `tools/`, `docs/`, `backups/` | Active application directories until a backup exists and deployment is intentional |

### Integration relationships and data flow

1. **Authoring:** source artifacts are edited and validated in the repository.
2. **Validation:** `tools/validate-night-city.ps1` reads the repository only. It checks Herdr theme/layout/SVG structure, palette values, contrast, OpenCode's V2 theme shape, PowerShell 5.1 syntax and prompt contract, plugin file presence, and secret patterns. Its `-SelfTest` mode tests the validator against fixtures.
3. **Backup:** before copying, every active target that already exists is copied into a timestamped backup preserving its path; absent targets and directory pre-states are recorded in a manifest. Backups are never read by any runtime application.
4. **Deployment:** files are copied manually from repository source paths to active paths. Backups are not a deployment source; `cli.json` is merged/created in place, and `cli.json` has no repository source file.
5. **Herdr runtime:** the layout JSON names the scoped theme and references shipped and custom mods. Herdr loads the layout and theme; mods read live spaces/agents/panes/status data, and `token-usage` runs `collect.js` read-only against OpenCode's local SQLite database for usage display (writing only on confirmed Clear). Agent status travels from an agent (for example OpenCode) through OSC 7501 to herdr-core and then to Herdr's UI. The Herdr layout does not configure OpenCode or the shell.
6. **OpenCode runtime:** OpenCode reads `cli.json`, loads the V2 theme, discovers the local plugin under `plugins/`, and passes the plugin options. The plugin receives real TUI events through `ctx.data.listen`, updates its per-session state machine, and renders `<text>` in the `prompt.footer.status` slot. It performs no network calls, does not read repository files, and does not drive state transitions with a timer; the only timer cycles the Thinking frame.
7. **PowerShell runtime:** each interactive Windows PowerShell 5.1 session loads the profile and defines `global:prompt`. On each prompt render the function reads the current location and, only inside a Git repository, makes one local `git status` call. It has no connection to Herdr or OpenCode configuration.
8. **Shared visual identity:** palette parity across Herdr, OpenCode, and the PowerShell prompt is enforced by the validator; it is not a runtime coupling.

### Responsibility summary

| Visual or functional responsibility | Owner |
|---|---|
| Window geometry, sidebar, tabs, pane frames, fonts, terminal rendering, pane headers, toasts, keybindings | Herdr Desktop and its shipped mods |
| Agent lifecycle and terminal processes | herdr-core and the agent process |
| OSC 7501 agent status reporting | Reporting agent (OpenCode reports `working`/`idle`; other transitions were not live-observed) |
| OpenCode theme tokens and application chrome | OpenCode V2 theme system |
| OpenCode footer activity indicator and Thinking animation | `night-city-activity` plugin |
| PowerShell prompt directory, Git context, and error marker | `powershell/profile.ps1` |
| Palette/schema consistency checks and secret scanning | `tools/validate-night-city.ps1` |
| Recovery copies of pre-change active files | `backups/` (manual use only) |

---

## D. Repository Structure

```text
night-city-herdr/
├── AGENTS.md
├── ARCHITECTURE.md
├── IMPLEMENTATION_PLAN.md
├── LICENSE
├── PRD.md
├── README.md
├── SPEC.md
├── backups/                            # workspace-local ${NIGHT_CITY_BACKUP_DIR}
│   ├── 20261229-152936/
│   │   ├── MANIFEST.txt
│   │   ├── baseline-herdr-app-sha256.txt
│   │   ├── baseline-opencode-protected-sha256.txt
│   │   └── source-sha256.txt
│   ├── 20261229-163800/
│   │   ├── MANIFEST.txt
│   │   ├── baseline-opencode-v11-sha256.txt
│   │   ├── cli.json.bak
│   │   └── source-sha256.txt
│   └── 20261230-171113/
│       ├── MANIFEST.txt
│       ├── SHA256SUMS.txt
│       └── files/
│           └── C/
│               └── Users/
│                   └── <user>/
│                       └── .config/
│                           └── opencode/
│                               └── cli.json
├── docs/
│   ├── ACCEPTANCE_CRITERIA.md
│   ├── API_CONTRACTS.md
│   ├── DESIGN_SYSTEM.md
│   ├── DISCOVERY.md
│   ├── FINAL_AUDIT.md
│   ├── FINAL_VALIDATION_REPORT.md
│   ├── INTEGRATION_LOG.md
│   ├── M1_REVIEW.md
│   ├── M2_REVIEW.md
│   ├── M3_IMPLEMENTATION_REPORT.md
│   ├── M4_IMPLEMENTATION_REPORT.md
│   ├── M5_IMPLEMENTATION_REPORT.md
│   ├── M6_IMPLEMENTATION_REPORT.md
│   ├── M7_IMPLEMENTATION_REPORT.md
│   ├── M8_IMPLEMENTATION_REPORT.md
│   ├── PROTOTYPE_NOTES.md
│   ├── TEST_PLAN.md
│   ├── VALIDATION_REPORT.md
│   ├── V1_1_ACTIVITY_INDICATORS.md
│   ├── V1_1_VALIDATION_REPORT.md
│   └── evidence/
│       ├── *.png                       (48 v1.0 evidence images)
│       └── v1.1/
│           ├── README.md
│           ├── log-ascii-static.txt
│           ├── log-live-main.txt
│           └── v11-*.png               (17 v1.1 evidence images)
├── herdr/
│   ├── layouts/
│   │   ├── night-city.json
│   │   └── night-city.svg
│   ├── mods/                           (night-city-tabs, token-usage)
│   └── themes/
│       └── night-city.json
├── opencode/
│   ├── plugins/
│   │   └── night-city-activity/
│   │       ├── activity.test.ts
│   │       ├── activity.ts
│   │       └── tui.tsx
│   └── themes/
│       └── night-city.json
├── powershell/
│   └── profile.ps1
├── starship/                           (empty)
└── tools/
    └── validate-night-city.ps1
```

### Directory and file reference

| Path | Type | Purpose and contents | Edit manually? |
|---|---|---|---|
| `AGENTS.md` | Project instructions | SDD workflow, isolation rules, backup requirements, validation expectations, and completion reporting. | Only to change project workflow rules. |
| `README.md` | Documentation | This guide. | Yes, to keep usage documentation current. |
| `PRD.md`, `SPEC.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md` | Design specifications | Phase 2 product, technical, architecture, and milestone plans. They are historical planning documents; several status lines still say "awaiting approval" even though implementation and integration occurred later. Use the validation and integration reports for actual state. | Carefully; keep as design history unless a new specification revision is intended. |
| `LICENSE` | Legal | MIT + No Capture License (MITNC-1.1), Copyright (c) 2026 afandilham. Source-available, not OSI open source. | Do not edit without a licensing decision. |
| `herdr/themes/night-city.json` | Source configuration | Herdr theme: top-level background/foreground/selection/cursor, 16 ANSI colours, and named surface/status tokens. | Yes in the repository, then validate and copy to the active Herdr home. |
| `herdr/layouts/night-city.json` | Source configuration | Herdr window layout: sidebar, spaces/agents, tabs, terminal pane style, fonts, title, theme reference, preview reference. Uses theme colour names, not raw hex. | Yes in the repository, then validate and copy. Most values are pinned by the validator. |
| `herdr/layouts/night-city.svg` | Asset / preview | Hand-authored layout-picker preview. No scripts, external references, embedded fonts, or images. | Yes, if the layout visual changes; keep it valid and palette-only. |
| `herdr/mods/night-city-tabs/` | Custom Herdr mod | Clone of shipped `tabs` (0.1.21) adding the `Tokens` panel button; contains `main.js`, `mod.json`, and window-control SVGs. | Yes in the repository, validate with `herdr-app check`, then copy to the active Herdr mods directory. |
| `herdr/mods/token-usage/` | Custom Herdr mod | Since v1.2.x: Token Usage dashboard (`main.js`, `collect.js`, `mod.json`, `icon.svg`, JS config/types). `collect.js` reads OpenCode's SQLite store read-only for display and supports `--clear` for usage-only clearing; includes `--self-test`. | Yes in the repository, validate with `herdr-app check` and collector self-test, then copy to the active Herdr mods directory. |
| `opencode/themes/night-city.json` | Source configuration | OpenCode 2.6.7 V2 theme (`base` token tree + `dark` hue palette). | Yes in the repository, then validate and copy. |
| `opencode/plugins/night-city-activity/activity.ts` | Source code | Pure state machine, `INDICATORS` table, options normalizer, tool-name mapping, and test-command heuristic. No runtime imports. | Yes in the repository, then rerun tests and copy to the active plugin directory. |
| `opencode/plugins/night-city-activity/tui.tsx` | Source code | OpenCode TUI plugin entry using `Plugin.define`, `ctx.data.listen`, the timer, and the `prompt.footer.status` slot. | Yes in the repository, then copy to the active plugin directory. |
| `opencode/plugins/night-city-activity/activity.test.ts` | Test | Assert-based Bun self-check (13 checks) for palette values, options, tool mapping, state transitions, cancellation, idle safety, and session isolation. Not copied to the active plugin directory. | Yes, when changing state-machine behaviour. |
| `powershell/profile.ps1` | Source configuration | Pure PowerShell 5.1 two-line prompt; no Starship code. | Yes in the repository, then validate and copy to the active profile path. |
| `starship/` | Empty directory | No Starship implementation exists. | Do not treat as an active feature. |
| `tools/validate-night-city.ps1` | Validation script | Read-only, zero-dependency PowerShell 5.1 validator and `-SelfTest`. Never modifies files or calls network/exec. | Yes, when palette/schema checks must change; rerun `-SelfTest`. |
| `docs/DISCOVERY.md` | Documentation | Phase 1 environment and API discovery. | Reference only. |
| `docs/DESIGN_SYSTEM.md`, `docs/API_CONTRACTS.md`, `docs/ACCEPTANCE_CRITERIA.md`, `docs/TEST_PLAN.md` | Documentation | Normative design system, verified API/configuration contracts, acceptance criteria, and test plan. | Update through specification changes. |
| `docs/PROTOTYPE_NOTES.md`, `docs/M1_REVIEW.md` ... `docs/M8_IMPLEMENTATION_REPORT.md` | Documentation | Milestone authoring, review, and implementation records. | Reference/history only. |
| `docs/VALIDATION_REPORT.md`, `docs/FINAL_VALIDATION_REPORT.md`, `docs/FINAL_AUDIT.md` | Documentation | v1.0 validation, final status, and audit records, including unresolved/partial items. | Reference only. |
| `docs/INTEGRATION_LOG.md` | Documentation | Backup details, integrated file hashes, protected-file comparisons, rollback procedures, and v1.1/v1.2.x integration records (including Token Usage and Clear Token Usage). | Append when a new integration occurs. |
| `docs/V1_1_ACTIVITY_INDICATORS.md` | Documentation | v1.1 guide: full state table, options, installation, backup/rollback, modified files, and limitations. | Update with v1.1 behaviour changes. |
| `docs/V1_1_VALIDATION_REPORT.md` | Documentation | v1.1 isolated live validation results, option validation, limitations, and rollback. | Reference only. |
| `docs/evidence/*.png` | Evidence asset | 48 v1.0 screenshots of Herdr, OpenCode theme, prompt, responsive matrix, and integration. | Do not edit. |
| `docs/evidence/v1.1/` | Evidence | 17 PNGs, two raw capture logs, and `README.md` mapping each image to the observed indicator. | Do not edit existing evidence; add new evidence only for new validation. |
| `${NIGHT_CITY_BACKUP_DIR}/20261229-152936/` | Backup | v1.0 integration backup: manifest, Herdr 590-file baseline hash list, OpenCode protected-file baseline, staged source hashes. All six targets were absent, so no target copies exist. | Do not edit or delete. |
| `${NIGHT_CITY_BACKUP_DIR}/20261229-163800/` | Backup | Initial v1.1 pre-change capture: flat `cli.json.bak`, manifest, protected baseline hashes, source hashes. Retained for history. | Do not edit or delete. |
| `${NIGHT_CITY_BACKUP_DIR}/20261230-171113/` | Backup | Path-preserving primary v1.1 backup of pre-v1.1 `cli.json`, with `SHA256SUMS.txt` and manifest. | Do not edit or delete. |

---

## E. Prerequisites

### Mandatory for the relevant component

| Requirement | Version / detail | Needed for |
|---|---|---|
| Windows 11 | Verified reference environment | Whole project; no other platform is supported |
| Herdr Desktop (`herdr-app`) | 0.1.21 | Herdr theme and layout |
| herdr-core (`hc`) | 0.1.23 | Herdr terminals/agents; installed with/alongside Herdr |
| OpenCode | 2.6.7 | OpenCode theme and `night-city-activity` plugin. The plugin uses the verified V2 TUI contract; other versions are not validated. |
| Windows PowerShell | 5.1 (`powershell.exe`) | Prompt profile and validator. PowerShell 7 is not required and not targeted. |
| PowerShell execution policy | Ability to run the validator with `-ExecutionPolicy Bypass` (or an equivalent allowed policy) | Running the validator and self-test |
| Unicode-capable terminal | ANSI/VT colour support | Herdr/OpenCode and PowerShell prompt rendering. Herdr and Windows Terminal on the reference machine were verified; arbitrary terminals were not. |

### Optional

| Requirement | Version / detail | Needed for |
|---|---|---|
| Git | 2.50.1 verified | Branch and dirty-state context in the PowerShell prompt. Without Git the prompt still renders, just without Git context. |
| Bun | 1.3.11 verified | Running `activity.test.ts`. Not needed at OpenCode runtime; OpenCode resolves `@opencode/plugin/tui` and `solid-js` itself. |
| Windows Terminal | 1.23 verified | Alternative host for PowerShell or other terminals; not required. |
| Nerd Fonts | Not required | NIGHT CITY adds no icon font or custom font files. |
| Starship | Not installed | **Not used** by the current implementation. |

### Path variables used in this documentation

Configuration directories vary by machine and installation. This README uses these placeholders instead of hard-coded user paths:

| Variable | Purpose |
|---|---|
| `${NIGHT_CITY_WORKSPACE}` | Project workspace (the repository root) |
| `${HERDR_CONFIG_DIR}` | Active Herdr configuration directory (the Herdr app home) |
| `${OPENCODE_CONFIG_DIR}` | Active OpenCode configuration directory |
| `${POWERSHELL_CONFIG_DIR}` | PowerShell configuration directory (contains `Microsoft.PowerShell_profile.ps1`) |
| `${STARSHIP_CONFIG_DIR}` | Starship configuration directory, only if you manage Starship separately; the current implementation does not use Starship |
| `${NIGHT_CITY_BACKUP_DIR}` | Backup storage directory (the examples use the workspace-local `backups` folder) |

Auxiliary placeholders in historical and validation notes refer to application-owned locations whose paths you should resolve on your own machine: `${HERDR_APP_INSTALL_DIR}`, `${HERDR_CORE_INSTALL_DIR}`, `${HERDR_CORE_DATA_DIR}`, `${OPENCODE_DATA_DIR}`, `${OPENCODE_CACHE_DIR}`, `${OPENCODE_STATE_DIR}`, and `${POWERSHELL7_CONFIG_DIR}` (PowerShell 7, not the Windows PowerShell 5.1 target). No default paths are assumed for these locations.

### How to identify your actual application configuration paths

Run these commands in Windows PowerShell 5.1 from your repository root and adjust any value that does not match your environment:

```powershell
$NIGHT_CITY_WORKSPACE  = (Get-Location).Path
$POWERSHELL_CONFIG_DIR = Split-Path -Parent $PROFILE
$OPENCODE_CONFIG_DIR   = ((opencode debug paths | Where-Object { $_ -match '^config\s' }) -replace '^config\s+', '').Trim()

# If HERDR_APP_HOME is set, Herdr uses it; otherwise use the Home path printed by `herdr-app --help`.
$HERDR_CONFIG_DIR = if ($env:HERDR_APP_HOME) {
    $env:HERDR_APP_HOME
} else {
    Read-Host 'Enter the Herdr Home path reported by: herdr-app --help'
}

$NIGHT_CITY_BACKUP_DIR = Join-Path $NIGHT_CITY_WORKSPACE 'backups'

# Optional: only if you manage Starship separately. NIGHT CITY does not use Starship.
# $STARSHIP_CONFIG_DIR = Read-Host 'Enter your Starship configuration directory'
```

- **PowerShell:** `$PROFILE` in a Windows PowerShell 5.1 session returns the profile file path; `${POWERSHELL_CONFIG_DIR}` is its parent directory. Do not use PowerShell 7's `$PROFILE` path for this project.
- **OpenCode:** `opencode debug paths` prints the resolved `config`, `data`, `cache`, `state`, and other locations. Use the `config` path for `${OPENCODE_CONFIG_DIR}`.
- **Herdr:** `herdr-app --help` prints its Home; `HERDR_APP_HOME` selects another app home. The app home is the directory containing `layouts/`, `themes/`, and `keys.json`.
- **Backups:** choose the storage location for `${NIGHT_CITY_BACKUP_DIR}`. `backups/` inside `${NIGHT_CITY_WORKSPACE}` is the repository convention used by the examples.

Keep machine-specific resolved values out of committed documentation and Git. If you need a local-only record, use an untracked local file rather than editing these docs.

### Fonts and icons

- Herdr layout requests **JetBrains Mono** for terminals and **Geist** for UI. These are bundled with Herdr according to the verified Herdr documentation; no font files are installed by this repository. If a font is unavailable, Herdr falls back to its JetBrains Mono default.
- No Nerd Fonts are required. Herdr's shipped mods draw their own icons with bundled/font assets.
- OpenCode indicators use Unicode symbols (`◈ ◇ ◆ ⌕ ⌘ ⊞ ⚙ ▰ ✓ ⚠ ✕`). If the terminal font cannot display them, set `"ascii": true` in the plugin options.
- The PowerShell prompt uses `❯` (U+276F) and `✗` (U+2717) generated with `[char]` codes. It has no ASCII fallback; use a Unicode-capable font/terminal if these glyphs are missing.

### Dependencies

No package installation is required for the repository itself. The validator is pure PowerShell 5.1 with zero external modules. The OpenCode plugin has no NIGHT CITY-installed dependencies; its imports resolve inside the verified OpenCode 2.6.7 runtime.

---

## F. Installation and Deployment

There is **no install, deployment, or backup script** in the repository. The steps below are the manual procedure verified during integration. Run them from the repository root in Windows PowerShell 5.1 after resolving the path variables in [How to identify your actual application configuration paths](#how-to-identify-your-actual-application-configuration-paths). No administrator rights are needed.

The examples below use short local aliases derived from the standardized variables:

```powershell
Set-Location ${NIGHT_CITY_WORKSPACE}
$repo = ${NIGHT_CITY_WORKSPACE}
$hr   = ${HERDR_CONFIG_DIR}
$oc   = ${OPENCODE_CONFIG_DIR}
$ps   = ${POWERSHELL_CONFIG_DIR}
$bk   = ${NIGHT_CITY_BACKUP_DIR}
```

### 1. Prepare the environment

Confirm versions and available commands:

```powershell
$PSVersionTable.PSVersion          # expect 5.1.x
Get-Command powershell.exe, git, opencode, herdr-app
opencode --version                  # expect opencode v2.6.7
& herdr-app status                  # expect JSON with "errors": []
```

If Herdr is not running, `herdr-app status` cannot report live state. Start Herdr first.

### 2. Install required applications

Install Herdr Desktop 0.1.21 (with herdr-core 0.1.23) and OpenCode 2.6.7 from their normal upstream installers. Do not install Starship for NIGHT CITY; it is not used. Bun is optional and only needed to run the self-check.

### 3. Prepare fonts and assets

Nothing to install. Herdr supplies JetBrains Mono and Geist and falls back as described in [Prerequisites](#e-prerequisites). The preview SVG is copied with the Herdr layout; no image or icon package is needed.

### 4. Identify active configuration paths

| Component | Active destination |
|---|---|
| Herdr theme | `${HERDR_CONFIG_DIR}\themes\night-city.json` |
| Herdr layout | `${HERDR_CONFIG_DIR}\layouts\night-city.json` |
| Herdr preview | `${HERDR_CONFIG_DIR}\layouts\night-city.svg` |
| OpenCode theme | `${OPENCODE_CONFIG_DIR}\themes\night-city.json` |
| OpenCode plugin | `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\activity.ts` and `tui.tsx` |
| OpenCode selector/options | `${OPENCODE_CONFIG_DIR}\cli.json` |
| PowerShell profile | `${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1` |
| Starship | Not applicable; no file is deployed |

Use `$PROFILE` in a Windows PowerShell 5.1 session to confirm the profile path. Use `opencode debug paths` to inspect OpenCode's resolved paths. Use `herdr-app --help` (and `HERDR_APP_HOME`, if set) to confirm the Herdr app home. The table above is relative to those resolved directories, not a fixed per-user layout.

### 5. Create backups before deployment

Before copying any file, follow [Backup Strategy](#h-backup-strategy) to create `${NIGHT_CITY_BACKUP_DIR}\<YYYYMMDD-HHMMSS>\`. If a destination already exists, back it up first and compare it with the source. All NIGHT CITY targets were absent on the reference machine before v1.0/v1.1 integration, except `cli.json`, which was backed up before v1.1. **Never overwrite an existing different file without a backup and a merge decision.**

### 6. Apply Herdr configuration

These are new personal files; they do not replace shipped layouts or mods.

```powershell
New-Item -ItemType Directory -Path (Join-Path $hr 'themes')  -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $hr 'layouts') -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $hr 'mods\night-city-tabs') -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $hr 'mods\token-usage') -Force | Out-Null

Copy-Item -LiteralPath (Join-Path $repo 'herdr\themes\night-city.json')  -Destination (Join-Path $hr 'themes\night-city.json')
Copy-Item -LiteralPath (Join-Path $repo 'herdr\layouts\night-city.json') -Destination (Join-Path $hr 'layouts\night-city.json')
Copy-Item -LiteralPath (Join-Path $repo 'herdr\layouts\night-city.svg')  -Destination (Join-Path $hr 'layouts\night-city.svg')
Copy-Item -Path (Join-Path $repo 'herdr\mods\night-city-tabs\*') -Destination (Join-Path $hr 'mods\night-city-tabs')
Copy-Item -Path (Join-Path $repo 'herdr\mods\token-usage\*') -Destination (Join-Path $hr 'mods\token-usage')
```

`Copy-Item` replaces an existing file at the destination. If any destination already exists with content that differs, stop: back it up and merge deliberately rather than running the copy. Do not edit `layouts/agent-usage.json`, `mods/agent-usage*`, `keys.json`, `settings.json`, `shared.json`, `view.json`, or Herdr's shipped files.

Activate the layout manually when ready:

```powershell
& herdr-app do layout.switch --name night-city
& herdr-app status
```

`herdr-app status` should report `"layout": "night-city"` and `"errors": []`. Switch back to an existing layout with `& herdr-app do layout.switch --name agent-usage` (or your own layout name).

### 7. Apply OpenCode configuration

**Theme and plugin copies:**

```powershell
New-Item -ItemType Directory -Path (Join-Path $oc 'themes') -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $oc 'plugins\night-city-activity') -Force | Out-Null

Copy-Item -LiteralPath (Join-Path $repo 'opencode\themes\night-city.json') -Destination (Join-Path $oc 'themes\night-city.json')
Copy-Item -LiteralPath (Join-Path $repo 'opencode\plugins\night-city-activity\activity.ts') -Destination (Join-Path $oc 'plugins\night-city-activity\activity.ts')
Copy-Item -LiteralPath (Join-Path $repo 'opencode\plugins\night-city-activity\tui.tsx')    -Destination (Join-Path $oc 'plugins\night-city-activity\tui.tsx')
```

Do not copy `activity.test.ts` to the active plugin directory; it is a repository test. Do not modify `opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `package-lock.json`, `bun.lock`, providers/models, or existing plugins.

**Selector and plugin options - merge, do not blindly replace.** OpenCode 2.6.7 reads the theme selector and plugin options from `${OPENCODE_CONFIG_DIR}\cli.json`. If `cli.json` does not exist, create it with this content (the active file uses LF and UTF-8 without BOM):

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "theme": {
    "name": "night-city",
    "mode": "dark"
  },
  "plugins": [
    {
      "package": "./plugins/night-city-activity",
      "options": {
        "animation": true,
        "intervalMs": 160
      }
    }
  ]
}
```

If `cli.json` already exists:

- Preserve its existing `$schema`, theme selection, and other keys unless you intentionally want to change them.
- Add or merge the `theme` object for NIGHT CITY only if you want this theme.
- Preserve any existing entries in `plugins` and append the `night-city-activity` entry. Do not remove the existing `ponytail` entry or other user plugins.
- Do not replace the entire file with the snippet above unless you have verified it contains nothing else you need.

The plugin directory is auto-discovered even without the `plugins` entry; the `cli.json` entry supplies the `options` and does not double-load the plugin. Keep `$schema` and `theme` when adding options.

### 8. Apply PowerShell configuration

```powershell
New-Item -ItemType Directory -Path $ps -Force | Out-Null
$profilePath = Join-Path $ps 'Microsoft.PowerShell_profile.ps1'
if (Test-Path -LiteralPath $profilePath) {
    throw "Existing profile found at $profilePath. Back it up and merge manually; do not overwrite."
}
Copy-Item -LiteralPath (Join-Path $repo 'powershell\profile.ps1') -Destination $profilePath
```

The profile defines `global:prompt`; copying it over an existing profile would replace that profile's `prompt` and any other startup code. If a profile exists, back it up and merge only the NIGHT CITY prompt function (or leave the existing prompt in place). On the reference machine the profile was absent before integration.

### 9. Apply Starship configuration

**Not applicable to the current implementation.** Starship is not installed, no `starship/starship.toml` exists, and no Starship initialization is present in the profile. Do not create a Starship config for this version of NIGHT CITY. See [Limitations](#l-limitations).

### 10. Restart affected applications

- **Herdr:** selecting the `night-city` layout with `herdr-app do layout.switch --name night-city` loads the copied layout/theme. If Herdr was started before the files were copied and does not pick them up, restart the Herdr window. Running terminals belong to herdr-core and persist across a window close.
- **OpenCode:** a TUI process that started before the files/`cli.json` existed keeps its previous theme and plugin set. Close and restart the OpenCode TUI, or open a new TUI after copying. `opencode reload` reloads configuration, but a restart/new TUI is the reliable way to load the local plugin and theme together.
- **PowerShell:** open a **new** `powershell.exe` session or tab; existing sessions do not reload the profile.

### 11. Confirm successful installation

Run the checks from the repository root and inspect the running applications:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1 -SelfTest
bun run opencode\plugins\night-city-activity\activity.test.ts

opencode --version
opencode debug config
opencode plugin list

& herdr-app status
```

Expected results on the verified environment:

| Check | Expected / verified result |
|---|---|
| Validator | `VALIDATION PASSED`, exit 0 (27 PASS / 0 FAIL on the current repo) |
| Validator self-test | `SELFTEST PASSED`, exit 0 (35 PASS / 0 FAIL) |
| Activity self-check | `13 checks passed` |
| `opencode --version` | `opencode v2.6.7` |
| `opencode debug config` | Loads without error/failed/invalid lines; existing config documents still present |
| `opencode plugin list` | Lists local `night-city-activity` and existing `ponytail 5.3.3` |
| `herdr-app status` | `"errors": []`; layout is whichever layout you selected |
| New `powershell.exe` | Two-line prompt with cyan directory, optional Git text, and yellow `❯`; no startup errors |

If an immediate `opencode plugin list` right after `opencode reload` is empty, that transient was observed once during v1.0 validation; wait a couple of seconds and run it again. A fresh TUI is still the reliable check for theme and plugin behaviour.

### Configuration merging versus replacement

| Target | Rule |
|---|---|
| New Herdr theme/layout/SVG | Copy only if absent. If present and different, back up and merge/decide manually. |
| New OpenCode theme and plugin files | Copy only if absent. If present and different, back up and merge/decide manually. |
| OpenCode `cli.json` | **Merge** keys: preserve existing theme/options/plugins and add only the NIGHT CITY theme selector and plugin entry/options. |
| PowerShell profile | Replace only when absent. If present, back up and merge the `global:prompt` function manually. |
| OpenCode `opencode.json(c)`, `tui.json`, package/lock files | Do not edit for NIGHT CITY. |
| Herdr shipped files and user keys/settings/layouts | Do not edit. |

---

## G. Configuration Management

### Three separate locations

| Concept | Location | Purpose | Loaded at runtime? |
|---|---|---|---|
| **Source configurations** | Repository folders `herdr/`, `opencode/`, `powershell/` | Authoring and validation source of truth. | No. Runtime paths do not point back into the repository. |
| **Active configurations** | `${HERDR_CONFIG_DIR}\`, `${OPENCODE_CONFIG_DIR}\`, `${POWERSHELL_CONFIG_DIR}\` | Byte copies (plus active-only `cli.json`) loaded by installed applications. | Yes. |
| **Timestamped backups** | `${NIGHT_CITY_BACKUP_DIR}\<YYYYMMDD-HHMMSS>\` | Recovery copies/manifests of pre-change active files. | No. Never use backups as an installation source unless restoring. |

Do not edit active files as your primary workflow unless you also update the repository source; otherwise the next validation/copy will diverge. `cli.json` is the exception: it is an active application configuration with no repository source file.

### How each application loads NIGHT CITY configuration

| Component | Source | Active path | Load / activation |
|---|---|---|---|
| Herdr theme | `herdr/themes/night-city.json` | `${HERDR_CONFIG_DIR}\themes\night-city.json` | Layout root `"theme": "night-city"` selects the theme; matching names scope it to the layout. |
| Herdr layout/preview | `herdr/layouts/night-city.json`, `night-city.svg` | `${HERDR_CONFIG_DIR}\layouts\` | Manual layout selection via picker or `herdr-app do layout.switch --name night-city`; preview is referenced by `"preview": "layouts/night-city.svg"`. |
| OpenCode theme | `opencode/themes/night-city.json` | `${OPENCODE_CONFIG_DIR}\themes\night-city.json` | Selected by `theme: { "name": "night-city", "mode": "dark" }` in `cli.json`. |
| OpenCode plugin | `opencode/plugins/night-city-activity/{activity.ts,tui.tsx}` | `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\` | Auto-discovered from the global `plugins/` directory; options come from `cli.json` `plugins[].options`. |
| OpenCode selector/options | No repo file; generated/merged active config | `${OPENCODE_CONFIG_DIR}\cli.json` | Read by OpenCode 2.6.7 at startup/reload. |
| PowerShell prompt | `powershell/profile.ps1` | `${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1` | Windows PowerShell 5.1 sources the profile at each interactive session start. |
| Validator | `tools/validate-night-city.ps1` | Repository only | Run manually; never installed or active. |

### Safe customization

| What | Where | How |
|---|---|---|
| OpenCode animation on/off | Active `cli.json` plugin options (and optionally a documented source copy) | Set `"animation": false` to stop the Thinking frame cycle. No timer is created while false. |
| OpenCode Thinking speed | `cli.json` plugin options | Set `"intervalMs"`; values are clamped to 60-5000 ms, invalid values fall back to 160. The current active value is 160. |
| OpenCode ASCII fallback | `cli.json` plugin options | Add `"ascii": true`. Example options: `{ "animation": true, "intervalMs": 160, "ascii": true }`. |
| Indicator glyphs, labels, colours | `opencode/plugins/night-city-activity/activity.ts` `INDICATORS` table | Edit the staged source, keep colours to existing NIGHT CITY palette hexes (the validator rejects unknown hexes), validate/test, copy `activity.ts` to the active plugin directory, restart the TUI. There is no theme-JSON option for indicator colours. |
| Thinking frame set | `activity.ts` `frames` / `asciiFrames` | Edit staged source, keep the same palette constraints, validate/test, copy, restart. |
| Herdr colours and surfaces | `herdr/themes/night-city.json` | Edit staged source, validate, copy to active Herdr home. The validator pins the current palette; changing to non-palette hexes requires a deliberate validator palette update. |
| Herdr typography and metrics | `herdr/layouts/night-city.json` fields such as `font`, `font_size`, `font_weight`, `ui_font`, `terminal_padding`, `terminal_line_height`, `terminal_cell_width` | Edit staged source, validate, copy. The current validator pins several values (JetBrains Mono, Geist, size 14); deviations fail validation until the validator expectations are deliberately changed. |
| OpenCode theme colours | `opencode/themes/night-city.json` | Edit staged source using the OpenCode V2 theme schema and NIGHT CITY palette; validate and copy. Do not add invented schema keys. |
| PowerShell prompt glyphs/colours | `powershell/profile.ps1` | Edit shared/repository source, keep PowerShell 5.1 syntax and `[char]` codes for non-ASCII glyphs, validate, copy to the active profile, open a new shell. Validator checks the prompt contract and palette roles. |
| Herdr sidebar width or pane values | `herdr/layouts/night-city.json` | Possible in source, but the validator currently enforces 264 px sidebar, 36 px tabs, and specific pane metrics; change source and validator expectations together if intentionally redesigning. |

Example: disable animation and use ASCII fallback in `${OPENCODE_CONFIG_DIR}\cli.json`:

```json
{
  "package": "./plugins/night-city-activity",
  "options": {
    "animation": false,
    "intervalMs": 160,
    "ascii": true
  }
}
```

Place that object inside the existing `plugins` array, preserving other entries. Restart the OpenCode TUI after changing options.

### Disabling optional visual effects

| Effect | How to disable | Important note |
|---|---|---|
| Thinking animation | Set `"animation": false` in the plugin options. | The indicator remains visible as a static Thinking glyph. |
| Unicode indicator glyphs | Set `"ascii": true` in the plugin options. | Applies to all OpenCode indicator states and frames. |
| OpenCode activity plugin entirely | Restore `cli.json` from its backup (to remove the plugin entry) **and** delete `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\`. Restart the TUI. | Removing only the `plugins` entry from `cli.json` is not enough: the directory is auto-discovered with default options. Removing only the directory while leaving the entry may cause a missing-package error. |
| OpenCode NIGHT CITY theme | Remove the `"theme"` key or set another theme in `cli.json`, and optionally remove `${OPENCODE_CONFIG_DIR}\themes\night-city.json`; restart the TUI. | Keep the `plugins` entry if you still want custom plugin options. |
| Herdr NIGHT CITY layout | Switch to another layout (`herdr-app do layout.switch --name <layout>`); remove the three NIGHT CITY files if you no longer want it listed. | Do not edit `shared.json` directly; switching is the supported operation. |
| PowerShell NIGHT CITY prompt | Restore the previous profile from backup, or remove `Microsoft.PowerShell_profile.ps1` if it was absent before; open a new `powershell.exe`. | The profile defines `global:prompt`; do not delete an existing user profile that contained other startup code without backing it up. |

### Avoiding overwrite of existing settings

- Create a timestamped backup before copying; follow [Backup Strategy](#h-backup-strategy).
- Treat `cli.json` as merge-only. Preserve existing plugin entries (`ponytail` and any others) and theme/provider settings.
- Never overwrite `opencode.json`, `opencode.jsonc`, `tui.json`, package files, `keys.json`, `settings.json`, `shared.json`, `view.json`, or shipped Herdr files for NIGHT CITY.
- A destination that already exists and differs from the repository source is a stop-and-merge case, not a copy case.
- Keep repository paths out of active runtime files; active files are copies, and the repository is not referenced at runtime.

---

## H. Backup Strategy

### Why backups are necessary

NIGHT CITY modifies active user configuration. Backups make every change reversible and preserve existing user work, especially `cli.json`, an existing PowerShell profile, or future themes/layouts. The project also keeps hash baselines so protected files can be checked after integration.

### When backups are created

- Before the first active write in an integration.
- Before any later update/redeployment that changes an active file.
- For an idempotent redeployment of identical bytes, a fresh backup may still be created as an audit checkpoint (as was done for v1.1 on 2026-12-30).
- Backups are created manually. **There is no backup script in the repository**, and applications never create NIGHT CITY backups automatically.

### What must be backed up

Back up **every existing active target file that will be modified or replaced**, preserving its original path. If a target does not exist, record it as absent in the manifest rather than inventing a file.

Current NIGHT CITY targets:

- `${HERDR_CONFIG_DIR}\themes\night-city.json`
- `${HERDR_CONFIG_DIR}\layouts\night-city.json`
- `${HERDR_CONFIG_DIR}\layouts\night-city.svg`
- `${OPENCODE_CONFIG_DIR}\themes\night-city.json`
- `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\activity.ts`
- `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\tui.tsx`
- `${OPENCODE_CONFIG_DIR}\cli.json`
- `${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1`

Do **not** copy OpenCode's `service.json`, `auth.json`, `account.json`, data/cache/state directories, logs, or unrelated user files into backups. NIGHT CITY backups contain only configuration targets and hash manifests, never credentials, API keys, or tokens.

### Naming and structure

- Directory naming: `${NIGHT_CITY_BACKUP_DIR}\<YYYYMMDD-HHMMSS>\` using local time.
- Existing backups use two layouts:
  - **Path-preserving (preferred, newest):** files live under `files\C\Users\<name>\...` mirroring their original absolute path; `SHA256SUMS.txt` and `MANIFEST.txt` sit at the backup root. `${NIGHT_CITY_BACKUP_DIR}\20261230-171113\` is the current example.
  - **Flat capture (older):** `cli.json.bak` at the backup root plus `MANIFEST.txt`, baseline hashes, and source hashes. `${NIGHT_CITY_BACKUP_DIR}\20261229-163800\` is retained as the initial capture.
- `${NIGHT_CITY_BACKUP_DIR}\20261229-152936\` has manifests and baseline hash lists only because every v1.0 target was absent before integration.

### Example path-preserving backup tree

```text
${NIGHT_CITY_BACKUP_DIR}/
└── 20261230-171113/
    ├── MANIFEST.txt
    ├── SHA256SUMS.txt
    └── files/
        └── C/
            └── Users/
                └── <user>/
                    └── .config/
                        └── opencode/
                            └── cli.json
```

The `<user>` segment is the original Windows user name recorded by the path-preserving backup. It is machine-specific and is intentionally not reproduced in documentation; resolve the actual file from the backup's `SHA256SUMS.txt` or `MANIFEST.txt`.

`SHA256SUMS.txt` content:

```text
1E913DB39A201431474B483F95463CF073332BFE7E7EF8893B66565A6461F2D8 *files/C/Users/<user>/.config/opencode/cli.json
```

The file in that backup is the pre-v1.1 `cli.json` (114 bytes), before the `night-city-activity` plugin entry was added. It still contains the NIGHT CITY theme selector. No plugin files were backed up there because the plugin directory did not exist before deployment.

### Backup manifest contents

Each `MANIFEST.txt` records as applicable:

- Backup purpose/scope and creation time.
- Backup directory and repository root (where included).
- Every target and its pre-state (`EXISTS` or `ABSENT`), original absolute path, preserved relative path, original size, and original/backup SHA-256.
- Where original bytes came from when reconstructing a path-preserving backup from an earlier capture.
- Protected files intentionally not modified and absent-before-deploy targets.
- Explicit statement that no credentials/API keys/tokens are included.
- Restore command/steps; references to retained earlier backups.

### Creating a path-preserving backup (example)

Run from the repository root before copying. This copies only targets that exist; record absent targets in `MANIFEST.txt` manually.

```powershell
$targets = @(
    "${HERDR_CONFIG_DIR}\themes\night-city.json",
    "${HERDR_CONFIG_DIR}\layouts\night-city.json",
    "${HERDR_CONFIG_DIR}\layouts\night-city.svg",
    "${OPENCODE_CONFIG_DIR}\themes\night-city.json",
    "${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\activity.ts",
    "${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\tui.tsx",
    "${OPENCODE_CONFIG_DIR}\cli.json",
    "${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1"
)

$stamp  = Get-Date -Format 'yyyyMMdd-HHmmss'
$backup = Join-Path ${NIGHT_CITY_BACKUP_DIR} $stamp
New-Item -ItemType Directory -Path $backup -Force | Out-Null

$sums = foreach ($t in $targets) {
    if (Test-Path -LiteralPath $t) {
        $rel  = 'files/' + $t.Replace(':', '').Replace('\', '/')
        $dest = Join-Path $backup ($rel -replace '/', '\')
        New-Item -ItemType Directory -Path (Split-Path -Parent $dest) -Force | Out-Null
        Copy-Item -LiteralPath $t -Destination $dest
        $hash = (Get-FileHash -LiteralPath $dest -Algorithm SHA256).Hash
        "$hash *$rel"
    }
}
if ($sums) {
    Set-Content -LiteralPath (Join-Path $backup 'SHA256SUMS.txt') -Value $sums -Encoding ascii
} else {
    'No existing targets were found; record them as ABSENT in MANIFEST.txt.'
}
$backup
```

Then create `MANIFEST.txt` in that directory with the fields listed above, including every absent target and a no-credentials statement. The manually maintained manifests under `${NIGHT_CITY_BACKUP_DIR}` are the authoritative examples.

### SHA-256 integrity verification

For a `SHA256SUMS.txt`-style backup, run this from the repository root:

```powershell
$b = Join-Path ${NIGHT_CITY_BACKUP_DIR} '20261230-171113'
$sum = (Get-Content -LiteralPath (Join-Path $b 'SHA256SUMS.txt')).Trim()
$expected, $rel = $sum -split ' \*', 2
$actual = (Get-FileHash -LiteralPath (Join-Path $b ($rel -replace '/', '\')) -Algorithm SHA256).Hash
"expected=$expected"
"actual=$actual"
"match=$($actual -eq $expected)"
```

For flat backups or hash-list-only backups, compare the recorded hash in `MANIFEST.txt`, `baseline-*.txt`, or `source-sha256.txt` with `Get-FileHash -Algorithm SHA256`.

### Existing backups and latest valid backup

| Backup | Created | Contents | Status |
|---|---|---|---|
| `${NIGHT_CITY_BACKUP_DIR}/20261229-152936/` | 2026-12-29 | v1.0 manifest; Herdr 590-file baseline; OpenCode protected-file baseline; staged source hashes. All targets absent pre-integration. | Retained. Use its manifest/source hashes to guide full v1.0 rollback or protected-file checks. |
| `${NIGHT_CITY_BACKUP_DIR}/20261229-163800/` | 2026-12-29 | Initial v1.1 capture: flat `cli.json.bak`, manifest, baseline hashes, source hashes. | Retained, not modified. `cli.json.bak` hash `1E913DB3...` matches the v1.0 selector. |
| `${NIGHT_CITY_BACKUP_DIR}/20261230-171113/` | 2026-12-30 | Path-preserving `cli.json`, `SHA256SUMS.txt`, manifest. | **Latest verified path-preserving backup.** SHA-256 and 114-byte size verified against the original and `SHA256SUMS.txt`. |

To identify the latest valid backup:

1. List directories under `${NIGHT_CITY_BACKUP_DIR}` and take the newest timestamp:

   ```powershell
   Get-ChildItem ${NIGHT_CITY_BACKUP_DIR} -Directory | Sort-Object Name -Descending | Select-Object -ExpandProperty Name
   ```

2. Read its `MANIFEST.txt` to see what it actually covers. A backup may cover only the file changed in that increment, not every NIGHT CITY file.
3. Verify every file using `SHA256SUMS.txt` or the manifest's recorded hash before restoring. Do not rely on directory timestamp alone.

`${NIGHT_CITY_BACKUP_DIR}\20261230-171113\` is the latest valid backup, but it covers only pre-v1.1 `cli.json`; it is not a complete snapshot of all NIGHT CITY files. For full NIGHT CITY removal, combine it with the v1.0 manifest's absent-target list (see [Restore and Rollback](#i-restore-and-rollback)).

---

## I. Restore and Rollback

### 1. Identify the correct backup

| Goal | Use |
|---|---|
| Undo only v1.1 activity indicators/plugin | `${NIGHT_CITY_BACKUP_DIR}\20261230-171113\` (path-preserving `cli.json`) plus deletion of the plugin directory. |
| Undo only the OpenCode theme | Edit/restore `cli.json` to use another/previous theme and remove the theme file if desired. Do not delete the v1.1 backup. |
| Undo only the Herdr layout/theme | Switch away and remove the three Herdr files (they were absent pre-v1.0) or restore backups if they existed before. |
| Undo only the PowerShell prompt | Restore the previous profile from backup, or remove the NIGHT CITY profile if it was absent before. |
| Remove NIGHT CITY entirely (v1.0 + v1.1) | Use `${NIGHT_CITY_BACKUP_DIR}\20261229-152936\MANIFEST.txt` for the absent v1.0 targets and `${NIGHT_CITY_BACKUP_DIR}\20261230-171113\` for `cli.json`; remove `cli.json` and all other NIGHT CITY-created files. |

Never delete, edit, or overwrite the original backup directories during restoration.

### 2. Verify backup integrity

Run the verification block from [SHA-256 integrity verification](#sha-256-integrity-verification). It must print `match=True` before any restore. For the current primary backup:

- Expected/actual SHA-256: `1E913DB39A201431474B483F95463CF073332BFE7E7EF8893B66565A6461F2D8`
- Expected size: 114 bytes
- If verification fails, stop and use another verified backup (the older `cli.json.bak` should have the same hash) rather than restoring corrupted bytes.

### 3. Locate original configuration paths

Use the manifest, not guesswork. The original paths for the current deployment are:

- `${OPENCODE_CONFIG_DIR}\cli.json` (restore target for v1.1 rollback)
- `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\` (created by v1.1; remove for v1.1 rollback)
- The v1.0 targets listed in [What must be backed up](#what-must-be-backed-up).

The path-preserving backup stores the original under `files\C\Users\<name>\...`; the manifest also records the absolute original path.

### 4. Restore individual components

#### OpenCode v1.1 activity indicators only

This restores the original `cli.json` (which retains the NIGHT CITY theme selector) and removes the plugin. Resolve the backup file from `SHA256SUMS.txt`, verify it, then restore:

```powershell
$b = Join-Path ${NIGHT_CITY_BACKUP_DIR} '20261230-171113'
$sum = (Get-Content -LiteralPath (Join-Path $b 'SHA256SUMS.txt') | Where-Object { $_ -match 'cli\.json$' } | Select-Object -First 1).Trim()
$expected, $rel = $sum -split ' \*', 2
$restore = Join-Path $b ($rel -replace '/', '\')
$actual = (Get-FileHash -LiteralPath $restore -Algorithm SHA256).Hash
if ($actual -ne $expected) { throw 'Backup checksum mismatch; do not restore.' }

$target = Join-Path ${OPENCODE_CONFIG_DIR} 'cli.json'
Copy-Item -LiteralPath $restore -Destination $target -Force
Remove-Item -LiteralPath (Join-Path ${OPENCODE_CONFIG_DIR} 'plugins\night-city-activity') -Recurse -Force
```

Run the integrity check first; the commands above refuse to restore if the checksum does not match. The path-preserving backup stores the original file under `files\C\Users\<user>\...`; resolve it from `SHA256SUMS.txt` rather than hard-coding a user name. Then verify OpenCode:

```powershell
opencode debug config
opencode plugin list
```

`night-city-activity` should be gone; existing `ponytail 5.3.3` should remain. Restart the OpenCode TUI to drop the loaded plugin.

#### OpenCode theme only

1. In `${OPENCODE_CONFIG_DIR}\cli.json`, remove the `theme` object or set it to your previous theme. Preserve the `plugins` array if you want the activity plugin/options.
2. Optionally remove `${OPENCODE_CONFIG_DIR}\themes\night-city.json` (only if you do not want to keep it for later).
3. Restart the TUI. Verify with `opencode debug config` and a visual check.

If you restore the whole pre-v1.1 `cli.json`, the theme selector is still NIGHT CITY because it predates v1.1. For a full v1.0 rollback, remove `cli.json` and the theme file as described below.

#### Herdr layout/theme only

1. Switch away from NIGHT CITY first so the running window is not using files you remove:

   ```powershell
   & herdr-app do layout.switch --name agent-usage   # replace with your own existing layout name
   ```

2. If these files were created by NIGHT CITY (they were absent before v1.0), remove them:

   ```powershell
   Remove-Item -LiteralPath (Join-Path ${HERDR_CONFIG_DIR} 'themes\night-city.json') -Force
   Remove-Item -LiteralPath (Join-Path ${HERDR_CONFIG_DIR} 'layouts\night-city.json') -Force
   Remove-Item -LiteralPath (Join-Path ${HERDR_CONFIG_DIR} 'layouts\night-city.svg') -Force
   ```

   If they existed before and have backups, restore those backups instead of deleting them.

3. Check `& herdr-app status` for `"errors": []`. Herdr's emergency reset `ctrl-alt-shift-escape` sets aside the shown layout and `keys.json` and returns to `main`; it is an escape hatch, not the primary rollback, because it changes `keys.json` state.

#### PowerShell prompt only

If no profile existed before NIGHT CITY (the reference machine case):

```powershell
Remove-Item -LiteralPath (Join-Path ${POWERSHELL_CONFIG_DIR} 'Microsoft.PowerShell_profile.ps1') -Force
```

If a profile existed before and was backed up, copy the backup back to that path instead. Do not remove the profile if it contains other user startup code you still need. Open a new `powershell.exe` session to confirm a stock prompt with no startup errors.

#### OpenCode theme file only

Remove `${OPENCODE_CONFIG_DIR}\themes\night-city.json` after changing or removing its selector in `cli.json`. Keep the backup directories intact.

### 5. Restore all components (full NIGHT CITY removal)

This assumes each v1.0 target was absent before NIGHT CITY and has not since been merged with unrelated user code. If a target existed before or has been edited, restore its backup or merge out the NIGHT CITY parts instead of deleting it.

1. Verify `${NIGHT_CITY_BACKUP_DIR}\20261230-171113\` as described above.
2. Switch Herdr away from `night-city` to an existing layout.
3. Remove the v1.1 plugin directory:

   ```powershell
   Remove-Item -LiteralPath (Join-Path ${OPENCODE_CONFIG_DIR} 'plugins\night-city-activity') -Recurse -Force
   ```

   Do not restore `cli.json` for full removal: it was absent before NIGHT CITY v1.0 and is removed with the other v1.0-created files in step 4. Its pre-v1.1 bytes remain preserved in the backup and were already verified.
4. Verify/remove the v1.0-created files after checking that they match NIGHT CITY sources (or after backing up any local edits):

   ```powershell
   $files = @(
       "${HERDR_CONFIG_DIR}\themes\night-city.json",
       "${HERDR_CONFIG_DIR}\layouts\night-city.json",
       "${HERDR_CONFIG_DIR}\layouts\night-city.svg",
       "${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1",
       "${OPENCODE_CONFIG_DIR}\themes\night-city.json",
       "${OPENCODE_CONFIG_DIR}\cli.json"
   )
   foreach ($f in $files) {
       if (Test-Path -LiteralPath $f) {
           # Only remove NIGHT CITY's file here; if you have local edits, back them up or merge instead.
           Remove-Item -LiteralPath $f -Force
       }
   }
   ```

   The v1.1 plugin directory was already removed in step 3. Do not remove `${OPENCODE_CONFIG_DIR}\plugins` itself; it existed before integration (empty). Remove `${POWERSHELL_CONFIG_DIR}` or `${OPENCODE_CONFIG_DIR}\themes` only if they are empty and were created by NIGHT CITY.

5. Leave Herdr's app-managed runtime files alone: `mods/tabs/jsconfig.json`, `mods/tabs/gpui-kit.d.ts`, and `data/*` are generated by gpui-shell/Herdr, not NIGHT CITY targets. Do not remove `agent-usage*`, `keys.json`, `settings.json`, `shared.json`, or `view.json`.
6. Continue to restart and verification below.

### 6. Restart affected applications

| Application | Action |
|---|---|
| Herdr | If you only switched layout, no restart is required. If you removed/replaced files and status still shows an error, restart the Herdr window. Running terminals persist in herdr-core. |
| OpenCode | Restart the TUI (or `opencode reload` for config, followed by a fresh TUI check). Confirm `opencode debug config` and `opencode plugin list`. |
| PowerShell | Open a new `powershell.exe` session. Existing sessions keep the old prompt function until restarted. |

### 7. Confirm the previous configuration works

```powershell
& herdr-app status                 # expect "errors": [] and a non-NIGHT-CITY layout if removed
opencode debug config              # expect no error/failed/invalid lines
opencode plugin list               # expect no night-city-activity; ponytail 5.3.3 still present
opencode reload                    # optional; expect configuration reloaded (retry plugin list after ~2 s if transiently empty)
```

Also open a new `powershell.exe` and confirm the stock or previous prompt loads without errors, and visually confirm OpenCode's previous theme if the theme was removed. Recompute protected-file hashes against `${NIGHT_CITY_BACKUP_DIR}\20261229-152936\baseline-opencode-protected-sha256.txt` if you need to prove those files stayed untouched.

### Recovery when an application misbehaves

| Problem | Recovery |
|---|---|
| **Herdr fails to start or shows layout/theme errors** | Do not edit shipped files. Switch to an existing layout (or use `ctrl-alt-shift-escape` only as an emergency reset), remove/restore the three NIGHT CITY Herdr files from the backup as appropriate, check `herdr-app status` for `errors: []`, and if needed remove the invalid `themes\night-city.json` or `layouts\night-city.json`. `*.error` files under the active Herdr home indicate Herdr wrote an error; read them and roll back the target. |
| **OpenCode fails to load its theme or configuration** | Restore `cli.json` from the verified backup (or remove the theme object and plugin entry), remove `themes\night-city.json` and/or the plugin directory if they are implicated, then run `opencode debug config` and `opencode plugin list`. Use `opencode reload` and a fresh TUI. Do not edit `opencode.json(c)` or `tui.json` to work around it. |
| **PowerShell startup fails** | Launch `powershell.exe -NoProfile` to confirm PowerShell itself is healthy. Then remove or restore `${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1` from backup (it was absent before NIGHT CITY), and start a normal `powershell.exe`. If another profile contains user code, restore its backup rather than deleting it. |
| **Starship prompt does not render correctly** | Not applicable to NIGHT CITY: Starship is not installed and NIGHT CITY ships no `starship.toml` or Starship init lines. If you separately added Starship outside NIGHT CITY, remove your `${STARSHIP_CONFIG_DIR}\starship.toml` or restore your own backup, and remove Starship init lines from your PowerShell profile. NIGHT CITY's pure PowerShell prompt does not depend on Starship. |
| **OpenCode activity indicator missing after restore** | That is expected after v1.1 rollback. To re-enable, copy the plugin files back, add/merge the plugin entry in `cli.json`, and restart the TUI. |

---

## J. Updating NIGHT CITY

There is no automated updater. The safe manual workflow is:

1. **Preserve the current working configuration.** Confirm current active files and hashes, and note which layout/theme is in use. Keep the working active setup untouched until the new source is validated.
2. **Back up affected active files.** Create a new `${NIGHT_CITY_BACKUP_DIR}\<YYYYMMDD-HHMMSS>\` using the path-preserving layout from [Backup Strategy](#h-backup-strategy). Back up every existing target you are about to change; record absent targets in the manifest. Never reuse or delete an older backup as part of the update.
3. **Update source configurations in the repository only.** Edit `herdr/`, `opencode/`, or `powershell/`; update documentation if behaviour/options change. Do not copy unvalidated edits to active paths yet.
4. **Validate before applying.** Run:

   ```powershell
   powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1
   powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1 -SelfTest
   bun run opencode\plugins\night-city-activity\activity.test.ts   # when the plugin/state machine changes
   node --no-warnings herdr\mods\token-usage\collect.js --self-test   # when token usage collector changes
   herdr-app check herdr\mods\token-usage                            # custom Herdr mod check
   ```

   Add/extend self-checks for changed state-machine or parser logic. A validator failure is a stop; do not copy failing files to active paths.
5. **Apply only relevant changes.** Copy only changed source files to active paths (all files for a clean install); for `cli.json`, merge only needed option/theme changes and preserve existing user entries. Confirm active hashes match the intended staged files. Avoid redeploying unrelated files just because they are in the repository.
6. **Perform essential checks.** Run `opencode debug config`, `opencode plugin list`, `herdr-app status`, and open a new PowerShell session. Restart the affected TUI/app, and test the changed behaviour. For plugin changes, isolated live TUI validation is preferable before relying on it.
7. **Restore from backup if necessary.** If a check fails, switch Herdr layout back if needed, restore changed files from the new backup (or delete newly created files if they were absent before), restart, and verify the previous working state. Keep the backup.

### Version history without coupling backups to configuration

- Track source changes in Git (commits/tags) or the milestone/documentation history; backups are recovery artifacts, not versions.
- The active application configuration should never contain a path to the repository or to a backup directory.
- Backups stay in `${NIGHT_CITY_BACKUP_DIR}` as independent timestamped directories. They are never loaded at runtime and must not be edited to "fix" an installation.
- The project keeps historical backups (for example `20261229-152936`, `20261229-163800`, `20261230-171113`) rather than deleting them when a newer one is created. Use manifests and SHA-256 hashes to identify what each one covers.

---

## K. Troubleshooting

| Symptom | Likely cause | Diagnostic command or procedure | Recommended solution |
|---|---|---|---|
| Indicator glyphs show as boxes/question marks (tofu) | Terminal/font lacks the Unicode symbols or the terminal does not render them | Look at the OpenCode footer; inspect with a different font/terminal; try ASCII mode | Set `"ascii": true` in the plugin options in `cli.json`, restart the TUI. If a prompt glyph is missing, use a Unicode-capable terminal/font (Herdr or Windows Terminal verified). |
| OpenCode activity indicator does not appear at all | TUI predates the plugin/config; plugin files missing; plugin entry/options malformed; not in a session with an active execution | `opencode plugin list`; `opencode debug config`; check `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\{activity.ts,tui.tsx}` and `cli.json`; restart TUI | Restore/copy missing plugin files, merge plugin entry/options into `cli.json`, restart the TUI. Remember removing only the `plugins` entry does not disable or enable options because the directory is auto-discovered. |
| Thinking glyph is static | `animation` is `false`, or the session is not currently Thinking | Inspect plugin options in `cli.json`; confirm the model is actually working; check for Completed/Failed/Warning states | Set `"animation": true`; set a valid `"intervalMs"` (60-5000, default 160). Static glyph in Completed/Failed/Warning is expected. |
| Animation feels too fast/slow | `intervalMs` setting (or default 160) | Inspect `cli.json` options | Change `"intervalMs"` within 60-5000; restart TUI. Values outside range are clamped and invalid values use 160. |
| Running tests shows "Executing tools" instead | Shell command string does not match the documented test-command heuristic | Compare the command with the patterns in `opencode/plugins/night-city-activity/activity.ts` (`npm/pnpm/yarn/bun test`, `pytest`, `jest`, `vitest`, `go/cargo/dotnet test`, `Pester`, etc.) | Use a recognised test command form, or treat "Executing tools" as the honest fallback. Detection is a heuristic, not test-runner integration. |
| Footer remains on Completed or Failed | Terminal states are intentionally retained until the next execution starts | Observe the next prompt/execution; check cancellation/restart | Expected behaviour. Start the next execution; cancellation should clear immediately. If a truly stale in-progress state appears, check for a missing terminal event and restart the TUI. |
| Warning flashes or never appears | Warning is driven only by a real transient `session.retry.scheduled` event and clears on the next work event | Inspect the run log / retry timing; not every run emits it | No action unless retries are persistent; then inspect the provider/network. Free hosted models can emit real retries/quota limits. |
| OpenCode theme not applied | Existing TUI started before `cli.json`/theme existed; `cli.json` is not selected/valid; theme file missing; existing session kept old look | `opencode --version`; `opencode debug config`; check `cli.json` `theme` and `themes\night-city.json`; inspect `opencode debug paths` | Restart the OpenCode TUI (new TUI), keep `theme: { "name": "night-city", "mode": "dark" }`, restore the theme file if missing. Do not put the selector in `opencode.json(c)`; it belongs in `cli.json`. |
| `opencode debug config` shows errors or the app won't load config | Invalid JSON/JSONC, invalid `cli.json`, wrong file placement, or a missing plugin package referenced by `cli.json` | `opencode debug config`; `opencode debug paths`; validate JSON files; check `opencode plugin list`; inspect `cli.json` against its backup | Restore `cli.json` from the verified backup (or remove only the offending `theme`/`plugins` entry), ensure plugin files exist if the plugin entry remains, and rerun `opencode debug config`. Do not modify `opencode.json(c)` or `tui.json` to compensate. |
| `opencode plugin list` is empty right after `opencode reload` | Observed transient reload race during v1.0 validation | Wait about 2 seconds and run `opencode plugin list` again; open a fresh TUI if still missing | Retry; verify active `cli.json` and plugin directory. |
| Herdr layout/theme missing, or `herdr-app status` shows errors / `*.error` files | Files not copied to Herdr app home, invalid JSON, wrong theme/layout name, missing custom mods, or an unexpected/modified file | `herdr-app status`; check `${HERDR_CONFIG_DIR}\themes\night-city.json`, `layouts\night-city.json`, `layouts\night-city.svg`, `mods\night-city-tabs`, `mods\token-usage`; run the repo validator and `herdr-app check` | Copy from repository source to the exact app paths; switch layout with `herdr-app do layout.switch --name night-city`; if invalid, switch back to an existing layout and restore/remove the NIGHT CITY files. Never edit shipped Herdr files. |
| Token Usage panel shows no data or errors | `opencode.db` missing/unsupported schema, no Node/Bun runtime, or collector failed | `node --no-warnings herdr\mods\token-usage\collect.js ~/.local/share/opencode/opencode.db`; check footer/error text in panel; `herdr-app check` on the active mod | Use OpenCode 2.6.7 with `session_v2`/`session_message` tables; ensure Node or Bun is on PATH; copy current mod files to `${HERDR_CONFIG_DIR}\mods\token-usage`; Refresh or reopen the panel. |
| Herdr sidebar/tab/pane changes do not show | Files edited only in the repository; wrong app home; layout not activated | Check active file hashes vs repository source; `herdr-app status`; check title is `NIGHT CITY` in Settings | Copy staged files to `${HERDR_CONFIG_DIR}\...`, then select the layout. Repository paths are not read at runtime. |
| Single pane has no frame/header | Expected with Herdr default `lone:false`; header/frame appears for split tabs | Split the pane (`pane.split`) or compare with evidence screenshots; check layout still has default `lone` | Not a bug; documented Herdr behaviour. Do not change `lone` unless intentionally deviating from NIGHT CITY v1.0. |
| PowerShell prompt is stock / changes do not appear | Profile copied to wrong path (`${POWERSHELL7_CONFIG_DIR}` instead of `${POWERSHELL_CONFIG_DIR}`), wrong file name, or existing shell not restarted | In Windows PowerShell 5.1 run `$PROFILE`; check `Test-Path $PROFILE` and file content | Copy `powershell\profile.ps1` to `${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1`; open a new `powershell.exe`. If a profile existed, merge instead of overwriting. |
| PowerShell prompt startup error | Syntax incompatible with 5.1, partial/corrupt profile, or merge mistake | Launch `powershell.exe -NoProfile` (healthy) vs normal `powershell.exe`; run validator/self-test; inspect profile | Restore/remove `Microsoft.PowerShell_profile.ps1` from backup (or the stock profile if it pre-existed), then reopen PowerShell. Keep profile edits PowerShell 5.1-only. |
| Git text missing in prompt | Current directory is not inside a Git repository, `git` not available, or command failed silently | `Test-Path .git` / inspect ancestor directories; `Get-Command git`; `git -C (Get-Location).Path status --porcelain=v2 --branch` | Expected outside a repository. Install/ensure `git` on PATH for Git context. Check non-repo prompts for no errors. |
| Prompt is slow in large repositories | One local `git status` per prompt is slower in big repos (measured small-repo dirty/clean averages ~62 ms; non-repo ~10.7 ms) | Measure with `Measure-Command { prompt }` in the target repo | Acceptable on the verified environment; use a different prompt if working in very large repositories and latency matters. The profile intentionally avoids network/background work. |
| `starship: command not found` or no Starship prompt | Starship is not installed and is not part of NIGHT CITY | `Get-Command starship`; check `starship/` is empty | No action required. NIGHT CITY uses the pure PowerShell 5.1 prompt. Do not install Starship for this version unless starting a new approved implementation. |
| Changes appear under the wrong user/path | Resolved path variables differ from the actual app directories, or files were copied to the repository instead of active app homes | Re-check `${NIGHT_CITY_WORKSPACE}`, `${HERDR_CONFIG_DIR}`, `${OPENCODE_CONFIG_DIR}`, `${POWERSHELL_CONFIG_DIR}`; `$PROFILE`; `opencode debug paths`; `herdr-app status`; list the target files | Re-resolve the paths as described in [How to identify your actual application configuration paths](#how-to-identify-your-actual-application-configuration-paths) and use [Configuration Management](#g-configuration-management). Repo files are staging only; backups are never active config. |
| Fonts look different or fallback occurs | Herdr-bundled JetBrains Mono/Geist unavailable or overridden; terminal font settings | Inspect layout font fields and Herdr rendering; check terminal font configuration; compare with evidence | Keep layout fonts as bundled, or intentionally change staged layout and validate/copy. No custom fonts are installed by NIGHT CITY. |
| Suspected invalid config or leaked secret | Manual edit, unvalidated copy, or copied non-target data | Run `tools\validate-night-city.ps1` (palette/schema/secret scan); inspect backup contents for only allowed targets | Restore from verified backup, never copy `service.json`/`auth.json`/`account.json`/logs into the repo or backups, and rerun validation. |

For deeper evidence, see [docs/V1_1_VALIDATION_REPORT.md](docs/V1_1_VALIDATION_REPORT.md), [docs/VALIDATION_REPORT.md](docs/VALIDATION_REPORT.md), and [docs/INTEGRATION_LOG.md](docs/INTEGRATION_LOG.md).

---

## L. Limitations

### Platform and backup/install limitations

- **Windows 11 only.** Other operating systems, shells, and terminals were not implemented or validated.
- **No installer, deployment, backup, or update scripts.** Installation, merging, backup creation, and restore are manual. Only the read-only validator is automated.
- **Backups are incremental/target-scoped.** No backup is a full snapshot of all app homes or of all NIGHT CITY files. `${NIGHT_CITY_BACKUP_DIR}/20261229-152936` contains manifests/hashes only because targets were absent; `${NIGHT_CITY_BACKUP_DIR}/20261230-171113` covers only `cli.json`. Full rollback uses the manifests to know what to remove/restore.
- **Backups are not encrypted or access-controlled by the project.** They contain only configuration targets, but they still live in the repository workspace and should be handled as user configuration.
- **Reference display limits.** Exact 1440x900, 1920x1080, and 2560x1440 window tests were display-limited; the largest achieved size was 1554x882. At stock Herdr zoom 3.0 on a 1440-wide window, tab title/terminal text clipped at the viewport edge; layout had no overlap/garbling and reset restored it.
- **Unverified manual interactions in v1.0.** Pointer clicks/drag, pane drag, copy/paste/search shortcuts, some physical keybindings, and the emergency escape hatch were not all exercised during v1.0 validation. Do not treat subjective typing-latency comparison as benchmarked.

### Herdr limitations

- Verified against Herdr Desktop **0.1.21** and herdr-core **0.1.23** only.
- Custom Herdr mods are limited to `night-city-tabs` (clone of shipped `tabs`) and `token-usage`; NIGHT CITY otherwise relies on shipped `spaces`, `agents`, `pane`, and `toast` mods. Styling is bounded by their output and theme tokens, and the tab clone must be kept in sync manually if Herdr updates shipped `tabs`.
- Herdr 0.1.21 applies only root-level look and a shared pane style; there is no per-block/per-pane arbitrary styling and no documented layout breakpoint system. Responsive behaviour is limited to `min`/`max` sizes, the shipped compact rail below 160 px, manual sidebar folding, and app zoom.
- The layout keeps the system title bar and omits blur, shadows, custom titlebar, and custom toast overrides.
- A lone single-pane tab is unframed/headerless with Herdr's default `lone:false`; frames/headers appear on split panes. The preview SVG depicts the framed split-style state, a documented divergence.
- **Agent status is partial/unverified beyond working/idle.** OpenCode 2.6.7 reported `working` and `idle` rows to Herdr. `blocked`, `done`, `unknown`, urgency ordering across multiple agents, and Herdr toast/sound/click-through notifications were **not live-observed** in final validation. v1.0's closeout therefore did not declare complete (`AC-FR-005` partial, `AC-FR-007` unresolved).
- No custom icon/font set is bundled by NIGHT CITY. Herdr's shipped mods and bundled fonts are used; arbitrary font replacement can change glyph rendering.

### OpenCode limitations

- Verified against OpenCode **2.6.7** only. The local plugin uses the verified V2 TUI contract; the legacy/local `@opencode-ai/plugin@1.16.2` type description for V1 `tui` export was not used.
- `opencode.json` and `opencode.jsonc` are both loaded, and their merge precedence is unresolved. NIGHT CITY leaves both untouched; the theme selector and plugin options live only in `cli.json`.
- A pre-existing TUI process must be restarted (or a new TUI started) to load the theme and plugin. The v1.0/v1.1 validations used isolated TUIs; the pre-existing active TUI was intentionally not restarted.
- The plugin shows one footer indicator for the currently displayed session. It tracks state per `sessionID`, but no per-session summary, progress percentage, elapsed timer, or multi-session overview is shown.
- Only real observed TUI event types drive state. No synthetic progress, fake tool mapping, or polling of message parts is used.
- Planning via todo tools (`todowrite`/`todoread`/related names) and several tool-name mappings (`write`, `multiedit`, `patch`, `apply_patch`, `list`, `ls`, `websearch`, `codesearch`, `search`, `bash`, `task`) are unit-tested only; live validation exercised `read`, `edit`, `glob`, `grep`, `shell`, and the real Plan agent. The tested free model exposed no todo tool. `Warning` was observed in live footer polling but no Warning PNG was captured.
- Running-tests detection is a heuristic on the shell command string; it does not inspect test-runner internals. Commands such as `echo pytest` can also match, and custom test command wrappers may not match.
- Indicator colours and labels are fixed in `activity.ts`; there is no theme-JSON animation/indicator schema. Changing colours requires editing source and preserving existing palette hexes. No per-session/per-tool colour options, sound/toast integration, or progress bar exists.
- Top-level OpenCode `animations` does not automatically reach plugin code; use the plugin's own `animation` option.
- Completed and Failed remain visible until the next execution (by design). Warning is transient. Free hosted models can produce retries/quota failures that surface honestly as Warning/Failed.
- CPU usage was not benchmarked. The only timer is a single `setInterval` while a tracked session is Thinking, default 160 ms, configurable 60-5000 ms, cleared on every other state.
- The plugin performs no network or exec calls, but it is runtime code inside OpenCode's plugin context; only the verified 2.6.7 contract was tested.

### PowerShell and Starship limitations

- **Starship is not implemented.** It is not installed, no `starship/starship.toml` exists, and `powershell/profile.ps1` has no Starship initialization or guard. The Starship "Branch A" described in the planning documents is not present.
- The prompt provides only directory, Git branch/dirty state, a failure marker, and the prompt glyph. It does **not** show runtime/language versions, command duration, numeric exit codes, virtual environments, or other prompt modules.
- Git context performs one local `git status` per prompt render inside repositories. Measured averages on small validation repos were about 62 ms for dirty/clean and about 10.7 ms in non-repos; very large repositories may feel slower. No network calls or background jobs are used.
- PowerShell 5.1 only. It avoids PowerShell 7 syntax and uses `[char]` codes for non-ASCII glyphs to keep the staged file ASCII-safe. PowerShell 7 was not validated.
- No PowerShell ASCII fallback is implemented for `❯`/`✗`; a font/terminal that cannot display them may show missing glyphs. VT/ANSI colour support depends on the host terminal (verified in Herdr and Windows Terminal on the reference machine; other hosts untested).
- The staged profile defines `global:prompt`; it is not a merge framework. Existing user profiles need manual merging.

---

## M. Project Documentation

| Document | What it covers |
|---|---|
| [PRD.md](PRD.md) | Product requirements and design rationale. |
| [SPEC.md](SPEC.md) | Technical specification, FR/NFR requirements, and artifact paths. |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System boundaries, component relationships, data flow, and rollback architecture. |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | Milestones M1-M8, gates, file plan, and decisions. |
| [docs/DISCOVERY.md](docs/DISCOVERY.md) | Installed environment and verified API discovery. |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Palette, typography, spacing, contrast, and visual rules. |
| [docs/API_CONTRACTS.md](docs/API_CONTRACTS.md) | Verified Herdr, OpenCode, PowerShell, and plugin contracts; section 12 covers v1.1 TUI events/options. |
| [docs/ACCEPTANCE_CRITERIA.md](docs/ACCEPTANCE_CRITERIA.md) | Acceptance criteria and traceability. |
| [docs/TEST_PLAN.md](docs/TEST_PLAN.md) | Test levels, fixtures, and validation matrix. |
| [docs/INTEGRATION_LOG.md](docs/INTEGRATION_LOG.md) | Integration backups, copied hashes, protected-file comparisons, rollback steps, and v1.1 record. |
| [docs/PROTOTYPE_NOTES.md](docs/PROTOTYPE_NOTES.md) | Prototype/milestone authoring notes. |
| [docs/M1_REVIEW.md](docs/M1_REVIEW.md), [docs/M2_REVIEW.md](docs/M2_REVIEW.md), `docs/M3_IMPLEMENTATION_REPORT.md` through `docs/M8_IMPLEMENTATION_REPORT.md` | Milestone reviews and implementation reports. |
| [docs/VALIDATION_REPORT.md](docs/VALIDATION_REPORT.md) | v1.0 commands, results, evidence map, and limitations. |
| [docs/FINAL_VALIDATION_REPORT.md](docs/FINAL_VALIDATION_REPORT.md) | v1.0 closeout verdict, partial/unverified items, rollback quick reference. |
| [docs/FINAL_AUDIT.md](docs/FINAL_AUDIT.md) | Final audit record. |
| [docs/V1_1_ACTIVITY_INDICATORS.md](docs/V1_1_ACTIVITY_INDICATORS.md) | v1.1 implementation guide: states, options, customization, installation, backup/rollback, modified files, limitations. |
| [docs/V1_1_VALIDATION_REPORT.md](docs/V1_1_VALIDATION_REPORT.md) | v1.1 isolated live validation results, option runs, evidence, and limitations. |
| [docs/evidence/v1.1/README.md](docs/evidence/v1.1/README.md) | v1.1 screenshot/log evidence map and clean-run explanation. |
| [AGENTS.md](AGENTS.md) | Repository workflow and safety rules for contributors. |
| [LICENSE](LICENSE) | MITNC-1.1 license text. |

Deployment, backup, and rollback procedures are documented in this README, [docs/INTEGRATION_LOG.md](docs/INTEGRATION_LOG.md), [docs/V1_1_ACTIVITY_INDICATORS.md](docs/V1_1_ACTIVITY_INDICATORS.md), and [docs/FINAL_VALIDATION_REPORT.md](docs/FINAL_VALIDATION_REPORT.md).

---

## N. License and Credits

### License

This repository is licensed under the **MIT + No Capture License (MITNC-1.1)**, a source-available license (not OSI open source). The complete license text is in [LICENSE](LICENSE); only the copyright holder line was replaced from the official license template, as the license instructs:

```text
MIT + No Capture License (MITNC-1.1)
SPDX-License-Identifier: LicenseRef-MITNC-1.1
Source-Available License (Not OSI Open Source)

Copyright (c) 2026 afandilham
```

The license text comes from the official [the-shop/mitnc](https://github.com/the-shop/mitnc) repository (`v1.1`).

### Credits and third-party notices

- **Visual inspiration:** *Cyberpunk 2077* and Night City. NIGHT CITY is an independent personal configuration project and is not affiliated with, sponsored by, or endorsed by CD Projekt Red or any related rights holder.
- **Applications:** Herdr Desktop, herdr-core, OpenCode, Windows PowerShell, Windows Terminal, Git, Bun, and Starship (not used) are third-party applications with their own licenses and trademarks. They are not bundled in this repository.
- **Fonts:** JetBrains Mono and Geist are named in the Herdr layout and are bundled with Herdr according to the verified Herdr documentation. No font files are redistributed in this repository; their own licenses apply.
- **Assets:** The NIGHT CITY theme files, layout, preview SVG, plugin code, prompt, validator, and documentation were authored for this project. No third-party source files, icon packs, fonts, or sound assets are vendored here.
- **Third-party code and dependencies:** The plugin imports `solid-js` and `@opencode/plugin/tui` from the installed OpenCode runtime; no package manifest, lockfile, vendored dependency, or third-party source is present in this repository. MITNC-1.1 applies only to project-authored work and does not relicense third-party materials; their own licenses continue to apply.

---

*This README describes the verified NIGHT CITY v1.0 + v1.1 implementation. For unresolved validation items and exact evidence, consult the linked reports; they are the source of truth for what was and was not live-verified.*
