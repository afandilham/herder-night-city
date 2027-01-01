# NIGHT CITY — Integration Log

Date: 2026-12-29
Repo: `${NIGHT_CITY_WORKSPACE}`
Gate: [I] Integration (authorized by the user's M3–M8 continuous-execution instruction; backup-first).

## 1. Backup

| Item | Value |
|---|---|
| Backup directory | `${NIGHT_CITY_BACKUP_DIR}/20261229-152936/` |
| Manifest | `${NIGHT_CITY_BACKUP_DIR}/20261229-152936/MANIFEST.txt` (created 2026-12-29 15:29:36 local) |
| Herdr baseline | `baseline-herdr-app-sha256.txt` — 590 files under active `${HERDR_CONFIG_DIR}` (socket excluded) |
| OpenCode baseline | `baseline-opencode-protected-sha256.txt` — `opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `package-lock.json`, `bun.lock` (6 entries; `plugins/` had no files) |
| Source hashes | `source-sha256.txt` — 5 staged repo artifacts |
| Pre-state of all targets | `[ABSENT]` for all six targets; parent directory `${POWERSHELL_CONFIG_DIR}` and `${OPENCODE_CONFIG_DIR}\themes` recorded absent; no pre-existing target files needed backup |

Backup contains only manifest/hash lists — no secrets, auth, account, or service files.

## 2. Integrated files (all new; pre-state ABSENT)

| # | Repo source | Active destination | Active SHA-256 | Backup path |
|---|---|---|---|---|
| 1 | `herdr/themes/night-city.json` | `${HERDR_CONFIG_DIR}\themes\night-city.json` | `39C54C6768497180DD2F61E9123C0D08700A475486967FEBBA2845D4B02EE755` | N/A (absent) |
| 2 | `herdr/layouts/night-city.json` | `${HERDR_CONFIG_DIR}\layouts\night-city.json` | `632AFDFE8EA38DE0ECF7FB48E36E035939986C99F90368924DD12185776A8846` | N/A (absent) |
| 3 | `herdr/layouts/night-city.svg` | `${HERDR_CONFIG_DIR}\layouts\night-city.svg` | `960AC0F7AE3A4E8E4FA989318DA6E2180D92A831219AA3A23299C4BAADA01813` | N/A (absent) |
| 4 | `powershell/profile.ps1` | `${POWERSHELL_CONFIG_DIR}\Microsoft.PowerShell_profile.ps1` | `C0941D9BEB9BC48CF49A19A423ED67C3486892258FFB5F2B28F28984330D81A8` | N/A (absent) |
| 5 | `opencode/themes/night-city.json` | `${OPENCODE_CONFIG_DIR}\themes\night-city.json` | `765F45DC22F0ADAF6529235F021C825D9BD7A2C64ED845CF98892C29878074B0` | N/A (absent) |
| 6 | generated selector (content in manifest) | `${OPENCODE_CONFIG_DIR}\cli.json` | `1E913DB39A201431474B483F95463CF073332BFE7E7EF8893B66565A6461F2D8` | N/A (absent) |

`cli.json` (114 bytes, UTF-8 no BOM, LF, trailing newline):

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "theme": {
    "name": "night-city",
    "mode": "dark"
  }
}
```

Not integrated: `starship/starship.toml` (Branch B), any Herdr mod, any keys/settings/layout/config edit.

## 3. Integration operations

| Step | Operation | Result |
|---|---|---|
| Guard test IT-08 | Temp fixture with existing differing `herdr/themes/night-city.json`; run temp integration script | Exit 2, `STOP existing different file: herdr theme...`; fixture unchanged |
| Dry run IT-08 | Clean temp fixture; script `-DryRun` | 6 `WOULD COPY`, 0 files created |
| Initial integration | Guarded script copied 6 targets (byte-for-byte) | 6 targets written; parent dirs `${POWERSHELL_CONFIG_DIR}` and `${OPENCODE_CONFIG_DIR}\themes` created; exit 0 |
| Immediate health | `herdr-app status`; active hashes | `layout: agent-usage`, `errors: []`; target hashes match expected |
| Idempotence IT-07 | Re-ran integration script | 6 `SKIP identical`, `INTEGRATION complete: 0 target(s) written`, exit 0 |
| Rollback drill | Removed 6 targets and 2 empty created dirs; health checks; re-ran integration script | Clean rollback (status `errors: []`, OpenCode clean/ponytail, PS stock prompt, protected hashes baseline); re-copy 6 targets byte-identical; night-city re-verified (`m7-reintegrated-night-city.png`); switched back to `agent-usage` (shared/view baseline) |

Rollback and re-integration outputs are captured in `docs/VALIDATION_REPORT.md` §3 and `docs/M7_IMPLEMENTATION_REPORT.md`.

## 4. Protected baseline comparison

### OpenCode (all match baseline)

| File | SHA-256 | Match |
|---|---|---|
| `opencode.json` | `5E2C3C2813E412FFCE0A96E3F400BB7718BE11D8454C1F1137F2CBC18F859AB9` | yes |
| `opencode.jsonc` | `AB5CE5F8DA5D80C00E13C60B29A2F090A017E34DFDB621D708AB1786DB775C5D` | yes |
| `tui.json` | `068A0ADBB2EBA2C396B7E935D87EF13D1CF36926D96114939678D1053C5861F3` | yes |
| `package.json` | `40CB13D62BCEA9E5200C015BE3C7826831E82DEE777CC90FF730C7B6A9E71499` | yes |
| `package-lock.json` | `2A1B0D887D545EE61422EE898DF4FEDAE4C2E17629433803825E01070756A2B6` | yes |
| `bun.lock` | `7063F4FC1970BB8CB1233D2A7AB81D87EF6515E9897C5C518476023071B88A55` | yes |

### Herdr static protected configs (all match baseline)

| File | SHA-256 |
|---|---|
| `keys.json` | `31FC8DD2352618D0EF457D83407A84DCF512A0D2924023CC617B168513779DDD` |
| `settings.json` | `51D74575D16FA855D285C9E71318A959BA854A73EE9D7C2294F16DC9313737F8` |
| `shared.json` | `F7F2920BBADFF0262246243E98367D7E37893BB0350F9E015B14EDC6953AE280` |
| `view.json` | `DC820D7FA591E2156408D9BA9C177BB76050863807EFDAB3B6A1910EDA4445A3` |
| `layouts/agent-usage.json` | `61535866B26E7B7947FC79027C18778A3F8AF111E1EC783D23D95CD78680651E` |

All other baseline shipped layouts/mod files under `herdr-app` had identical hashes. `shared.json` temporarily changed during `layout.switch` validation and returned to the baseline hash after switching back to `agent-usage`; `view.json` stayed at the baseline hash throughout.

### Runtime-state deltas vs baseline (not NIGHT CITY-authored)

| Path | Delta | Classification |
|---|---|---|
| `mods/tabs/jsconfig.json` | added | Written by gpui-shell when the shipped `tabs` mod loaded (also generated in isolated homes); not in any NIGHT CITY manifest |
| `mods/tabs/gpui-kit.d.ts` | added | Same gpui-shell runtime declaration file (auto-generated; comment instructs `.gitignore`) |
| `data/agents/store.json` | added | Herdr app-managed agent state (`t12` idle, `t1p` working) |
| `data/sheet-side/store-cbdbec780f143f28.json` | changed | Herdr app-managed sheet-side state |
| `data/sheet-tabs/store.json` | changed | Herdr app-managed sheet-tabs state |

No shipped/source file and no protected config hash changed. No `*.error` files exist.

## 5. Rollback procedure (from manifest)

1. Ensure layout is not `night-city`: `herdr-app do layout.switch --name agent-usage`.
2. Delete the six active target files listed in §2.
3. Remove `${POWERSHELL_CONFIG_DIR}` and `${OPENCODE_CONFIG_DIR}\themes` only if empty.
4. `opencode reload`; verify `opencode debug config` error-free and `opencode plugin list` → ponytail 5.3.3.
5. Start a new `powershell.exe` → stock prompt/no error.
6. `herdr-app status` → `errors: []`; rehash protected files against `${NIGHT_CITY_BACKUP_DIR}/20261229-152936/`.
7. Emergency escape hatch: `ctrl-alt-shift-escape` (built-in, non-rebindable) sets aside shown layout/keys and returns to `main`; not triggered during validation to avoid disturbing the active session.

No step deletes unrelated files. Re-integration = rerun the same guarded copy from the staged repo files + new `cli.json` bytes (or copy from section 2 sources); the backup was not needed to restore pre-existing targets because all were absent.

---

# v1.1 - OpenCode Activity Indicators Integration

Date: 2026-12-29 (path-preserving backup, idempotent redeployment, and integrity re-check 2026-12-30). Scope: add the local TUI-only plugin `night-city-activity` to the active OpenCode config. No Herdr, theme, PowerShell, Starship, or other OpenCode config file was changed.

## 1. Backup

**Path-preserving backup (primary):** `${NIGHT_CITY_BACKUP_DIR}/20261230-171113/`

- `files/C/Users/<user>/.config/opencode/cli.json`: original active `${OPENCODE_CONFIG_DIR}\cli.json` (114 bytes) with its original directory structure preserved under `files/`.
- `SHA256SUMS.txt`: `1E913DB39A201431474B483F95463CF073332BFE7E7EF8893B66565A6461F2D8 *files/C/Users/<user>/.config/opencode/cli.json`.
- `MANIFEST.txt`: scope, original absolute path, excluded protected files, absent-before-deploy plugin files, no-credentials statement, restore command.
- Integrity verified: SHA-256 and 114-byte size of the backup file match the original and `SHA256SUMS.txt` (`v1.1` deployment proceeded only after this check).
- The original bytes came from the pre-change capture `${NIGHT_CITY_BACKUP_DIR}/20261229-163800/cli.json.bak` (hash verified against the v1.0 baseline before copying into the path-preserving layout). That earlier backup is retained unchanged.
- Pre-state: `plugins/` directory existed and was empty; `plugins/night-city-activity/` was ABSENT, so there was no existing plugin file to back up.

**Initial pre-change capture (retained):** `${NIGHT_CITY_BACKUP_DIR}/20261229-163800/`

- `cli.json.bak`: previous active `cli.json` (114 bytes, SHA-256 `1E913DB39A201431474B483F95463CF073332BFE7E7EF8893B66565A6461F2D8`).
- `baseline-opencode-v11-sha256.txt`: pre-change hashes of `cli.json`, `opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `package-lock.json`, `bun.lock`.
- `source-sha256.txt`: staged plugin source hashes at backup time.
- No credentials, API keys, or tokens are included in either backup.

## 2. Active changes

| Target | Action | Post-change SHA-256 |
|---|---|---|
| `${OPENCODE_CONFIG_DIR}\cli.json` | modified: preserved `$schema` and `theme`; added `plugins: [{ package: "./plugins/night-city-activity", options: { animation: true, intervalMs: 160 } }]` | `882F6F3B501F33A6115FBA69725E982D03A05AFF7B56D31117937B212A2DAB77` |
| `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\activity.ts` | created | `FCB34E55CE76886446BB4054367AEC54FACAACE3744F2383A6CD8FB895E99144` |
| `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\tui.tsx` | created | `C921119B28B9E09CF24B6B1193E39D6398FB7C4BC741356F34BB9BC649B2CA9B` |

Copied plugin files are byte-identical to `opencode/plugins/night-city-activity/` in the repo. The six protected files (`opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `package-lock.json`, `bun.lock`) still match the backup baseline; only `cli.json` differs as intended. The active theme file also remains byte-identical to `opencode/themes/night-city.json`.

On 2026-12-30, after verifying `${NIGHT_CITY_BACKUP_DIR}/20261230-171113/` integrity, the same staged plugin files and `cli.json` bytes were re-applied idempotently. Post-deploy hashes were unchanged, all six protected files still matched baseline, and the checks below passed again.

## 3. Post-integration health checks

| Check | Result |
|---|---|
| `opencode --version` | `v2.6.7` |
| `opencode debug config` | 28,704 chars, 0 error/failed/invalid lines |
| `opencode plugin list` | `ponytail 5.3.3` still listed; local `night-city-activity` also listed (`-  local  ...\plugins\night-city-activity`) |
| `tools\validate-night-city.ps1` | VALIDATION PASSED, exit 0 (now includes plugin existence, palette, secret checks) |
| `tools\validate-night-city.ps1 -SelfTest` | SELFTEST PASSED, exit 0 |
| `bun run opencode\plugins\night-city-activity\activity.test.ts` | 13 checks passed |
| Active OpenCode TUI/service | not restarted; running TUI predates the plugin and loads it on next restart/new TUI |
| Isolated Herdr/OpenCode live validation | isolated homes only; see `docs/V1_1_VALIDATION_REPORT.md` and `docs/evidence/v1.1/` |

## 4. Rollback

1. Verify the backup first: compare `${NIGHT_CITY_BACKUP_DIR}\20261230-171113\files\C\Users\<user>\.config\opencode\cli.json` SHA-256 with `${NIGHT_CITY_BACKUP_DIR}\20261230-171113\SHA256SUMS.txt` (`1E913DB39A201431474B483F95463CF073332BFE7E7EF8893B66565A6461F2D8`).
2. Copy that backup file to `${OPENCODE_CONFIG_DIR}\cli.json` (the older `${NIGHT_CITY_BACKUP_DIR}\20261229-163800\cli.json.bak` has the same bytes and remains a fallback).
3. Delete `${OPENCODE_CONFIG_DIR}\plugins\night-city-activity\`.
4. Verify `opencode debug config` is error-free and `opencode plugin list` lists `ponytail 5.3.3` without the local plugin.
5. Restart the OpenCode TUI to drop the loaded plugin. No other active files are involved.

---

# Token Usage Dashboard Integration

Date: 2026-12-31. Scope: replace the incomplete legacy-storage token dashboard with a live, read-only dashboard backed by OpenCode 2.6.7's SQLite store, and keep it inside the existing NIGHT CITY Herdr layout/panel stack. No OpenCode binaries, configs, databases, credentials, themes, or other mods were modified.

## 1. Backup

- Path: `backups/20261231-101620-token-usage/`
- Preserved active files before overwrite:
  - `files/C/Users/meztli/.config/herdr-app/mods/token-usage/main.js` (old legacy-storage version, SHA-256 `A674621C6DA0C772F2CFC08C2DBF3AE4A2C0CC57118DB805BBDA5232BA37B11F`)
  - `files/C/Users/meztli/.config/herdr-app/mods/token-usage/mod.json` (SHA-256 `BCA34327B1F74188E9EF50DBEE6613E4C77C930FFDDBF435B9C97C3A53A61F30`)
  - `files/C/Users/meztli/.config/herdr-app/layouts/night-city.json` (pre-state capture, SHA-256 `B572B716A774C387248FE8AA582CD2322ED00B4764C19F7E693ABBCE4936375A`; already matched the repo layout and was not modified)
- `collect.js` was absent before deployment; no backup needed.
- `MANIFEST.txt` and `SHA256SUMS.txt` are included. No secrets or OpenCode data are in the backup.

## 2. Components and data source

| Piece | Location | Purpose |
|---|---|---|
| Mod view | `herdr/mods/token-usage/main.js` | NIGHT CITY dashboard UI: summary cards, comparison, interactive stacked chart, breakdowns, recent sessions with inspect detail |
| Collector | `herdr/mods/token-usage/collect.js` | Read-only SQLite aggregation helper, run via Node (`node:sqlite`) with Bun (`bun:sqlite`) fallback |
| Mod metadata | `herdr/mods/token-usage/mod.json` | `place: none`, size 360, palette entry selecting `panel-body` child `token-usage` |
| Layout node | `herdr/layouts/night-city.json` (existing uncommitted change) | `token-usage` block under `panel-body` stack alongside `files` and `changes` |
| Validator | `tools/validate-night-city.ps1` | Enforces layout node and checks `main.js`, `collect.js`, `mod.json` palette/secret rules |

- Primary source: `~/.local/share/opencode/opencode.db`, tables `session_v2` and `session_message`, opened read-only. Canonical records are `session_message` rows with `type='assistant'` and a JSON `tokens` object; each row contributes timestamp, model/provider, input, output, reasoning, cache read/write, and recorded cost.
- Total tokens = input + output + reasoning + cache read + cache write (OpenCode's own total formula). Summary cards, chart buckets, model/provider/session breakdowns, and session details all aggregate the same filtered records inside `collect.js`.
- History availability: SQLite already stores historical assistant messages with timestamps, so the dashboard queries all available history on demand. At verification the store held records starting 2026-12-04 (1,504 token-bearing assistant messages, 26 sessions across Today / 7d / 30d / All Time) and is live-updating as sessions run. Legacy JSON files under `storage/session|message` are not merged (they contain older sessions outside the current SQLite store); the collector requires the `session_v2`/`session_message` schema and reports an unsupported-schema error otherwise.
- Collection mode: no daemon, no separate history database, no duplicate records. The collector runs when the panel loads, when Refresh is clicked, and on a 20 s timer while the Herdr window is visible (skipped while hidden). Closing/hiding stops the mod's polling task as provided by Herdr.
- Cost: recorded `cost` is 0 for reviewed data (free/local providers) and no pricing table is hardcoded. The UI labels cost unavailable when recorded cost is 0 and shows recorded cost only when nonzero.
- Missing metadata/rows: assistant rows without a valid `tokens` object (17 at verification, e.g. in-flight messages) are skipped and disclosed in the footer; missing model/provider falls back to `unknown`.

## 3. UI behavior

- Header: TOKEN USAGE, last-updated clock, Refresh button.
- Filters: Today (hourly buckets), 7 Days (daily), 30 Days (daily), All Time (daily, or monthly when history exceeds ~90 days).
- Cards: Total tokens, Input, Output, Cache read, Cache write, Total sessions (counted from sessions having at least one counted assistant message in the period).
- Comparison: previous equal-length window only when the earliest record predates that window and the prior window has records; otherwise states history start / no prior usage. All Time shows history start instead of a comparison.
- Chart: stacked bars for Input, Output, Reasoning, and Cache; exact-value tooltip per bucket; click pins bucket details with exact per-token values; zero-usage buckets render as baseline slots; empty period shows an explicit empty state.
- Breakdowns: By model, By provider, By session, Input vs output (with reasoning noted separately), Cache (read vs write). All bars are proportional to the same period total.
- Recent sessions: sorted by latest message, showing title, model/provider, last timestamp, total and input/output/cache line; click expands session id, full token breakdown, message count, first/last timestamp, per-model usage, and recorded cost only if nonzero. Lists the latest 8 with a Show all toggle.
- Footer discloses source, token-bearing message count, skipped rows, and latest timestamp.

## 4. Deployment and verification (2026-12-31)

| Check | Result |
|---|---|
| `node --no-warnings herdr/mods/token-usage/collect.js --self-test` | `collect.js self-test passed` (covers totals, hourly/daily buckets, chart/summary consistency, model/provider/session sums, comparison sufficiency, all-time, missing-row count) |
| `bun herdr/mods/token-usage/collect.js --self-test` and live Bun read | passed (fallback path works) |
| Snapshot cross-check vs direct SQLite query | exact match: 1,504 messages, input 5,700,227; output 807,381; reasoning 795,074; cache read 136,321,965; cache write 0; total 143,624,647; bucket/model/provider/session sums equal period totals for Today/7d/30d/All Time |
| `opencode stats --all --json` | agrees on schema and magnitude; live session writes between commands account for small differences (e.g. steps 1,520) |
| `herdr-app check <repo>/herdr/mods/token-usage` and deployed mod | `check passed` |
| `herdr-app status` after deploy and after reloads | layout `night-city`, `errors: []` |
| Live Herdr render | panel selected via `layout.select panel-body token-usage`; screenshot confirms cards, comparison, cost-unavailable label, stacked daily chart, model/provider/session breakdowns |
| Live filter clicks | clicked Today -> hourly chart (`00:00`–`23:00`), 5 sessions, "Previous period had no recorded usage"; clicked All Time -> 26 sessions, 28 daily buckets, "History starts 2026-12-04 19:20" |
| Lower UI preview | temporary reorder (restored; active hash matches repo) visually confirmed Recent sessions rows, expanded inspect detail (per-model lines, timestamps, breakdown), Input vs output and Cache bars, and footer; final active file restored to repo version |
| `tools/validate-night-city.ps1` | `VALIDATION PASSED` (exit 0) |
| `tools/validate-night-city.ps1 -SelfTest` | `SELFTEST PASSED` (exit 0) |

Known limitations:
- Depends on the installed Node 22 `node:sqlite` (or Bun fallback) being on Herdr's PATH; if neither runtime is usable the panel shows a refresh/data error instead of fabricating values.
- Reads only the current OpenCode SQLite schema (`session_v2`, `session_message`); older legacy JSON-based sessions are not included, and schema changes in a future OpenCode version require a collector update.
- Tooltip hover and click-pin bucket detail use standard Herdr element APIs; live pointer testing covered period switching, while tooltip hover and pinned-bar interaction were not separately driven by automation. All builder paths rendered without status errors.

## 5. Rollback

1. Verify backup `backups/20261231-101620-token-usage/SHA256SUMS.txt`.
2. Copy `files/C/Users/meztli/.config/herdr-app/mods/token-usage/main.js` and `mod.json` back to `C:\Users\meztli\.config\herdr-app\mods\token-usage\`.
3. Delete `C:\Users\meztli\.config\herdr-app\mods\token-usage\collect.js`.
4. The active layout already had the `token-usage` node and was unchanged; no layout rollback needed. `herdr-app status` should show `errors: []`.

---

# Token Usage Top Bar Button

Date: 2026-12-31. Scope: add a Tokens button beside Files and Changes in Herdr's top bar so the Token Usage dashboard opens from the top bar. The shipped `tabs` mod was not modified; the layout now uses a personal clone.

## Changes

- Added `herdr/mods/night-city-tabs/` (`main.js`, `mod.json`, four window-control SVGs), a NIGHT CITY clone of shipped `tabs` (0.1.21) with one extra always-enabled `panelButton(TOKENS, "Tokens", "mods/token-usage/icon.svg")`. Clicking it selects `token-usage` in the `panel-body` stack and shows the panel; clicking again hides it. The panel choice is remembered per space by the existing tabs localStorage logic, and `token-usage` is in the enabled list so the restored choice works.
- Added `herdr/mods/token-usage/icon.svg` (token/coin outline, paletted via `currentColor`).
- `herdr/layouts/night-city.json`: tabs block `content.mod` changed from `tabs` to `night-city-tabs`.
- `tools/validate-night-city.ps1`: allowed `night-city-tabs`, requires the tabs block to use it, validates `icon.svg` in token-usage and the night-city-tabs files (existence, palette, secrets, SVG sanity).

## Backup and deployment

- Backup: `backups/20261231-102413-topbar-tokens/` — preserves the active `layouts/night-city.json` (pre-state, SHA-256 `B572B716A774C387248FE8AA582CD2322ED00B4764C19F7E693ABBCE4936375A`); `mods/night-city-tabs` and `mods/token-usage/icon.svg` were absent before deployment.
- Deployed to `~/.config/herdr-app/mods/night-city-tabs/`, `~/.config/herdr-app/mods/token-usage/icon.svg`, and `~/.config/herdr-app/layouts/night-city.json`. Active mod files match repo.
- Rollback: copy `files/C/Users/meztli/.config/herdr-app/layouts/night-city.json` from the backup back to `C:\Users\meztli\.config\herdr-app\layouts\night-city.json`, delete the active `mods/night-city-tabs` folder and `mods/token-usage/icon.svg`.

## Verification

| Check | Result |
|---|---|
| `herdr-app check` on a temp copy of `herdr/mods/night-city-tabs` and on the deployed mod | `check passed` |
| `herdr-app status` after deploying the layout and mods | layout `night-city`, `errors: []`, no `*.error` files |
| Live Herdr render | top bar shows `Files`, `Changes`, `Tokens` (with token icon) before the window controls |
| Live click test | switching to Changes/Files still renders those panels; clicking `Tokens` hides the panel on first click and re-shows the SQLite-backed Token Usage dashboard on second click, button highlighted while open; no status errors |
| `tools/validate-night-city.ps1` | `VALIDATION PASSED` |
| `tools/validate-night-city.ps1 -SelfTest` | `SELFTEST PASSED` |

Known limitations: the Tokens button only works with the NIGHT CITY layout (its `panel-body` stack must contain `token-usage`); the clone duplicates the shipped tabs mod's code and SVGs, so a future Herdr update to `tabs` will not flow into it automatically. Clicking a period button inside the panel while the panel is hidden still requires the panel to be open.

---

# v1.2.1 Clear Token Usage

Date: 2027-01-01. Scope: add a Clear action to the Token Usage panel that permanently removes recorded token/cost usage from OpenCode's SQLite database while preserving messages, sessions, settings, credentials, and schema.

## Changes

- `herdr/mods/token-usage/collect.js`: added `--clear` mode (`clearTokenUsage`/`clearStorage`), using one `BEGIN IMMEDIATE` transaction. It removes `tokens` and `cost` keys from `session_message.data` (all JSON rows with those fields), legacy `message.data`, `part.data`, and `session_part.data`, and zeroes the aggregate columns `cost`, `tokens_input`, `tokens_output`, `tokens_reasoning`, `tokens_cache_read`, `tokens_cache_write` on `session_v2` and legacy `session`. No rows, tables, or schema objects are dropped, and no database file is deleted. Extended `--self-test` with a temporary SQLite clear test.
- `herdr/mods/token-usage/main.js`: added a destructive-styled `Clear` button in the header that opens the shipped `confirm` mod dialog (`modal: true`); confirming runs `token-usage.clear`, handled via `nextCommand()`. On success the mod invalidates in-flight reloads (`seq`), resets bucket/session selection, reloads the collector immediately, and posts a success notification; errors post an error notification. Footer no longer claims the database is read-only.
- `docs/INTEGRATION_LOG.md`: this record.

## SQLite tables and records affected

- `session_message`: `tokens` and `cost` JSON properties removed from `data`; message rows/content preserved.
- `session_v2`: `cost` and `tokens_*` aggregate columns zeroed; session rows/titles preserved.
- Legacy tables (if present and populated): `message`, `part`, `session_part` JSON usage keys removed; `session` aggregate columns zeroed.
- Untouched: `session`/`session_v2` row identity and content, `credential`, `kv`, `project`, and all other tables; database file and schema preserved.

## Verification

| Check | Result |
|---|---|
| `node --no-warnings herdr/mods/token-usage/collect.js --self-test` | passed (aggregation + clear transaction/preservation test) |
| `bun herdr/mods/token-usage/collect.js --self-test` | passed |
| Clear on a temporary copy of `opencode.db` | cleared 1680 `session_message` rows, 36 legacy `message`, 32 `part`, 0 `session_part`, 28 `session_v2`, 2 legacy `session`; 0 usage fields/totals remained; all 1950 messages, 29 sessions, 4 credentials preserved |
| Collector read after clear on copy | `messages=0`, all period totals 0, all sessions 0 |
| Insert new assistant usage row into cleared copy then collect | `messages=1`, today total 11, today count 1 (new usage still collected) |
| `node --check --experimental-default-type=module herdr/mods/token-usage/main.js` | syntax ok |
| `tools/validate-night-city.ps1 -SelfTest` | `SELFTEST PASSED` |

Deployment: applied on 2027-01-01 to `~/.config/herdr-app/mods/token-usage/` (`main.js`, `collect.js`). Backup of the previous active files: `backups/20270101-114931-token-usage-clear/`. `herdr-app check` on the active mod passed. The live Herdr UI flow (Clear button -> confirm dialog -> toast/reload) was not clicked live; logic was validated by syntax check and collector tests. Rollback: restore `main.js` and `collect.js` from the backup folder or `herdr/mods/token-usage/` at tag `v1.2`; cleared usage data is not restorable without a database backup.
