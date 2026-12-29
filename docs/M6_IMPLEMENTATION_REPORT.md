# NIGHT CITY — M6 Implementation Report (PowerShell Prompt, Branch B)

Date: 2026-12-29
Requirements: FR-006, NFR-005 · Acceptance: AC-FR-006, AC-NFR-005 · Tests: WC-01…WC-05, CV-03, CV-04, RB-05

## 1. Branch decision

**Branch B — pure Windows PowerShell 5.1 prompt.** `where.exe starship` / `Get-Command starship` returned nothing; Starship is not installed; no dependency was added (D-003 default). `starship/starship.toml` was **not** created; `starship/` remains empty.

## 2. Modified / created files

| Path | Action | Notes |
|---|---|---|
| `powershell/profile.ps1` | created | SHA-256 `C0941D9BEB9BC48CF49A19A423ED67C3486892258FFB5F2B28F28984330D81A8`. ASCII-only bytes; PS 5.1 syntax; idempotent; no repo paths, network, or background jobs. |
| `tools/validate-night-city.ps1` | modified | Added profile checks: PS 5.1 parser, PS7 syntax/pwsh scan, ASCII bytes, palette hexes, prompt contract (`global:prompt`, ANSI role colors, reset). |
| `docs/evidence/m6-prompt-*.png` | created | Herdr terminal prompt captures (6 files, see §4). |
| `docs/M6_IMPLEMENTATION_REPORT.md` | created | This report. |
| `docs/PROTOTYPE_NOTES.md` | appended | M6 section. |

Active integration of the profile (`%USERPROFILE%\Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1`, parent directory ABSENT) happened in M7 with backup first.

## 3. Prompt design

- Line 1: cyan directory (`#00E5FF` → ANSI 24-bit `38;2;0;229;255`), home shortened to `~`; in a Git repository appends branch: yellow (`#FCE300` → `252;227;0`) when clean, magenta (`#FF2E63` → `255;46;99`) with `*` when dirty.
- Line 2: yellow `❯` (built from `[char]0x276F`); failed previous command prepends magenta `✗` (`[char]0x2717`).
- Git context: probes ancestors for `.git`, then a single call `git -C <location> status --porcelain=v2 --branch` per render; restores `$LASTEXITCODE`; preserves `$?` check at entry.
- No Starship guard needed in Branch B; absence of Starship has no effect.

## 4. Validation commands and results

| Check | Command / result |
|---|---|
| Static validator | `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools\validate-night-city.ps1` → `PASS powershell\profile.ps1 (PS 5.1 parse)`, `PASS ... (prompt contract)`, palette/secrets PASS; `SKIP starship\starship.toml (not present)`; exit 0. |
| Self-test | 35 PASS / 0 FAIL (includes prompt contract and PS 5.1 checks). |
| PS 5.1 parse | `$e=$null;$t=$null;[void][System.Management.Automation.Language.Parser]::ParseFile('powershell\profile.ps1',[ref]$t,[ref]$e); $e.Count` → 0 errors. |
| Syntax/encoding scan | No `pwsh`, `??`, `?.`, `-Parallel`; non-ASCII bytes = 0; environment has no `pwsh`. |
| Standalone behavior in PS 5.1.26100.7019 | Non-repo home: directory cyan, yellow `❯`, no Git text/errors. `nc-git-demo`: clean `main` yellow; dirty `main*` magenta; after commit clean again. Failing `cmd /c exit 1`: magenta `✗` marker; next successful command clears it. Re-sourcing profile twice: no errors / no duplicate definitions. |
| Herdr terminal behavior | Isolated Herdr with PS 5.1 prompt: `m6-prompt-nonrepo.png`, `m6-prompt-clean.png`, `m6-prompt-dirty.png`, `m6-prompt-error.png`, `m6-prompt-recovered.png`, `m6-prompt-herdr-repo-nogit.png`; colors and glyphs (`❯`, `✗`) rendered; `errors: []`. |
| Timing (20 renders; M8 rerun) | Non-repo avg **10.69 ms** (total 213.9 ms); dirty repo avg **62.07 ms** (1241.3 ms); clean repo avg **62.67 ms** (1253.3 ms); baseline noop 0.007 ms. All ≤ 100 ms. |
| Active profile after M7 | `powershell.exe -ExecutionPolicy Bypass -File check-active-profile.ps1`: `PSVersion=5.1.26100.7019`, `ProfileExists=True`, `PromptCommandType=Function`, colored two-line output; temp Git demo shows `main` yellow. |
| Rollback (RB-05) | Profile removed → `ProfileExists=False`, stock prompt, exit 0, no errors; re-integration restored profile (hash match). |

## 5. Acceptance criteria results

| Criterion | Result | Evidence / notes |
|---|---|---|
| AC-FR-006 two-line prompt, yellow/cyan/magenta cues, Git context, error indicator | **PASS** | PS 5.1 tests + Herdr screenshots; dirty/clean/error/recovered states observed. |
| AC-FR-006 no errors outside repos; no hard-coded repo path at runtime | **PASS** | Non-repo renders clean; staged and active files contain no repo path (`night-city-herdr` hits = 0); repo detection walks `.git`. |
| AC-FR-006 startup/render ≤ 100 ms per render | **PASS** | Median (avg) 10.69 ms non-repo, 62.07 ms dirty, 62.67 ms clean. |
| AC-FR-006 color readability ≥ 4.5:1 | **PASS** | Cyan `#00E5FF`, yellow `#FCE300`, magenta `#FF2E63` on background (`#0B0F14`) verified by validator palette/contrast; visible in Herdr captures. |
| AC-FR-006 profile idempotent on re-source | **PASS** | Re-sourced twice without error. |
| AC-NFR-005 PS 5.1 compatibility | **PASS** | Zero parse errors, no PS7 syntax/pwsh, runs under Windows PowerShell 5.1.26100.7019 standalone and in Herdr. |
| Failure conditions (syntax error, errors in non-repo, missing git context, slow > 100 ms, hard-coded path, Starship required) | **None observed** | — |

## 6. Screenshots

| File | State |
|---|---|
| `docs/evidence/m6-prompt-nonrepo.png` | Non-repo directory (temp path), no Git info, no errors |
| `docs/evidence/m6-prompt-clean.png` | Temp Git repo, clean `main` yellow |
| `docs/evidence/m6-prompt-dirty.png` | Dirty repo, `main*` magenta |
| `docs/evidence/m6-prompt-error.png` | Failing command, magenta `✗` marker |
| `docs/evidence/m6-prompt-recovered.png` | Following success, marker cleared |
| `docs/evidence/m6-prompt-herdr-repo-nogit.png` | Repo folder that is not a Git repo, no Git text |

## 7. Known issues, deviations, unverified

1. **Branch B only:** No Starship config/init was authored or validated; Branch A schema remains unused (documented in API_CONTRACTS §9/§11).
2. **Glyph console encoding:** Captured in scripts/redirected stdout, `❯` may appear as `?` due console output encoding; in Herdr/terminal rendering the glyph renders correctly (screenshots).
3. **Large repository timing:** Typical temp repo measured; very large repositories could be slower (git status cost scales with repo size). Not measured on a large repo.
4. **Physical profile loading in Windows Terminal:** Standalone PS 5.1 profile load verified through `powershell.exe`; Windows Terminal was not separately exercised.
5. **No global environment changes:** `STARSHIP_CONFIG` unset; no PATH edits.

## 8. Rollback

- Delete `%USERPROFILE%\Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1`; remove `Documents\WindowsPowerShell` only if it is empty (created by integration); open a new `powershell.exe` session → stock prompt, no error (verified in RB-05).
- No `starship.toml` or Starship dependency to uninstall.
- Repo rollback: delete `powershell/profile.ps1` and revert validator changes/docs. Full active rollback in `docs/INTEGRATION_LOG.md`.
