# PaiVate — Claude Instructions

@AGENTS.md
@docs/PROGRESS.md
@docs/BUG_LOG.md

## Claude-Specific Workflow Notes
- **Startup check:** Always review `docs/PROGRESS.md`, `docs/BUG_LOG.md`, `git status`, and `git log -n 5 --oneline` before making edits so you pick up cleanly from Gemini or a previous Claude session.
- **Google Drive constraint:** Never run `npm install` inside `E:\My Drive\...`. Use `.\scripts\sync-build.ps1 -Check` to sync & type-check, and `.\scripts\install-pkg.ps1 <pkg>` to add dependencies.
- **Bug logging (Mandatory):** Whenever you encounter or fix a bug, record it in `docs/BUG_LOG.md` (symptom/root cause, fix attempted/applied, and outcome) so both AIs know what was tried and what worked.
- **Version Bump (Mandatory):** Whenever modifying app code, assets, or native config, ALWAYS run `.\scripts\bump-version.ps1 -Type patch` (or `-Type minor` for new features) so `app.json` (`version`, `android.versionCode`, `ios.buildNumber`) and `package.json` (`version`) advance on every code update.
- **Handoff discipline:** Before ending a task, verify `.\scripts\sync-build.ps1 -Check` exits `0` and `npm test` passes, and append your summary to the **AI Session Handoff Log** in `docs/PROGRESS.md`.
- **Language:** Respond to the user in Thai unless they write in English. Keep all app UI strings trilingual (`th`, `en`, and `zh`) in `src/i18n/translations.ts`.
