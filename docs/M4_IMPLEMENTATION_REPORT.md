# NIGHT CITY — M4 Implementation Report (Agent Status Components)

Date: 2026-12-29
Requirements: FR-005, FR-007 · Acceptance: AC-FR-005, AC-FR-007 · Tests: AS-01…AS-06, WC-08

## 1. Modified / created files

| Path | Action | Notes |
|---|---|---|
| `herdr/themes/night-city.json` | none | Status tokens already present: working `#00E5FF`, blocked `#FF2E63`, done `#2EE6A6`, idle `#8A9BA8`, unknown `#7C8E9D`; contrast verified. SHA-256 `39C54C67…E755`. |
| `herdr/layouts/night-city.json` | none | Sidebar uses shipped `spaces` and `agents` mods; terminal uses shipped `pane` mod. |
| `herdr/mods/*` | none | No custom mods; no faked statuses. |
| `herdr/themes` / `agents` mods | none | Shipped files not edited. |
| `docs/evidence/m4-opencode-agent.png`, `m4-opencode-header.png` | created | Isolated OpenCode agent status/header evidence. |
| `docs/M4_IMPLEMENTATION_REPORT.md`, `docs/PROTOTYPE_NOTES.md` | created/appended | Documentation. |

No change to active `settings.json` (hash `51D74575…37F8` = baseline), `keys.json`, or notification assets.

## 2. Validation commands and results

| Check | Command / action | Result |
|---|---|---|
| Static token/contrast | `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1` | PASS: foreground/background 16.27; working on surface 11.41; blocked 4.87; done 10.85; idle 6.13; all ≥ 4.5 target. |
| Self-test | `... -SelfTest` | PASS (35/35). |
| OpenCode 2.6.7 in Herdr (isolated) | Isolated XDG config + `opencode --standalone` inside isolated Herdr terminal | Agent appeared in sidebar: `Idle 1` grey row (`m4-opencode-agent.png`); pane header showed title + folder (`m4-opencode-header.png`); `errors: []`. |
| Active Herdr observation | `herdr-app status`; `herdr-app shot` (earlier `m3-split.png`) | Sidebar showed real `Working 1 night-city-herdr · OC` (cyan) and `Idle 1 recharge-point · OC` (grey); no fake statuses. |
| Settings preservation | `Get-FileHash ${HERDR_CONFIG_DIR}\settings.json -Algorithm SHA256` | `51D74575D16FA855D285C9E71318A959BA854A73EE9D7C2294F16DC9313737F8` (baseline match). |
| Token presence | Validator checks theme keys `blocked`, `done`, `popover`, `foreground` and contrast | PASS. |
| Notification test | Attempted observation of blocked/done while unfocused | Not triggered — see §5. |

## 3. Acceptance criteria results

| Criterion | Result | Evidence / notes |
|---|---|---|
| AC-FR-005 status colors in sidebar/pane headers with labels | **PARTIAL** | Theme colors for all five roles validated; live observation covers **working** (cyan) and **idle** (grey) with labels in the sidebar. Blocked, done, and unknown were not observed live; pane header idle label not separately observed (Herdr-owned rendering). No fake statuses. |
| AC-FR-005 urgency order | **Not exercised** | Only one working and one idle agent present; ordering relies on Herdr, not NIGHT CITY. |
| AC-FR-007 notification behavior/appearance | **NOT VERIFIED / unresolved** | Unfocused blocked/done transition, toast appearance/click-through, and sound playback were not triggered. `settings.json` unchanged (stock sounds setting preserved); no notification files/mods added; validator confirms theme toast tokens/contrast. |
| Failure condition: NIGHT CITY fakes statuses | **Not met** | No custom mods; no generated statuses. |
| Reporting availability (AS-01) | **Reported** | OpenCode 2.6.7 reports working/idle to Herdr. |

## 4. Screenshots

| File | Content |
|---|---|
| `docs/evidence/m3-split.png` | Active sidebar with `Working 1` cyan and `Idle 1` grey agent rows |
| `docs/evidence/m4-opencode-agent.png` | Isolated OpenCode run with `Idle 1` agent row in sidebar |
| `docs/evidence/m4-opencode-header.png` | Isolated split view showing OpenCode pane header with title/folder |

## 5. Known issues, deviations, unverified

1. **Blocked/done statuses not triggered:** OpenCode was observed in working and idle states only. Blocked (`#FF2E63`), done (`#2EE6A6`), and unknown (`#7C8E9D`) remain token/contrast verified but not visually confirmed in a live Herdr sidebar/pane header.
2. **Notifications (AC-FR-007):** No toast/sound or click-through was observed because no blocked/done transition occurred while unfocused. This is an unresolved acceptance item, not a pass. No statuses or notifications were faked.
3. **Pane header:** Header title/folder observed; no separate idle badge observed in the pane header (Herdr-owned component, not modified).
4. **Urgency order:** Not visually verified with multiple distinct states.
5. **No active changes:** M4 was verification-only; active integration occurred at M7.

## 6. Rollback

- No staged or active configuration files were changed in M4.
- Revert documentation by removing `docs/M4_IMPLEMENTATION_REPORT.md`, the M4 section of `docs/PROTOTYPE_NOTES.md`, and `docs/evidence/m4-opencode-*.png`.
- Active rollback of later integrated assets: see `docs/INTEGRATION_LOG.md` and `${NIGHT_CITY_BACKUP_DIR}/20261229-152936/MANIFEST.txt`.
