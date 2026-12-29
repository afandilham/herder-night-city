# NIGHT CITY — Integration Log

Date: 2026-12-29
Repo: `C:\Users\meztli\Documents\Projects\night-city-herdr`
Gate: [I] Integration (authorized by the user's M3–M8 continuous-execution instruction; backup-first).

## 1. Backup

| Item | Value |
|---|---|
| Backup directory | `backups/20261229-152936/` |
| Manifest | `backups/20261229-152936/MANIFEST.txt` (created 2026-12-29 15:29:36 local) |
| Herdr baseline | `baseline-herdr-app-sha256.txt` — 590 files under active `.config\herdr-app` (socket excluded) |
| OpenCode baseline | `baseline-opencode-protected-sha256.txt` — `opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `package-lock.json`, `bun.lock` (6 entries; `plugins/` had no files) |
| Source hashes | `source-sha256.txt` — 5 staged repo artifacts |
| Pre-state of all targets | `[ABSENT]` for all six targets; parent directory `Documents\WindowsPowerShell` and `.config\opencode\themes` recorded absent; no pre-existing target files needed backup |

Backup contains only manifest/hash lists — no secrets, auth, account, or service files.

## 2. Integrated files (all new; pre-state ABSENT)

| # | Repo source | Active destination | Active SHA-256 | Backup path |
|---|---|---|---|---|
| 1 | `herdr/themes/night-city.json` | `%USERPROFILE%\.config\herdr-app\themes\night-city.json` | `39C54C6768497180DD2F61E9123C0D08700A475486967FEBBA2845D4B02EE755` | N/A (absent) |
| 2 | `herdr/layouts/night-city.json` | `%USERPROFILE%\.config\herdr-app\layouts\night-city.json` | `632AFDFE8EA38DE0ECF7FB48E36E035939986C99F90368924DD12185776A8846` | N/A (absent) |
| 3 | `herdr/layouts/night-city.svg` | `%USERPROFILE%\.config\herdr-app\layouts\night-city.svg` | `960AC0F7AE3A4E8E4FA989318DA6E2180D92A831219AA3A23299C4BAADA01813` | N/A (absent) |
| 4 | `powershell/profile.ps1` | `%USERPROFILE%\Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1` | `C0941D9BEB9BC48CF49A19A423ED67C3486892258FFB5F2B28F28984330D81A8` | N/A (absent) |
| 5 | `opencode/themes/night-city.json` | `%USERPROFILE%\.config\opencode\themes\night-city.json` | `765F45DC22F0ADAF6529235F021C825D9BD7A2C64ED845CF98892C29878074B0` | N/A (absent) |
| 6 | generated selector (content in manifest) | `%USERPROFILE%\.config\opencode\cli.json` | `1E913DB39A201431474B483F95463CF073332BFE7E7EF8893B66565A6461F2D8` | N/A (absent) |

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
| Initial integration | Guarded script copied 6 targets (byte-for-byte) | 6 targets written; parent dirs `Documents\WindowsPowerShell` and `.config\opencode\themes` created; exit 0 |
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
3. Remove `%USERPROFILE%\Documents\WindowsPowerShell` and `%USERPROFILE%\.config\opencode\themes` only if empty.
4. `opencode reload`; verify `opencode debug config` error-free and `opencode plugin list` → ponytail 5.3.3.
5. Start a new `powershell.exe` → stock prompt/no error.
6. `herdr-app status` → `errors: []`; rehash protected files against `backups/20261229-152936/`.
7. Emergency escape hatch: `ctrl-alt-shift-escape` (built-in, non-rebindable) sets aside shown layout/keys and returns to `main`; not triggered during validation to avoid disturbing the active session.

No step deletes unrelated files. Re-integration = rerun the same guarded copy from the staged repo files + new `cli.json` bytes (or copy from section 2 sources); the backup was not needed to restore pre-existing targets because all were absent.
