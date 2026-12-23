# PaiVate (ไปเวท) — Shared AI Engineering Guide

This file is the **single source of truth** for all AI coding assistants (**Claude**, **Gemini**, Antigravity, Claude Code, Gemini CLI, etc.) working on **PaiVate**.

> **Brand identity:** **PaiVate (ไปเวท)** — Thai-English wordplay combining **ไป** (go/explore) + **Private** (privacy), phonetically echoing **ไปเว็บ** (go to the web).

---

## 1. Project Overview & Tech Stack

Minimalist, privacy-first mobile web browser inspired by "C Browser" (iOS primary, Android compatible).

- **Framework:** React Native `0.88.1` + Expo SDK `~58.1.0` + React `19.3.0` + TypeScript `~6.0.3` (`strict: true`)
- **Web Engine:** `react-native-webview` (`14.0.1`)
- **State Management:** `zustand` (`^5.1.0`) + `@react-native-async-storage/async-storage` (`2.2.0`)
- **Hardware & Security:** `expo-local-authentication` (Face ID / Passcode), `expo-haptics`, `expo-blur`, `expo-constants`
- **UI & Animation:** `lucide-react-native`, `react-native-safe-area-context`, `react-native-reanimated` (`4.7.1`), `react-native-svg`
- **Build Target:** iOS primary (configured with `eas.json` for `development`, `preview`, `production`)

---

## 2. CRITICAL: Windows + Google Drive Build Architecture

This workspace lives on Google Drive (`E:\My Drive\ส่วน ทข.ปข.10\เว็บ\PaiVate`). Running `npm install` directly inside Google Drive fails with `TAR_ENTRY_ERROR` due to virtual filesystem locking.

- **Source of Truth (EDIT HERE ONLY):** `e:\My Drive\ส่วน ทข.ปข.10\เว็บ\PaiVate`
- **Local Build & `node_modules` Cache (DO NOT EDIT CODE HERE):** `%LOCALAPPDATA%\PaiVate\build`

### Mandatory Commands (run from project root in PowerShell)
```powershell
# Sync source + assets to local build cache and run TypeScript check (tsc --noEmit)
.\scripts\sync-build.ps1 -Check

# Sync and start Expo dev server (preview on Expo Go / Simulator)
.\scripts\sync-build.ps1 -Start

# Sync and start Expo with clean cache or tunnel (for testing on physical iPhone on different Wi-Fi)
.\scripts\sync-build.ps1 -Start -Clear
.\scripts\sync-build.ps1 -Start -Tunnel

# Sync and run Expo Doctor health check
.\scripts\sync-build.ps1 -Doctor

# Safely install a new Expo/npm package (installs in local cache and syncs package.json back)
.\scripts\install-pkg.ps1 <package-name>
```

**NEVER** run `npm install`, `npx expo install`, or create `node_modules/` directly inside `E:\My Drive\...`.

---

## 3. Repository Structure

```text
PaiVate/
├── AGENTS.md                         # Single source of truth for all AIs
├── CLAUDE.md                         # Claude Code entry instructions
├── GEMINI.md                         # Gemini CLI / Antigravity entry instructions
├── docs/
│   ├── PROGRESS.md                   # Shared status, backlog & AI session handoff log
│   ├── BUG_LOG.md                    # Shared bug tracker: root cause, fixes tried & outcomes
│   ├── PROJECT_SUMMARY.md            # High-level project reference & command cheat sheet
│   └── CARPLAY_SETUP.md              # Native iOS CarPlay Audio build & entitlement guide
├── scripts/
│   ├── sync-build.ps1                # Sync workspace -> %LOCALAPPDATA%\PaiVate\build (+ Check/Doctor/Start)
│   └── install-pkg.ps1               # Safe dependency installer syncing package.json back
├── App.tsx                           # Root SafeAreaProvider + MainBrowserScreen + PrivacyOverlay
├── index.ts                          # Expo entry point
├── app.json                          # Expo app config, iOS Face ID permission, scheme "paivate"
├── eas.json                          # EAS Build profiles (development / preview / production)
├── package.json
├── tsconfig.json                     # extends expo/tsconfig.base, strict: true
├── assets/                           # App icons & splash screen
└── src/
    ├── types/index.ts                # Core interfaces (Tab, Bookmark, HistoryItem, AppSettings, ThemePalette)
    ├── theme/colors.ts               # 60-30-10 color system (Light, Dark, Private)
    ├── i18n/translations.ts          # Thai (default) & English UI strings
    ├── utils/
    │   ├── urlHelper.ts              # URL vs search detection, display host, favicon, external schemes, downloads
    │   ├── adBlockRules.ts           # Ad/tracker domain blocklist + cosmetic CSS & scroll-direction injected JS
    │   └── userAgents.ts             # iOS Safari Mobile & macOS Safari Desktop UAs
    ├── store/
    │   ├── useTabsStore.ts           # Normal tabs persisted; Private tabs strictly memory-only
    │   ├── useBookmarksStore.ts      # Bookmarks, folders, and Speed Dial shortcuts
    │   ├── useHistoryStore.ts        # Browsing history (capped at 500 items, never records private tabs)
    │   └── useSettingsStore.ts       # Language, theme, search engine, ad-block, app lock, privacy blur
    ├── components/
    │   ├── BrowserView.tsx           # WebView wrapper (Normal/Private isolation, ad-block, schemes, downloads, errors)
    │   ├── AddressBar.tsx            # Smart URL/search input, security/private icon, progress bar, auto-hide
    │   ├── BottomToolbar.tsx         # Back, Forward, Share, Tab Count badge, Menu, auto-hide
    │   ├── TabSwitcherModal.tsx      # 2-column grid, Normal/Private segmented switch, Quick Burn button
    │   ├── SpeedDial.tsx             # New tab page with PV logo, search box, editable shortcuts grid
    │   ├── PageMenuModal.tsx         # Bottom sheet quick actions (bookmark, desktop site, reload, screens)
    │   └── PrivacyOverlay.tsx        # AppState privacy blur + Face ID / Passcode unlock overlay
    └── screens/
        ├── MainBrowserScreen.tsx     # Orchestrates browser UI, WebView, modals, and stores
        ├── BookmarksScreen.tsx       # Bookmarks & folder management
        ├── HistoryScreen.tsx         # Searchable history with individual & clear-all delete
        └── SettingsScreen.tsx        # General, Appearance, Privacy settings + dynamic app version footer
```

---

## 4. Non-Negotiable Coding & Privacy Rules

1. **Strict TypeScript (`zero any`):** Never introduce `any`, `@ts-ignore`, or unsafe casts. Always verify with `.\scripts\sync-build.ps1 -Check` (`tsc --noEmit`).
2. **Strict Private Mode Isolation:**
   - Private tabs (`isPrivate: true`) MUST NEVER be persisted to `AsyncStorage` (keep `partialize` in `useTabsStore.ts` filtering them out).
   - Private tabs MUST NEVER record entries in `useHistoryStore.ts`.
   - WebView for private tabs MUST keep `incognito={true}`, `cacheEnabled={false}`, `thirdPartyCookiesEnabled={false}`, `sharedCookiesEnabled={false}`, and `domStorageEnabled={false}`.
   - Quick Burn MUST wipe all private tabs, clear WebView cache, increment `privateBurnCounter`, and trigger haptic feedback.
3. **Design System (60-30-10 Rule):**
   - **Design C (owner, 2026-12-24):** address pill on top, Home / Tabs / Menu below, plain rows without cards. Colours come only from `src/theme/colors.ts`; shared rows, buttons, sheets and dialogs from `src/components/ui.tsx`. Never hardcode white on the accent, use `theme.onAccent`. A test checks 4.5:1 contrast.
   - **Normal Light/Dark:** neutral page with one blue accent (`#0F6B8F` light / `#7CC7E6` dark) for selection, switches and the primary button.
   - **Private Mode:** `#17132A` surfaces with a violet accent `#B7A4FF`; violet is used nowhere else.
   - Preserve scroll auto-hide behavior on `AddressBar`. `BottomToolbar` **hides 3 s after the last touch and returns on any touch** (owner request 2026-12-24, replaces "always visible" of 2026-11-29); it floats over the page so nothing moves. Home shortcuts are only Chrome and Google Maps by default (owner request 2026-12-24).
4. **Trilingual i18n (Thai Default + English + Simplified Chinese):**
   - Every user-facing string MUST be added to `TranslationStrings` and all three dictionaries (`th`, `en`, and `zh`) in `src/i18n/translations.ts`. Do not hardcode UI labels in components.
5. **Storage & Branding Consistency:**
   - All `AsyncStorage` persist keys must use the `paivate-*-v1` naming pattern.
   - `SettingsScreen` footer must always display the version dynamically from `Constants.expoConfig?.version`.
6. **WebView Edge Cases:**
   - Keep custom URL scheme prompts (`tel:`, `mailto:`, `line://`, etc.), download confirmation prompts, and offline/HTTP 5xx error fallback views working cleanly.
7. **Mandatory Version Bump on Every Code Change (Permanent Owner Rule — 2026-12-01):**
   - **Version Format (Permanent):** `YYYY.MMDD.HHmm` (`0000.0000.0000`, local ICT time, e.g. `2026.1201.0710`).
   - Every time app source code (`src/`, `assets/`, `plugins/`, or `app.json`/`package.json` functional config) is updated, you **MUST** bump the app version before committing:
     - Run `.\scripts\bump-version.ps1` (generates current `YYYY.MMDD.HHmm` timestamp automatically, or pass `-SetVersion 2026.1201.0710`).
     - This updates `expo.version` in `app.json`, `version` in `package.json`, increments `expo.android.versionCode` (+1), and increments `expo.ios.buildNumber` (+1) together (verified by `npm test`).
     - Docs-only commits do not need a version bump.
     - Always verify `SettingsScreen` shows the version dynamically from `Constants.expoConfig?.version` and update `download-site/index.html` + `source.json` whenever publishing a new `.apk`/`.ipa` build.

---

## 5. Multi-AI Collaboration Protocol (Claude <-> Gemini)

Follow this checklist every session so Claude and Gemini can hand off work cleanly without conflicts or lost context:

1. **Before coding:**
   - Read `docs/PROGRESS.md` to see the exact latest status, known issues, and next priority.
   - Read `docs/BUG_LOG.md` before investigating or fixing any bug so you never repeat a previously failed fix.
   - Run `git status` and `git log -n 5 --oneline` to inspect recent commits from the other AI.
2. **During work:**
   - Edit files ONLY in the workspace (`PaiVate`), never inside `%LOCALAPPDATA%\PaiVate\build`.
   - Keep diffs focused and modular; avoid unrelated formatting churn across untouched files.
   - **Bug & Fix Logging (Mandatory):** Whenever you discover, troubleshoot, or fix a bug (code, WebView, build, or tooling), log it in `docs/BUG_LOG.md` with: **Bug ID, Date/AI, Files, Status, Symptom & Root Cause, Fix Attempted/Applied, and Outcome** (including failed attempts so the next AI knows what didn't work).
3. **Before finishing / handing off:**
   - Run `.\scripts\sync-build.ps1 -Check` and `npm test` and confirm **0 TypeScript errors** and all tests pass.
   - Update `docs/PROGRESS.md` (status checkboxes + a new row in the **AI Session Handoff Log** with date, AI tool/model, summary, verification status, and next step) and update `docs/BUG_LOG.md` if any bug was found or fixed.
   - Commit cohesive changes in Git using conventional commit prefixes (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`) when appropriate, or clearly state uncommitted changes in the handoff note.

---

## 6. Owner Deployment & Distribution Preferences (Permanent — Do Not Re-Ask)

- **iPhone Installation Channel (Standalone App, Free \$0):** The owner installs **PaiVate** on their iPhone as a **standalone native `.ipa` app** via **SideStore** (`iLoader` on Windows + `LocalDevVPN` on iPhone) — **NOT** Expo Go for daily use and **NOT** a paid Apple Developer account. Do not re-ask which iPhone installation method the owner prefers.
- **Unsigned `.ipa` Build Pipeline:** Built free on GitHub Actions (`.github/workflows/build-ios-ipa.yml`, `runs-on: macos-26`, `PAIVATE_SIDELOAD=1` so `plugins/withCarPlay.js` omits the restricted `com.apple.developer.carplay-audio` entitlement while keeping Background Audio).
- **Web Download Portal & SideStore Source:** Hosted on Vercel project `paivate` (`noteratchas-projects`) at `https://paivate.vercel.app` (direct Android `.apk` at `/downloads/PaiVate-v<version>-android.apk`, direct iOS `.ipa` at `/downloads/PaiVate-v<version>-unsigned.ipa`, SideStore feed at `/source.json`). Always deploy updates via `.\scripts\deploy-download-site.ps1` (stages in `%LOCALAPPDATA%\PaiVate\download-site` to avoid Google Drive locks; reads from `%LOCALAPPDATA%\PaiVate\releases\` or explicit `-IpaPath` / `-ApkPath`).
- **Android Build & Testing Pipeline (Active):** Built free on GitHub Actions (`.github/workflows/build-android-apk.yml`, `runs-on: ubuntu-latest`, JDK 21, `arm64-v8a,armeabi-v7a`, package ID `com.noteratcha.paivate` — avoids Windows Ninja 260-char `MAX_PATH` issue `BUG-021`). Primary Android test device: **TCL 60R 5G (`T519H`, Android 15)** via Wireless ADB; target car device: **AION V CarPlay AI Box** via 1-tap `.apk` from `https://paivate.vercel.app`.
