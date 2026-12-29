# NIGHT CITY — M5 Implementation Report (OpenCode Custom Theme)

Date: 2026-12-29
Requirement: FR-010 · Acceptance: AC-FR-010 · Tests: IT-05, TT-05, VR-06, RB-04, UT-12, CV-08

## 1. Gate 1 evidence (contract verification)

- Application: OpenCode **2.6.7** (V2 theme system, verified with `opencode --version`).
- Official documentation: `https://opencode.ai/docs/themes/` (fetched 2026-12-29). Confirms theme selection in `cli.json` (`theme.name`, `theme.mode` ∈ `system|dark|light`), global theme directory `~/.config/opencode/themes/<name>.json` (`.json` only), and V2 format: complete `base` token tree + at least one `light`/`dark` palette with 8 base hues + 3 aliases and steps 100–900. CLI settings file location per linked CLI settings docs/schema.
- Local schema references verified in isolated config: `$schema: "https://opencode.ai/v2/cli.json"` and `$schema: "https://opencode.ai/theme.json"`.
- Contract appended to `docs/API_CONTRACTS.md` §8 (replacing the previous UNVERIFIED section).

## 2. Modified / created files

| Path | Action | Notes |
|---|---|---|
| `opencode/themes/night-city.json` | created | Complete V2 theme: `$schema`, `base` with all token groups, `dark` hue palette (8 base hues + `accent`/`interactive`/`neutral` aliases) derived from the NIGHT CITY palette. SHA-256 `765F45DC22F0ADAF6529235F021C825D9BD7A2C64ED845CF98892C29878074B0`. |
| `tools/validate-night-city.ps1` | modified | Added OpenCode V2 theme checks: schema URL, complete `base` groups, mode hue palette/aliases/steps, palette hex parity with Design System; existing secret scan still applies. |
| `docs/API_CONTRACTS.md` | updated | §8 verified OpenCode V2 contract; §11 register updated. |
| `docs/evidence/m5-opencode-tui.png` | created | Isolated OpenCode TUI with NIGHT CITY theme. |
| `docs/evidence/m5-opencode-default.png` | created | Isolated OpenCode TUI with default configuration (comparison). |
| `docs/M5_IMPLEMENTATION_REPORT.md` | created | This report. |
| `docs/PROTOTYPE_NOTES.md` | appended | M5 section. |

Active integration of `opencode/themes/night-city.json` and the new selector `%USERPROFILE%\.config\opencode\cli.json` happened in M7 (backup first, both targets ABSENT). `opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `package-lock.json`, `bun.lock`, `plugins/` were not edited.

## 3. Validation commands and results

| Check | Command / result |
|---|---|
| Version | `opencode --version` → `opencode v2.6.7` |
| Isolated TUI (themed) | Isolated `XDG_CONFIG_HOME` containing `themes/night-city.json` and `cli.json` (`theme.name=night-city`, `mode=dark`); inside isolated Herdr terminal: `opencode --standalone`; screenshot `m5-opencode-tui.png` shows dark blue-black surfaces, cyan accent/left bar and cyan `Build`; status `Idle`; sidebar `Idle 1` grey. |
| Isolated TUI (default comparison) | Same setup without NIGHT CITY theme/selector (`oc-default`); `m5-opencode-default.png` shows default grey prompt panel and blue accent — visibly different from themed capture. Confirms the theme was actually applied. |
| Isolated config debug | `opencode --standalone debug config` (isolated XDG) succeeded; plain `opencode debug config` in isolation conflicted with active service on port 28894 (PID 12364); active service was not killed. |
| Validator (P) | `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1` → `PASS opencode\themes\night-city.json (OpenCode V2 theme)`, palette/secrets PASS; exit 0. |
| Self-test | 35 PASS / 0 FAIL, includes UT-12 palette-parity mismatches (mismatched OpenCode token rejected). |
| Active OpenCode after M7 integration | `opencode debug config` (28,704 chars, both config documents, no error lines), `opencode plugin list` → `ponytail 5.3.3 @dietrichgebert/ponytail`, `opencode reload` → `Configuration reloaded`. Runs logged in `docs/VALIDATION_REPORT.md`. |
| Protected hashes | `opencode.json` `5E2C3C28…9AB9`, `opencode.jsonc` `AB5CE5F8…5C5D`, `tui.json` `068A0ADB…61F3`, `package.json` `40CB13D6…1499`, `package-lock.json` `2A1B0D88…2B6`, `bun.lock` `7063F4FC…8A55` — all equal to backup baseline. |

## 4. Acceptance criteria results

| Criterion | Result | Evidence / notes |
|---|---|---|
| AC-FR-010 Gate 1 verification recorded | **PASS** | `docs/API_CONTRACTS.md` §8 + official docs URL/date + local isolated verification. |
| AC-FR-010 theme authored in verified schema; validator palette | **PASS** | Validator PASS; palette hexes match Design System. |
| AC-FR-010 TUI uses NIGHT CITY palette tokens | **PASS (isolated), active restart pending** | Themed vs default TUI screenshots; active pre-existing OpenCode TUI process was not restarted, so its running screen still shows the prior theme (see §5). |
| AC-FR-010 active commands clean | **PASS** | `debug config` no errors; `plugin list` ponytail 5.3.3; reload succeeded. |
| AC-FR-010 protected configs unchanged | **PASS** | All six hash baselines match; only approved new `cli.json` and theme directory file added. |
| Failure conditions (unverified schema, plugin/provider change, secrets copied, leftover files) | **None met** | Verified contract; providers/models unchanged in debug config; no auth/account/service files touched or copied. |

## 5. Known issues, deviations, unverified

1. **Active TUI restart:** The user's live OpenCode TUI was already running when `cli.json` was created. `opencode reload` refreshed configuration/plugin state for the service, but the already-running TUI process retained its prior rendering in active Herdr screenshots (`m7-active-*.png`). A freshly launched TUI in an isolated home with the same files renders the NIGHT CITY theme. Restarting the live TUI was not done to avoid interrupting the active agent session.
2. **Reload race observed once:** Immediately after the first `opencode reload`, one `opencode plugin list` call returned `No plugins found`; retries ~2 s later consistently listed `ponytail 5.3.3`; subsequent reloads listed ponytail first try. Final state is correct; transient behavior is recorded.
3. **D-002 precedence:** `opencode.json` vs `opencode.jsonc` precedence still not investigated; not needed because selection lives in `cli.json`. `tui.json` is unchanged and ignored for theme selection (isolated verification).
4. **Isolation requirement:** In an isolated XDG home, use `opencode --standalone` for config commands; the default command may contact the active service on port 28894.

## 6. Rollback

- Active rollback (see `docs/INTEGRATION_LOG.md`): delete `%USERPROFILE%\.config\opencode\cli.json` and `%USERPROFILE%\.config\opencode\themes\night-city.json`; remove `themes` directory only if empty; run `opencode reload`; verify `opencode debug config` error-free and `opencode plugin list` lists `ponytail 5.3.3`; optionally relaunch the TUI to restore the prior look.
- Repo rollback: delete `opencode/themes/night-city.json`; revert validator OpenCode checks and docs.
- Rollback drill passed (RB-04): clean OpenCode health with baseline configs and ponytail intact.
