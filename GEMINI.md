# PaiVate — Gemini Instructions

See `AGENTS.md` (authoritative architecture, coding rules, and build workflow), `docs/PROGRESS.md` (current status, backlog, and handoff log), and `docs/BUG_LOG.md` (shared bug & fix history).

## Gemini / Antigravity Workflow Notes
- **Startup check:** Read `docs/PROGRESS.md`, `docs/BUG_LOG.md`, and check `git status` / `git log -n 5 --oneline` before editing so changes stay aligned with any work done in Claude.
- **Google Drive constraint:** Never run `npm install` in `E:\My Drive\...`. Always edit files in this workspace, then run `.\scripts\sync-build.ps1 -Check` (or `.\scripts\install-pkg.ps1 <pkg>` when adding packages).
- **Bug logging (Mandatory):** Whenever you discover or fix any bug, record the symptom/root cause, fix attempted/applied, and outcome in `docs/BUG_LOG.md` so no AI repeats failed attempts.
- **Handoff discipline:** After verifying `.\scripts\sync-build.ps1 -Check` passes (`0 errors`), update `docs/PROGRESS.md` with what was done, verification results, and the next recommended step.
- **Language:** Communicate with the user in Thai unless asked otherwise, and keep all app strings updated in both `th` and `en` inside `src/i18n/translations.ts`.
