# PaiVate (ไปเวท) — Project Progress & AI Handoff Board

> Shared handoff tracker for **Claude** and **Gemini**. Update this file at the end of every meaningful coding session.

## Current Snapshot

- **App Name:** PaiVate (`v1.0.0`)
- **Workspace:** `e:\My Drive\ส่วน ทข.ปข.10\เว็บ\PaiVate`
- **Local Build Cache:** `%LOCALAPPDATA%\PaiVate\build`
- **Last Updated:** 2026-11-29
- **Last AI:** Claude Code (Opus 5.5)
- **TypeScript Status:** `tsc --noEmit` passing (`0 errors`)
- **Expo Doctor Status:** `20/20 checks passed` (after adding `react-native-worklets`)
- **Git Status:** Initialized on branch `main` (uncommitted initial baseline — set `git config user.name` & `user.email` to make first commit)
- **Runtime Preview Status:** Ready to run via `.\scripts\sync-build.ps1 -Start` (pending first live device/simulator test)

---

## Completed (MVP Foundation)

- [x] Expo SDK 58 + React Native 0.88 + TypeScript (`strict: true`) project setup
- [x] Rebranded project, configs, storage keys, UI labels, and Speed Dial badge (`PV`) to **PaiVate**
- [x] Core types ([src/types/index.ts](../src/types/index.ts)), 60-30-10 theme ([src/theme/colors.ts](../src/theme/colors.ts)), and Thai/English i18n ([src/i18n/translations.ts](../src/i18n/translations.ts))
- [x] Zustand stores with AsyncStorage persistence (`useSettingsStore`, `useBookmarksStore`, `useHistoryStore`, `useTabsStore` with memory-only Private Tabs)
- [x] `BrowserView` with Normal/Private isolation, ad/tracker domain blocking, cosmetic CSS ad-hiding, scroll-direction bridge, custom URL scheme prompt, download prompt, and error fallback
- [x] `AddressBar` (smart URL/search detection, security/private icon, progress bar, desktop/mobile toggle, scroll auto-hide)
- [x] `BottomToolbar` (back, forward, share, tab count badge, menu, scroll auto-hide)
- [x] `TabSwitcherModal` (2-column card grid, Normal/Private segmented switch, Quick Burn with Haptics)
- [x] `SpeedDial` (customizable shortcuts grid with favicons + private mode banner)
- [x] `BookmarksScreen` (folder filter + add/edit/delete), `HistoryScreen` (search + clear), `SettingsScreen` (`v1.0.0` footer)
- [x] `PrivacyOverlay` (AppState background blur + Face ID / Passcode unlock)
- [x] `app.json` (iOS Face ID permission, scheme `paivate`) & `eas.json` build profiles
- [x] Multi-AI collaboration setup (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `docs/PROGRESS.md`), build sync scripts (`scripts/sync-build.ps1`, `scripts/install-pkg.ps1`), and Git initialization
- [x] Background Audio & AirPlay Media (CarPlay-ready): `UIBackgroundModes: ["audio"]` in `app.json`, `allowsAirPlayForMediaPlayback`, `allowsPictureInPictureMediaPlayback`, `mediaHelper.ts` visibility guard, and bilingual toggle in `SettingsScreen`
- [x] Native iOS CarPlay Audio Expo Config Plugin (`plugins/withCarPlay.js` + `plugins/ios/CarPlaySceneDelegate.swift`) wired in `app.json` + `scripts/sync-build.ps1`, with setup guide in `docs/CARPLAY_SETUP.md`
- [x] AION V Car Screen Mode (Landscape / large touch UI auto-enabled on wide landscape displays + Settings toggle) & FREE Android `.apk` EAS Build config (`eas.json` + `scripts/build-apk.ps1`)

---

## Next Up (Prioritized Backlog)

### P0 — Runtime Verification
- [x] Run `.\scripts\sync-build.ps1 -Start` and test on real iPhone (Expo Go or Dev Build) / Simulator — running on iPhone via Expo Go (2026-11-28)
- [ ] Verify auto-hiding `AddressBar` & `BottomToolbar` scroll animation smoothness with Reanimated 4
- [ ] Verify Private Mode (`incognito`, Quick Burn, no history leakage) and `PrivacyOverlay` (App Switcher blur + Face ID)
- [x] Verify `expo-doctor` passes with zero critical warnings (`20/20 checks passed`)

### P1 — Branding & Release Readiness
- [ ] Design & replace custom **PaiVate** app icons (`assets/icon.png`, `splash-icon.png`, `android-icon-*.png`, `favicon.png`)
- [ ] Replace placeholder `com.yourcompany.paivate` in `app.json` (`ios.bundleIdentifier` & `android.package`) with real identifier
- [ ] Configure EAS (`eas login` + `eas build:configure`) and test iOS `preview` build for TestFlight

### P1 — PaiVate Pro (Split Screen = flagship, paid in future)
- [x] Gating layer ready: `src/utils/premium.ts` (`PAYWALL_ENABLED = false`, `canUseFeature`) + `src/store/useSubscriptionStore.ts` (`isPremium`, persist key `paivate-subscription-v1`); Split Screen marked **PRO** in UI
- [ ] Choose pricing & IAP provider (RevenueCat recommended) — needs Apple Developer account + EAS Development Build (IAP does not work in Expo Go)
- [ ] Real paywall screen (replace placeholder `Alert` in `MainBrowserScreen.handleToggleSplitView`), restore purchases, set `isPremium` only from verified receipts, then flip `PAYWALL_ENABLED`

### P2 — Browser Experience Enhancements
- [ ] Keep recently used tab WebViews mounted (or save scroll position) so switching tabs doesn't reload the active page
- [ ] Add Find-in-Page (`ค้นหาในหน้าเว็บ`) via injected JS in `PageMenuModal`
- [ ] Add Pull-to-refresh polish, SSL certificate / site info sheet, and enhanced download handling
- [ ] Add unit tests (Vitest/Jest) for `urlHelper.ts`, `adBlockRules.ts`, and Zustand stores

---

## Known Notes & Technical Constraints

1. **Google Drive `node_modules` limitation:** Never run `npm install` in `E:\My Drive\...`. Always use `.\scripts\sync-build.ps1` and `.\scripts\install-pkg.ps1` targeting `%LOCALAPPDATA%\PaiVate\build`.
2. **Tab switching behavior (MVP):** `MainBrowserScreen.tsx` currently renders a single `<BrowserView>` keyed by `tab.id`, so switching between open tabs remounts the WebView and reloads the URL. Tracked under P2.
3. **Ad-block counter scope:** `shouldBlockRequest` intercepts navigation/frame loads in `onShouldStartLoadWithRequest`; cosmetic ad hiding runs in-page via `AD_BLOCK_INJECTED_JS` without incrementing `blockedAdsCount`.
4. **Native modules in Expo Go vs Dev Build:** `expo-local-authentication` (Face ID) requires a real iOS device / EAS Development Build to fully test Face ID prompt with custom `NSFaceIDUsageDescription` (Expo Go shows Expo Go's default prompt).

---

## AI Session Handoff Log

| Date (ICT) | AI | Summary of Changes | Verification | Recommended Next Step |
| :--- | :--- | :--- | :--- | :--- |
| 2026-11-28 18:50 | Gemini (Antigravity) | Built complete MVP browser, rebranded from `c-browser` to **PaiVate**, updated storage keys and UI strings (`th`/`en`). | `npx tsc --noEmit` passed (0 errors) | Set up multi-AI collaboration workflow and sync `assets/` to build cache |
| 2026-11-28 19:12 | Gemini (Antigravity) | Added `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `docs/PROGRESS.md`, `scripts/sync-build.ps1`, `scripts/install-pkg.ps1`; installed missing peer dep `react-native-worklets`; updated `.gitignore` (`desktop.ini`) & `package.json` (`typecheck`); synced `assets/` to `%LOCALAPPDATA%\PaiVate\build`; ran `git init -b main`. | `tsc --noEmit`: 0 errors · `expo-doctor`: 20/20 passed | Set Git `user.name`/`user.email` for first commit, then run `.\scripts\sync-build.ps1 -Start` to live-test on phone/simulator |
| 2026-11-28 19:56 | Gemini (Antigravity) | Added Background Audio & AirPlay Media (CarPlay-friendly): `UIBackgroundModes: ["audio"]` in `app.json`, `src/utils/mediaHelper.ts`, WebView AirPlay/PiP props in `BrowserView.tsx`, `backgroundAudioEnabled` setting in `useSettingsStore.ts` + `SettingsScreen.tsx` + `translations.ts` (`th`/`en`). | `.\scripts\sync-build.ps1 -Check` passed (0 errors) | Live-test on iPhone / CarPlay audio & AirPlay, or optionally add native CarPlay Audio templates later via EAS Dev Build |
| 2026-11-28 20:01 | Gemini (Antigravity) | Added Native iOS CarPlay Audio Expo Config Plugin (`plugins/withCarPlay.js` + `plugins/ios/CarPlaySceneDelegate.swift`) injecting `com.apple.developer.carplay-audio`, `UIApplicationSceneManifest`, and Swift CarPlay templates (`CPTabBarTemplate`, `CPListTemplate`, `CPNowPlayingTemplate`); updated `app.json`, `scripts/sync-build.ps1`, and created `docs/CARPLAY_SETUP.md`. | `tsc --noEmit`: 0 errors · `expo-doctor`: 20/20 · `expo config --type introspect` verified | Replace `com.yourcompany.paivate` with real Bundle ID, request CarPlay Audio entitlement from Apple, then run EAS Build (`preview`) |
| 2026-11-28 21:42 | Gemini (Antigravity) | Added AION V Car Screen Mode (`carModeEnabled` + auto-detection on wide landscape `width >= 720 && width > height`) with larger touch targets across `AddressBar`, `BottomToolbar`, `SpeedDial`, and 3-column `TabSwitcherModal`, plus free Android `.apk` EAS Build config (`eas.json`) and `scripts/build-apk.ps1`. | `tsc --noEmit`: 0 errors · `expo-doctor`: 20/20 passed | Run `.\scripts\build-apk.ps1` (sign in to free Expo account) to generate `.apk` for AION V CarPlay AI Box, or customize app icon first |
| 2026-11-28 22:35 | Claude Code (Opus 5.5) | Fixed page reloading on every link tap: `BrowserView.tsx` fed WebView-reported URLs (`tab.url`) back into `source`, re-triggering loads. Now `source` is local state that changes only on user-requested URLs, tab switch, or WebView remount (desktop toggle / Quick Burn); error-view Retry remounts on the current `tab.url`. First live run on iPhone via Expo Go (Expo account login required for CLI + Expo Go). | `.\scripts\sync-build.ps1 -Check` passed (0 errors) · user verified on iPhone (Expo Go): no reload on link taps | Continue P0 runtime checklist (scroll auto-hide, Private Mode/Quick Burn, PrivacyOverlay); possible duplicate history entries per page load still open |
| 2026-11-28 22:50 | Claude Code (Opus 5.5) | History dedup: `useHistoryStore.addHistoryItem` already merged consecutive identical URLs; now compares via `toHistoryKey` (ignores `#fragment` and trailing slash) so in-page anchors / hash routing / `/x` vs `/x/` no longer create extra entries. Non-consecutive revisits (A→B→A) still add a new entry by design. | `.\scripts\sync-build.ps1 -Check` passed (0 errors) · awaiting user retest on iPhone | Decide whether History should keep one entry per URL (move to top) instead of one per visit |
| 2026-11-28 23:00 | Claude Code (Opus 5.5) | Default Speed Dial changed to Google, YouTube, iQIYI, Viu, HBO Max, WeTV, Netflix, Google Maps (`useBookmarksStore.ts`). Added persist `version: 1` + `migrate` that swaps in the new set only when the stored Speed Dial still equals the old 6 defaults (user customisations untouched). | `.\scripts\sync-build.ps1 -Check` passed (0 errors) · user verified on iPhone: 8 icons shown | Check which streaming sites actually play inside WebView on iOS (DRM / "open in app" redirects for Netflix, HBO Max) |
| 2026-11-28 23:20 | Claude Code (Opus 5.5) | Split Screen: new `src/components/SplitMapsPane.tsx` (dedicated always-mounted Google Maps WebView, not a tab: no history, survives tab switch/Quick Burn; blocks app-jump schemes; geolocation on) shown as primary 60% pane in `MainBrowserScreen` (row in landscape, column in portrait), active tab = secondary 40%. Toggle in `PageMenuModal` (⋯ menu), swap-sides + close buttons in the pane header. Settings `splitViewEnabled` / `splitSwapped` (types + store), th/en strings, `NSLocationWhenInUseUsageDescription` in `app.json`. | `.\scripts\sync-build.ps1 -Check` passed (0 errors) · user verified on iPhone: split screen works | Verify Maps location + "open in app" behaviour inside WebView; consider draggable divider / configurable primary URL |
| 2026-11-28 23:40 | Claude Code (Opus 5.5) | Split Screen draggable divider: new `src/components/SplitDivider.tsx` (PanResponder bar with grip, haptic on grab, larger in car layout; handles swapped sides) + `src/utils/splitRatio.ts` (default 0.6, clamped 0.25–0.75). `MainBrowserScreen` sizes panes by `flex: ratio / 1-ratio`, live during drag, persisted as `splitRatio` in settings on release. | `.\scripts\sync-build.ps1 -Check` passed (0 errors) · user verified on iPhone: drag resize works | Check drag smoothness with two live WebViews resizing |
| 2026-11-28 23:59 | Claude Code (Opus 5.5) | Split Screen promoted to flagship: feature card with **PRO** badge at top of Speed Dial (home), new Split button in `BottomToolbar` (all pages), all entry points share `handleToggleSplitView` in `MainBrowserScreen` (haptic on enable, placeholder paywall Alert when not entitled). Added Pro gating layer (`src/utils/premium.ts`, `src/store/useSubscriptionStore.ts`) — paywall OFF, everything still free. th/en strings added. | `.\scripts\sync-build.ps1 -Check` passed (0 errors) · user verified on iPhone (card + toolbar button) | Decide pricing/IAP provider before flipping `PAYWALL_ENABLED` (see P1 — PaiVate Pro) |
| 2026-11-29 00:15 | Claude Code (Opus 5.5) | Maps pane stays in PaiVate (user choice A): `SplitMapsPane` blocks Google Maps app hand-off ("Start" navigation) — non-web schemes plus https patterns (`dir_action=navigate`, `nav=1`, `comgooglemapsurl`, App Store / Play Store, `/maps/app`) — and shows a throttled bilingual notice (route + blue dot still work, no voice). `__DEV__` Metro log `[PaiVate][Maps] ALLOW/BLOCK <url>` kept for diagnosing new patterns. | `.\scripts\sync-build.ps1 -Check` passed (0 errors) · user verified on iPhone: Start shows notice, stays in PaiVate | If it still leaves the app, read the `[PaiVate][Maps]` log for the Universal Link URL and add its pattern |
| 2026-11-29 00:35 | Claude Code (Opus 5.5) | Bigger map in Split Screen: `AddressBar` + `BottomToolbar` now render inside the secondary column (not full width) so the Maps pane spans the full height; `BottomToolbar` gained `compact` (buttons share width evenly in a narrow column). `SplitMapsPane` header bar replaced by a floating vertical pill (reload / swap / close) on the left edge. Secondary `BrowserView` keeps a stable tree position, so toggling split does not reload the page. `mapsPaneTitle` string now unused. | `.\scripts\sync-build.ps1 -Check` passed (0 errors) · user verified on iPhone | Check pill does not cover Google Maps controls; check toolbar fit in 25% column |
| 2026-11-29 00:55 | Claude Code (Opus 5.5) | Contained fullscreen in Split Screen: new `src/utils/fullscreenHelper.ts` (injected before content load) intercepts `requestFullscreen` / `video.webkitEnterFullscreen` and emulates the Fullscreen API (`fullscreenElement`, `exitFullscreen`, change events) so site video (YouTube) fills only its pane instead of the native iOS full-device player; posts `PSEUDO_FULLSCREEN` → `MainBrowserScreen.paneFullscreen` hides that panes bars. `BrowserView` props `containFullscreen` (= split on) / `onPseudoFullscreenChange`; flag toggled at runtime via `injectJavaScript` (no reload). | `.\scripts\sync-build.ps1 -Check` passed (0 errors) · superseded by the 01:30 row | — |
| 2026-11-29 00:08 | Gemini (Antigravity) | Created shared `docs/BUG_LOG.md` (backfilled BUG-001 through BUG-008 from both Gemini & Claude sessions with root causes, fixes tried, and outcomes) and added mandatory bug-logging rules to `AGENTS.md`, `CLAUDE.md` (`@docs/BUG_LOG.md`), and `GEMINI.md`. | Docs-only update (no code changes) | Both Claude & Gemini must now read and update `docs/BUG_LOG.md` on every bug encountered/fixed |
| 2026-11-29 01:30 | Claude Code (Opus 5.5) | Contained fullscreen finished & verified with YouTube (debugged via a dev log sink — `src/utils/devLog.ts` forwards `__DEV__` logs to `http://<metro-host>:8099/log` when a sink runs on the dev PC). Root causes found in logs: (1) desktop sites omit `playsinline`, so iOS auto-opened the native full-device player on play → helper now forces `playsinline` on every video; (2) site exit control lived outside the contained box → contain the outermost player box (`#player-container-id` first), bubble `fullscreenchange` on the element, always report `fullscreenEnabled`; (3) PaiVate's own ✕ exit button inside the box, auto-hides after 3 s, tap pane to reveal. Safety net retries leaving native fullscreen and resumes playback. Google Maps pane re-layouts (`resize`) on pane size change. BottomToolbar: always visible (AGENTS.md rule updated) and reduced to Split / Tabs / Menu — Back/Forward via edge swipe, Share moved to ☰ menu. Helper debug messages are dev-only. | `.\scripts\sync-build.ps1 -Check` passed (0 errors) · injected JS syntax-checked · user verified on iPhone (contained fullscreen, ✕ auto-hide, toolbar) | Optional: auto-dismiss Google Maps "upgrade to app" dialog; YouTube autoplay-muted is site behaviour (offer auto-unmute) |
| 2026-11-29 (after Gemini audit) | Claude Code (Opus 5.5) | Fixed all 8 audit bugs BUG-012..019 (details in `docs/BUG_LOG.md`): error view cleared on tab switch / new URL; App Lock cold-launch lock via runtime-only `hasHydrated` in `useSettingsStore` (one-shot, enabling in Settings does not re-lock; opaque cover until hydrated); WebView callbacks carry emitting `BrowserEventSource {tabId,isPrivate}`, handlers look the tab up in the store and drop events from closed/burned tabs, history requires both non-private; auto-unmute fallback uses original `muted` setter + per-element `__pvUnmuteBlocked` flag (no loop); contained fullscreen: contain flag per WebView, `PV_DEBUG` dev-only, `onLoadEnd` asks page for real state (`__pvReportFs`), bars never hidden outside Split, SPA-detached player releases scroll lock, observer waits for `documentElement`; SafeArea left/right edges; Maps resize timer cleanup; TabSwitcher segment synced during render + filler cells for uneven last row; devLog sink disables after first failure; ☰ uses new `menu` string (th/en), removed unused `mapsPaneTitle`. | `.\scripts\sync-build.ps1 -Check` passed (0 errors) · injected JS (`mediaHelper`, `fullscreenHelper`, sync wrapper) checked with `new Function` · BUG-015 fallback simulated with mock DOM in node | Gemini: final verification. On iPhone retest BUG-012/013/016/017/018 (cold-launch Face ID, landscape notch, YouTube contained fullscreen still OK) |
| 2026-11-29 (scroll-to-top) | Claude Code (Opus 5.5) | Owner request: on open the YouTube pane must start at the top (player ready). New `src/utils/pageHelper.ts` `SCROLL_TO_TOP_ON_OPEN_JS` (sets `history.scrollRestoration=manual`, `scrollTo(0,0)` at 0/300/900/1800/3000 ms for late SPA renders, stops on first user touch). `BrowserView` injects it once per `webViewKey` on the first `onLoadEnd` (app launch, tab switch, desktop toggle) — not on later in-page navigations. Uncommitted. | `.\scripts\sync-build.ps1 -Check` passed (0 errors) · injected JS checked with `new Function` · awaiting user test on iPhone | — |
| 2026-11-29 10:55 | Gemini (Antigravity) | Added free unsigned iOS `.ipa` GitHub Actions workflow (`.github/workflows/build-ios-ipa.yml`, manual `workflow_dispatch` on `macos-15`), added `PAIVATE_SIDELOAD=1` mode to `plugins/withCarPlay.js` (keeps `UIBackgroundModes: ["audio"]` while omitting restricted CarPlay entitlement for free Apple ID signing via SideStore/AltStore), and created `docs/IPA_SIDELOAD_GUIDE.md`. | `tsc --noEmit`: 0 errors · `expo config --type introspect` verified both Normal (CarPlay ON) and `PAIVATE_SIDELOAD=1` (entitlements `{}`) modes | Push repo to GitHub and click Actions → `Build iOS Unsigned IPA` → Run workflow to download `.ipa` |
