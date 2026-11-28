# PaiVate — Claude Instructions

@AGENTS.md
@docs/PROGRESS.md

## Claude-Specific Workflow Notes
- **Startup check:** Always review `docs/PROGRESS.md`, `git status`, and `git log -n 5 --oneline` before making edits so you pick up cleanly from Gemini or a previous Claude session.
- **Google Drive constraint:** Never run `npm install` inside `E:\My Drive\...`. Use `.\scripts\sync-build.ps1 -Check` to sync & type-check, and `.\scripts\install-pkg.ps1 <pkg>` to add dependencies.
- **Handoff discipline:** Before ending a task, verify `.\scripts\sync-build.ps1 -Check` exits `0` and append your summary to the **AI Session Handoff Log** in `docs/PROGRESS.md`.
- **Language:** Respond to the user in Thai unless they write in English. Keep all app UI strings bilingual (`th` + `en`) in `src/i18n/translations.ts`.
