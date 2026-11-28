# PaiVate — Gemini Instructions

See `AGENTS.md` (authoritative architecture, coding rules, and build workflow) and `docs/PROGRESS.md` (current status, backlog, and handoff log).

## Gemini / Antigravity Workflow Notes
- **Startup check:** Read `docs/PROGRESS.md` and check `git status` / `git log -n 5 --oneline` before editing so changes stay aligned with any work done in Claude.
- **Google Drive constraint:** Never run `npm install` in `E:\My Drive\...`. Always edit files in this workspace, then run `.\scripts\sync-build.ps1 -Check` (or `.\scripts\install-pkg.ps1 <pkg>` when adding packages).
- **Handoff discipline:** After verifying `.\scripts\sync-build.ps1 -Check` passes (`0 errors`), update `docs/PROGRESS.md` with what was done, verification results, and the next recommended step.
- **Language:** Communicate with the user in Thai unless asked otherwise, and keep all app strings updated in both `th` and `en` inside `src/i18n/translations.ts`.
