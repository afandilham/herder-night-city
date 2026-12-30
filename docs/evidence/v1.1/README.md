# NIGHT CITY v1.1 evidence

All PNGs were captured with `herdr-app shot` from isolated Herdr 0.1.21 homes (`HERDR_APP_HOME` and `HC_SESSION` set to test-only values) running an isolated OpenCode 2.6.7 TUI. Normal runs used `opencode/flint-v1.1-free`; the failure shot used `opencode/deepseek-v4.1-flash-free` after its free quota was exhausted. No active user terminal or Herdr layout was used as the subject.

| File | Shows |
|---|---|
| `v11-thinking-1.png`, `v11-thinking-2.png`, `v11-thinking-3.png` | Animated Thinking: ◈ / ◆ / ◈ frames in the prompt footer |
| `v11-reading.png` | ◇ Reading while the `read` tool is active |
| `v11-completed.png` | ✓ Completed after the real read flow succeeded |
| `v11-searching.png` | ⌕ Searching while `glob`/`grep` are active |
| `v11-editing.png` | ⌘ Editing while the `edit` tool is active |
| `v11-executing.png` | ⚙ Executing tools while a real shell command runs |
| `v11-tests.png` | ▰ Running tests while `bun test` runs |
| `v11-cancelled.png` | Real shell tool after double-Esc interrupt; no indicator remains |
| `v11-planning.png` | ⊞ Planning in the real Plan agent (`shift+tab`) |
| `v11-failed.png` | ✕ Failed after a real provider free-quota failure (modal visible above the TUI) |
| `v11-ascii-thinking.png`, `v11-ascii-reading.png`, `v11-ascii-completed.png` | Clean isolated run with `ascii:true`, `animation:false`: `[~]`, `[r]`, `[ok]` |
| `v11-static-thinking.png`, `v11-static-completed.png` | Clean isolated run with `ascii:false`, `animation:false`: static ◈ and ✓ |
| `log-live-main.txt` | Raw capture log for the main isolated run |
| `log-ascii-static.txt` | Raw capture log for the clean ASCII/static runs |

Notes:

- Some shots include Herdr's own "Updated to 0.1.21" toast at the bottom-right. It is the isolated Herdr app's updater notice, not part of NIGHT CITY, and does not cover the indicator.
- In the initial mixed run (`log-live-main.txt`), the final ASCII pass reused a dirty OpenCode state and did not produce a clean Completed shot. That attempt was discarded. The `v11-ascii-*` and `v11-static-*` files were re-captured from fresh isolated homes and a fresh session with `flint-v1.1-free` (`log-ascii-static.txt`); those are the ASCII/static evidence.
- `WARNING` was observed in live footer polling (`Thinking > Executing tools > Warning > Completed`), but it was too short-lived to capture as a PNG.
