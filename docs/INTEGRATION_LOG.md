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
