# NIGHT CITY — Design System

Status: Phase 2 specification. Values here are normative for all NIGHT CITY artifacts (Herdr theme/layout, OpenCode theme, shell prompt).
Direction: **Night City Neon** — dark industrial surfaces, balanced density, readable terminal first. Accents: yellow (primary), cyan (informational / working), magenta (attention / blocked).

Fact labels: **Verified** = observed in `docs/DISCOVERY.md` or the installed Herdr manual; **Proposed** = a Phase 2 design decision, not yet applied to any active configuration.

## 1. Color Tokens

### 1.1 Core palette (Proposed)

| Token | Hex | Role |
|---|---|---|
| `canvas` | `#07090C` | Deepest layer, behind cards and the gap around panes |
| `background` | `#0B0F14` | Terminal and app background |
| `chrome` | `#0E141B` | Sidebar and tab strip |
| `popover` | `#111922` | Popovers, overlays |
| `surface` | `#121A22` | Cards, panels, inputs |
| `raised` | `#18232E` | Raised controls, headers |
| `hover` | `#1C2A36` | Pointer hover surface |
| `selected` | `#22384A` | Selected row/tab surface |
| `border` | `#263542` | Hairline borders and dividers |
| `input` | `#3A4E5E` | Stronger input / focus-adjacent border |
| `foreground` | `#E6EDF3` | Primary text |
| `muted` | `#9FB0BF` | Secondary text |
| `dim` | `#7C8E9D` | Tertiary text and non-essential metadata |
| `selection` | `#23405A` | Text selection background |
| `cursor` | `#FCE300` | Terminal cursor |
| `accent` | `#FCE300` | Night City yellow: primary accent, focus border, active marker |
| `accent_foreground` | `#0B0F14` | Text on accent |
| `solid` | `#FCE300` | Primary button surface |
| `solid_foreground` | `#0B0F14` | Text on primary button |
| `working` | `#00E5FF` | Agent working (cyan) |
| `blocked` | `#FF2E63` | Agent blocked / needs attention (magenta-red) |
| `done` | `#2EE6A6` | Agent done (green, functional semantic only) |
| `idle` | `#8A9BA8` | Agent idle (neutral) |
| `unknown` | `#7C8E9D` | Agent status unknown |

The 23 color names other than `cursor` are all documented `theme()` color names in Herdr 0.1.21 (**Verified** in the installed Herdr manual, "The look" and "The `herdr` module" sections). `cursor` is a top-level theme field, not a `colors` override.

### 1.2 ANSI 16 palette (Proposed, for `ansi[0..15]`)

| Index | Hex | Name |
|---|---|---|
| 0 | `#0B0F14` | black |
| 1 | `#FF3B5C` | red |
| 2 | `#2EE6A6` | green |
| 3 | `#FCE300` | yellow |
| 4 | `#3D8BFF` | blue |
| 5 | `#FF3DCB` | magenta |
| 6 | `#00E5FF` | cyan |
| 7 | `#C9D6E0` | white |
| 8 | `#6F8494` | bright black |
| 9 | `#FF6B84` | bright red |
| 10 | `#5CF2BF` | bright green |
| 11 | `#FFF066` | bright yellow |
| 12 | `#6FAEFF` | bright blue |
| 13 | `#FF7ADB` | bright magenta |
| 14 | `#5CF0FF` | bright cyan |
| 15 | `#F2F7FB` | bright white |

### 1.3 Accent discipline (Proposed)

- **Yellow** = brand and focus: active pane border, primary action, active markers. Never used as the only carrier of status meaning.
- **Cyan** = working / in-progress / informational.
- **Magenta** = blocked / attention required / destructive emphasis.
- **Green** = success/done only; not used as decoration.
- **No other accent hues** are introduced in UI chrome. ANSI blue/magenta/cyan exist for terminal programs and are not layout decoration.

### 1.4 Contrast (computed, WCAG 2.x relative luminance)

| Pair | Ratio | Use |
|---|---|---|
| `foreground` on `background` | 16.27 | Terminal body text |
| `foreground` on `surface` | 14.85 | Panel text |
| `muted` on `surface` | 7.89 | Secondary text |
| `dim` on `surface` | 5.19 | Tertiary text (passes AA) |
| `accent` on `background` | 14.76 | Yellow on dark |
| `accent_foreground` on `accent` | 14.76 | Dark text on yellow |
| `working` on `surface` | 11.41 | Working status |
| `blocked` on `surface` | 4.87 | Blocked status |
| `done` on `surface` | 10.85 | Done status |
| `idle` on `surface` | 6.13 | Idle status |
| ANSI red/blue/magenta/cyan on `background` | 5.52 / 5.80 / 6.21 / 12.49 | Normal ANSI text |
| ANSI bright-black on `background` | 4.95 | ANSI 8 text |

Rule: normal text and all agent status text must be ≥ 4.5:1 against its actual surface. Panels use `surface`/`chrome`, never a lighter surface under `dim`.

## 2. Typography (Proposed, within Verified Herdr fields)

| Role | Family | Size | Weight | Notes |
|---|---|---|---|---|
| Terminal | `JetBrains Mono` | 14 px at zoom 1 | 500 regular, 700 bold | Bundled with Herdr; falls back to JetBrains Mono if missing |
| UI / mods | `Geist` | mod-owned (13–14 px typical) | — | Bundled with Herdr |
| Shell prompt | Inherits terminal font | 14 px | 500/700 | No font override from prompt |
| OpenCode TUI | Inherits terminal font | 14 px | — | Theme controls color only |

- `terminal_line_height: 1.0`, `terminal_cell_width: 1.0` (balanced density, no stretching).
- Ligatures: stay off (`settings.json` `font_ligatures: false` is **Verified** current; not changed).
- No custom display font is introduced. Any bundled display font would add installation and licensing surface for no functional gain.

## 3. Iconography (Proposed, within Verified options)

- Use the shipped Herdr program icons and the shipped mods' own markers; **no custom icon set is created**.
- Status is always carried by the shipped mods' text labels as well as color; color is reinforcement, never the sole cue.
- The layout preview SVG uses simple flat vector shapes only (no embedded fonts, no external images, no scripts).
- No emoji are added to identifiers, tabs, or prompt segments.

## 4. Spacing (Proposed)

Base unit 4 px. Only values expressible in verified Herdr fields are used.

| Step | Value | Use |
|---|---|---|
| `space-1` | 4 px | Minimum gap |
| `space-2` | 6 px | Pane gap between split panes |
| `space-3` | 8 px | Terminal vertical padding |
| `space-4` | 10 px | Terminal horizontal padding |
| `space-5` | 12 px | Group gap |
| `space-6` | 16 px | Section padding |
| `space-7` | 24 px | Large separation |

Fixed chrome sizes: tab strip 36 px, pane header 28 px, sidebar default 264 px (min 44, max 420). Terminal padding is `[8, 10]` (vertical, horizontal).

## 5. Borders, Radius, Elevation (Proposed)

- Border width: 1 px everywhere. Resting color `border`; focus color `accent`.
- Dividers: 1 px `border`; resizable divider hover `accent` where configured.
- Pane radius: 6 px. Tab strip and sidebar: square (0). Root: no `corners` cut-out.
- Shadows: none (`shadow` omitted). Window blur: off (`window_blur` omitted).
- Framing: pane frame background `background`, border `border`, focus `accent`, gap 6 px, header `pane` mod, height 28 px, position top, reveal always.
- Decorative outer rim: the sidebar's 1 px right divider and the tab strip's chrome surface provide the "industrial edge". No extra glow, gradient, or image assets in v1.

## 6. Component States

| Component | Default | Hover | Selected / Active | Focus | Disabled / Missing |
|---|---|---|---|---|---|
| Tab | `chrome` surface, `muted` text | `hover` surface | `selected` surface, `accent` marker/text emphasis | keyboard focus via `accent` | `dim` text |
| Space row | transparent on `chrome` | `hover` | `selected` | `accent` focus line | `dim` |
| Agent row | status color (`working`/`blocked`/`done`/`idle`/`unknown`) | `hover` | `selected` | `accent` | `idle` |
| Terminal pane | `background` fill, 1 px `border` | divider hover `accent` | focused pane 1 px `accent` border | `accent` | n/a |
| Pane header | `raised`/`surface` text `muted` | header controls `hover` | focused pane title `foreground` | `accent` | `dim` |
| Popover / toast | `popover` fill, `border` | `hover` items | — | `accent` | — |
| Input | `surface` fill, `border` | — | — | `accent`/`input` | `dim` |

State colors come from the shipped Herdr mods and the theme `colors` overrides; NIGHT CITY adds no mod-side state logic for these in v1.

## 7. Layout Proportions (Proposed)

Reference window 1440 × 900 at zoom 1:

| Region | Size | Share |
|---|---|---|
| Sidebar | 264 px fixed (44–420 resizable) | 18.3 % |
| Workspace | remaining 1176 px | 81.7 % |
| Tab strip | 36 px fixed height | — |
| Terminal area | remaining height | — |
| Sidebar: Spaces / Agents | weight 1 : 2 | — |

Sidebar behavior: at < 160 px the shipped `spaces`/`agents` mods draw the compact rail (**Verified** Herdr behavior); the sidebar can be folded to 44 px or hidden with `layout.toggle:sidebar` (`ctrl-shift-b`, **Verified** in active `keys.json`).

## 8. Interaction States

- Focused pane: `accent` 1 px border replacing `border`. Unfocused panes keep `border`.
- Keyboard focus on controls: `accent`; hover: `hover`; pressed/selected: `selected`.
- Resizable dividers: `border` at rest, `accent` on hover/drag where the layout sets `hover`/`active`.
- Broken/invalid configuration: Herdr keeps the last good layout/theme and writes `*.error` (**Verified**); no NIGHT CITY-specific fallback UI is drawn.
- Reduced motion: no animations are introduced, so no motion preference handling is needed.

## 9. Visual Consistency Rules

1. One palette, three surfaces: Herdr, OpenCode theme, and prompt use the same hex values and the same yellow/cyan/magenta meanings.
2. Herdr layout nodes reference **theme color names** (`background`, `chrome`, `border`, `accent`, `canvas`, …), never raw hex, so the theme file is the single source of color truth.
3. Dark-only: the layout fixes `"theme": "night-city"` (not `{light, dark}`). A light variant is out of scope.
4. Terminal readability wins over decoration: no terminal opacity < 1, no `window_blur`, no `veil`, no gradient behind terminal text, no glow effects.
5. No component may style a pane differently from its siblings: Herdr 0.1.21 honors only the root look and the tab block's shared `pane` style (**Verified**; "Today only the root's look applies").
6. No custom mods, fonts, icons, or images unless an acceptance criterion fails with shipped mods; adding one requires a scope update.
7. Yellow is reserved for focus/primary/brand; cyan and magenta are reserved for status and attention so they stay meaningful.
