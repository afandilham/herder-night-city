# NIGHT CITY — M7 Implementation Report (Full Integration)

Date: 2026-12-29
Requirements: FR-008 (full), NFR-002, NFR-003, NFR-006, NFR-007 + integration ACs from M1–M6
Acceptance: AC-FR-008, AC-NFR-002, AC-NFR-003, AC-NFR-006, AC-NFR-007, regressions of AC-FR-001/002/010/011

## 1. Authorization and backup

The user authorized M3–M8 continuous execution, including active integration and backups. Before any active write:

- Backup directory: `backups/20261229-152936/`
- Files: `MANIFEST.txt` (created 2026-12-29 15:29:36 local), `baseline-herdr-app-sha256.txt` (590 files, `.sock` excluded), `baseline-opencode-protected-sha256.txt` (6 entries), `source-sha256.txt` (5 staged sources).
- All six targets were recorded **ABSENT**; directory pre-states listed in `MANIFEST.txt`.
- Protected baseline hashes include `keys.json` `31FC8DD2…9DDD`, `settings.json` `51D74575…37F8`, `shared.json` `F7F2920B…E280`, `view.json` `DC820D7F…45A3`, `layouts/agent-usage.json` `61535866…651E`, and six OpenCode protected files (`opencode.json` `5E2C3C28…9AB9`, `opencode.jsonc` `AB5CE5F8…5C5D`, `tui.json` `068A0ADB…61F3`, `package.json` `40CB13D6…1499`, `package-lock.json` `2A1B0D88…2B6`, `bun.lock` `7063F4FC…8A55`).

## 2. Modified / created files

### Repo (documentation only in M7)

| Path | Action |
|---|---|
| `backups/20261229-152936/*` | created (manifest + baseline hash files) |
| `docs/INTEGRATION_LOG.md` | created |
| `docs/VALIDATION_REPORT.md` | created |
| `docs/M7_IMPLEMENTATION_REPORT.md` | created |
| `docs/PROTOTYPE_NOTES.md` | appended M7 section |
| `docs/API_CONTRACTS.md` | §8/§11 updated during M5–M7 evidence closeout |

No staged artifact in `herdr/`, `opencode/`, `powershell/`, or `tools/` was changed by M7. The integration script was a temporary operational helper under `%LOCALAPPDATA%\Temp\opencode\integrate-night-city.ps1` (not a repo artifact).

### Active destinations (6 new files; all pre-state ABSENT)

| Target | Destination | SHA-256 |
|---|---|---|
| Herdr theme | `%USERPROFILE%\.config\herdr-app\themes\night-city.json` | `39C54C67…E755` |
| Herdr layout | `%USERPROFILE%\.config\herdr-app\layouts\night-city.json` | `632AFDFE…A8846` (full `632AFDFE8EA38DE0ECF7FB48E36E035939986C99F90368924DD12185776A8846`) |
| Herdr preview | `%USERPROFILE%\.config\herdr-app\layouts\night-city.svg` | `960AC0F7…1813` |
| PowerShell profile | `%USERPROFILE%\Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1` (dir created) | `C0941D9B…81A8` |
| OpenCode theme | `%USERPROFILE%\.config\opencode\themes\night-city.json` (dir created) | `765F45DC…74B0` |
| OpenCode selector | `%USERPROFILE%\.config\opencode\cli.json` (new, approved) | `1E913DB39A201431474B483F95463CF073332BFE7E7EF8893B66565A6461F2D8` |

`cli.json` content (114 bytes, UTF-8, LF, trailing newline): `$schema` `https://opencode.ai/v2/cli.json`; `theme.name = "night-city"`; `theme.mode = "dark"`.

### Not integrated / preserved

- `starship/starship.toml`: not created (Branch B; Starship absent); `herdr/mods/`: empty; no custom mods.
- OpenCode `opencode.json`, `opencode.jsonc`, `tui.json`, `package.json`, `package-lock.json`, `bun.lock`, `plugins/` unchanged (hashes match baseline). `plugins/` had no files; `tui.json` was not edited/deleted.
- Active Herdr layout left as `agent-usage` by the copy step; `shared.json` and `view.json` untouched by integration.

## 3. Integration procedure and safeguards

1. Integration script reads desired bytes from staged sources (plus generated `cli.json` bytes), writes LF/no-BOM.
2. Existing byte-identical target → `SKIP identical`; existing differing target → prints `STOP existing different file...` and exits 2 without overwriting that target.
3. Missing parent directory created only when copying (`Documents\WindowsPowerShell`, `.config\opencode\themes`).
4. IT-08 guard test on a temp fixture: a pre-existing differing `herdr/themes/night-city.json` caused exit 2 and left the fixture unchanged; a clean fixture with `-DryRun` printed six `WOULD COPY` lines and created 0 files.
5. First real run copied 6 targets. Immediate health checks passed (below).

## 4. Validation commands and results

| Check | Command / result |
|---|---|
| Validator / self-test | `tools\validate-night-city.ps1` → VALIDATION PASSED, exit 0; `-SelfTest` → 35 PASS / 0 FAIL, exit 0. |
| Active health after copy | `herdr-app status` → `layout: agent-usage`, `errors: []`, `zoom: 1.0`, same space `sp1b7c4…`, tab `tbfe64…`, pane `pa6c56…`. |
| Active layout switch cycle | `herdr-app do layout.switch --name night-city` → status `night-city`, `errors: []`; screenshot `m7-active-night-city.png`; switch `agent-usage` → baseline shared/view; switch `main` → `errors: []`, screenshot `m7-active-main.png`; switch back `agent-usage` → shared hash `F7F2920B…E280`, view `DC820D7F…45A3`; screenshots `m7-active-agent-usage.png`. |
| OpenCode active checks | `opencode --version` → v2.6.7; `opencode debug config` → 28,704 chars, 2 documents, no error-like lines; `opencode plugin list` → ponytail 5.3.3; `opencode reload` → "Configuration reloaded"; after retry plugin list still ponytail 5.3.3. |
| Active profile standalone | `powershell.exe -ExecutionPolicy Bypass -File check-active-profile.ps1` → PS 5.1.26100.7019, `ProfileExists=True`, `prompt` function, colored output; in `nc-git-demo`: `main` yellow branch, two-line prompt, exit 0. |
| Protected file comparison | All 6 OpenCode protected hashes match baseline; Herdr static protected (`keys.json`, `settings.json`, `shared.json`, `view.json`, `layouts/agent-usage.json` and other shipped layouts/mod files) match baseline; no `*.error` files (0). |
| Runtime state delta classification | Active home baseline 590 → current 596 files. Added: 3 NIGHT CITY targets (`themes/night-city.json`, `layouts/night-city.json`, `layouts/night-city.svg`) + `mods/tabs/jsconfig.json`, `mods/tabs/gpui-kit.d.ts` (written by gpui-shell when the shipped `tabs` mod loaded; same files appear in isolated homes; not NIGHT CITY-authored), `data/agents/store.json` (app-managed). Changed: `data/sheet-side/store-cbdbec780f143f28.json`, `data/sheet-tabs/store.json` (app-managed state). |
| IT-07 idempotence | Re-ran integration script → six `SKIP identical`, `INTEGRATION complete: 0 target(s) written`, exit 0; target hashes unchanged. |

## 5. Rollback drill and re-integration (RB-02…RB-05, RB-07)

1. Starting state: integrated, active layout `agent-usage`, status `errors: []`, shared/view at baseline hashes.
2. Removed the six NIGHT CITY targets; removed created empty dirs `Documents\WindowsPowerShell` and `.config\opencode\themes`.
3. Post-rollback: all six absent; `herdr-app status` → layout `agent-usage`, `errors: []`, same shared/view hashes; static protected hashes match baseline; `opencode reload` OK, `debug config` error-free, `plugin list` → ponytail 5.3.3; standalone `powershell.exe` → stock prompt, `ProfileExists=False`, exit 0.
4. Re-ran integration script → `COPIED` ×6, exit 0; all six target hashes matched expected.
5. Post-reintegration: status layout `agent-usage`, `errors: []`; OpenCode debug config/plugin list clean; active profile loaded (`ProfileExists=True`, colored two-line prompt), exit 0.
6. Re-verified AC-FR-001/002: switched to `night-city` → status `night-city`, `errors: []`, screenshot `m7-reintegrated-night-city.png`; switched back to `agent-usage` → shared/view hashes baseline, `errors: []`, final static protected match `True`, targets hashes match.
7. RB-06 (escape hatch `ctrl-alt-shift-escape`): documented in `API_CONTRACTS.md` §3 as built-in/non-rebindable. Not triggered, to avoid resetting the user's active layout/keys; manual verification recommended. No active state was reset.

## 6. Acceptance criteria and test results

| Criterion / test | Result | Evidence / notes |
|---|---|---|
| AC-FR-008 (full keyboard) | **PARTIAL** | `keys.json` hash identical to baseline; binding map intact (`ctrl-shift-b` → `layout.toggle:sidebar`, `ctrl-shift-u` → `agent-usage-tabs.open-usage`, `layouts:agent-usage` preserved, `ctrl-alt-shift-escape` built-in). Bound commands were exercised via CLI in isolated/active app; physical keypresses and plain Ctrl+R were not injected. See VALIDATION_REPORT. |
| AC-NFR-002 configuration isolation | **PASS (protected configs) with runtime-state note** | Protected static hashes identical; only 6 manifest targets added; no repo path in integrated files; no Herdr-owned shipped file edited. App-managed runtime deltas (3 new, 2 changed) classified in §4. |
| AC-NFR-003 reversibility | **PASS** | Manifest complete; guard tested (IT-08); rollback drill clean; re-integration byte-identical; idempotence run skip-all. |
| AC-NFR-006 error resilience | **PASS (tested paths)** | Validator self-test; no `*.error`; status errors `[]` after integration, switches, rollback, re-integration; OpenCode debug config clean. Branch A Starship guard N/A (Branch B). |
| AC-NFR-007 security / secrets | **PASS** | Validator secret scan clean; backups contain only manifest + hash lists; no `service.json`/`auth.json`/`account.json` in repo or backups; no custom mods or new dependencies. |
| AC-FR-001 / AC-FR-002 / AC-FR-010 / AC-FR-011 regression | **PASS (with M5 active-TUI caveat)** | Theme/layout/preview integrate; Settings picker (M8) shows NIGHT CITY preview; OpenCode clean; active pre-existing TUI retains prior theme until restart (isolated fresh TUI proves theme). |
| IT-01…IT-08 | **PASS** | See VALIDATION_REPORT §4. |
| RB-02…RB-05, RB-07 | **PASS** | See §5. RB-06 documented only. |

## 7. Known issues, deviations, unverified

1. **Active TUI theme:** The live OpenCode TUI process predates integration; `cli.json`/theme are active and `opencode reload` succeeded, but the running TUI keeps its previous rendering until restarted. Fresh isolated TUI with identical theme/selector shows NIGHT CITY theme. Restarting the live session was out of scope to avoid interrupting the user's running agent.
2. **gpui-shell generated files:** Loading `night-city` caused gpui-shell to write `mods/tabs/jsconfig.json` and `mods/tabs/gpui-kit.d.ts` into the active Herdr home (also generated in isolated homes). These are app-generated, not NIGHT CITY files; rollback did not remove them (documented).
3. **OpenCode reload transient:** One immediate `plugin list` after reload returned `No plugins found`; next calls listed ponytail 5.3.3. Final state verified.
4. **Escape hatch untested:** Not triggered to preserve active session; documented only.
5. **No active TUI restart or change of active layout:** Active layout remains `agent-usage`; user can switch to `night-city` manually (`layout.switch --name night-city` or Ctrl+Shift+L).

## 8. Rollback instructions

1. Ensure active Herdr layout is `agent-usage` (or another pre-existing layout): `herdr-app do layout.switch --name agent-usage`.
2. Delete the six targets:
   - `%USERPROFILE%\.config\herdr-app\themes\night-city.json`
   - `%USERPROFILE%\.config\herdr-app\layouts\night-city.json`
   - `%USERPROFILE%\.config\herdr-app\layouts\night-city.svg`
   - `%USERPROFILE%\Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1`
   - `%USERPROFILE%\.config\opencode\themes\night-city.json`
   - `%USERPROFILE%\.config\opencode\cli.json`
3. Remove `Documents\WindowsPowerShell` and `.config\opencode\themes` only if empty (they were created by integration).
4. Run `opencode reload`, then confirm `opencode debug config` error-free and `opencode plugin list` shows `ponytail 5.3.3`.
5. Open a new `powershell.exe` → stock prompt, no error.
6. Verify `herdr-app status` → `errors: []`, and re-check baseline hashes in `backups/20261229-152936/`.
7. No pre-existing target file needs restoring; app-generated `mods/tabs/{jsconfig.json,gpui-kit.d.ts}` and runtime `data/*` files are not NIGHT CITY targets.
8. Full log: `docs/INTEGRATION_LOG.md`; validation evidence: `docs/VALIDATION_REPORT.md`.
