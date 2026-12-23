import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import {
  activateKeepAwakeAsync,
  deactivateKeepAwake,
} from 'expo-keep-awake';
import { Clock, Minimize2, X } from 'lucide-react-native';
import type { WebViewNavigation } from 'react-native-webview';
import { AddressBar } from '../components/AddressBar';
import { BottomToolbar } from '../components/BottomToolbar';
import {
  BrowserEventSource,
  BrowserView,
  BrowserViewHandle,
} from '../components/BrowserView';
import { CastBar } from '../components/CastBar';
import { FindInPageBar } from '../components/FindInPageBar';
import { PageMenuModal } from '../components/PageMenuModal';
import { PaywallModal } from '../components/PaywallModal';
import { SiteInfoModal } from '../components/SiteInfoModal';
import { SpeedDial } from '../components/SpeedDial';
import { TabSwitcherModal } from '../components/TabSwitcherModal';
import { useCarPlaySync } from '../hooks/useCarPlaySync';
import { useCast } from '../hooks/useCast';
import { useIdleHide } from '../hooks/useIdleHide';
import { useDailyQuotaTimer } from '../hooks/useDailyQuotaTimer';
import { isNavigationSupported } from '../core/navigation/availability';
import { parseMapsDestination } from '../core/navigation/destination';
import { getTranslations } from '../i18n/translations';
import { useBookmarksStore } from '../store/useBookmarksStore';
import { useHistoryStore } from '../store/useHistoryStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useTabsStore } from '../store/useTabsStore';
import { useNowPlayingStore } from '../store/useNowPlayingStore';
import {
  dispatchMediaCommand,
  setMediaCommandHandler,
} from '../core/media/mediaCommandBus';
import {
  MediaCommand,
  MediaStatePayload,
  RecentMediaItem,
  toMediaPageKey,
} from '../core/media/nowPlaying';
import { useMediaSessionSync } from '../hooks/useMediaSessionSync';
import { isCastSupported, sendCastCommand } from '../services/castBridge';
import { openAndPlay } from '../services/mediaSessionBridge';
import { resolveTheme } from '../theme/colors';
import { DEFAULT_PAGE_TEXT_ZOOM, stepPageTextZoom } from '../utils/pageHelper';
import { updateMountedTabPool } from '../utils/tabPool';
import { openChromeApp } from '../services/externalApps';
import { isChromeShortcutUrl, resolveInputToUrl } from '../utils/urlHelper';
import { BookmarksScreen } from './BookmarksScreen';
import { HistoryScreen } from './HistoryScreen';
import { SettingsScreen } from './SettingsScreen';

export const MainBrowserScreen: React.FC = () => {
  const systemScheme = useColorScheme();
  const { width, height } = useWindowDimensions();
  const browserRefs = useRef<Map<string, BrowserViewHandle>>(new Map());

  // Stores
  const tabs = useTabsStore((s) => s.tabs);
  const activeTabId = useTabsStore((s) => s.activeTabId);
  const activeMode = useTabsStore((s) => s.activeMode);
  const privateBurnCounter = useTabsStore((s) => s.privateBurnCounter);
  const createTab = useTabsStore((s) => s.createTab);
  const closeTab = useTabsStore((s) => s.closeTab);
  const setActiveTab = useTabsStore((s) => s.setActiveTab);
  const updateTab = useTabsStore((s) => s.updateTab);
  const toggleDesktopMode = useTabsStore((s) => s.toggleDesktopMode);
  const quickBurnPrivateTabs = useTabsStore((s) => s.quickBurnPrivateTabs);

  const language = useSettingsStore((s) => s.language);
  const themeMode = useSettingsStore((s) => s.theme);
  const searchEngine = useSettingsStore((s) => s.searchEngine);
  const adBlockerEnabled = useSettingsStore((s) => s.adBlockerEnabled);
  const backgroundAudioEnabled = useSettingsStore(
    (s) => s.backgroundAudioEnabled
  );
  const carModeEnabled = useSettingsStore((s) => s.carModeEnabled);
  const keepScreenAwakeEnabled = useSettingsStore(
    (s) => s.keepScreenAwakeEnabled ?? true
  );
  const pageTextZoom = useSettingsStore(
    (s) => s.pageTextZoom ?? DEFAULT_PAGE_TEXT_ZOOM
  );
  const setPageTextZoom = useSettingsStore((s) => s.setPageTextZoom);
  const cyclePageTextZoom = useSettingsStore((s) => s.cyclePageTextZoom);
  const blockedAdsCount = useSettingsStore((s) => s.blockedAdsCount);
  const incrementBlockedAds = useSettingsStore((s) => s.incrementBlockedAds);
  const isCarLayout = carModeEnabled || (width >= 720 && width > height);
  const isCarLandscape = isCarLayout && width > height;

  const bookmarks = useBookmarksStore((s) => s.bookmarks);
  const addBookmark = useBookmarksStore((s) => s.addBookmark);
  const removeBookmarkByUrl = useBookmarksStore((s) => s.removeBookmarkByUrl);

  const addHistoryItem = useHistoryStore((s) => s.addHistoryItem);

  // Local UI state
  const [barsVisible, setBarsVisible] = useState(true);
  // Bottom toolbar: shown by any touch, hidden when idle (owner 2026-12-24).
  const toolbarIdle = useIdleHide();
  const [carFullscreen, setCarFullscreen] = useState(false);
  const [tabsModalVisible, setTabsModalVisible] = useState(false);
  const [navigationVisible, setNavigationVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [siteInfoVisible, setSiteInfoVisible] = useState(false);
  const [bookmarksVisible, setBookmarksVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);

  const quota = useDailyQuotaTimer({
    paused: paywallOpen || settingsVisible,
  });
  // The daily limit never covers the route while someone is being guided.
  const effectivePaywallVisible =
    (paywallOpen || quota.isQuotaLocked) &&
    !settingsVisible &&
    !navigationVisible;
  // Find-in-Page state
  const [findVisible, setFindVisible] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [findMatch, setFindMatch] = useState({ current: 0, total: 0 });
  // Recently used tabs kept mounted so switching back preserves scroll & state.
  const [mountedTabIds, setMountedTabIds] = useState<string[]>([]);

  const activeTab = useMemo(
    () => tabs.find((tab) => tab.id === activeTabId) ?? tabs[0],
    [tabs, activeTabId]
  );

  // Derived synchronously so closed or Quick-Burned tabs unmount immediately.
  const effectiveMountedTabIds = useMemo(
    () => updateMountedTabPool(mountedTabIds, activeTab.id, tabs),
    [mountedTabIds, activeTab.id, tabs]
  );

  useEffect(() => {
    const unchanged =
      mountedTabIds.length === effectiveMountedTabIds.length &&
      mountedTabIds.every((id, idx) => id === effectiveMountedTabIds[idx]);
    if (!unchanged) {
      setMountedTabIds(effectiveMountedTabIds);
    }
  }, [mountedTabIds, effectiveMountedTabIds]);

  // Keep the display awake while viewing a web page/video when enabled.
  const shouldKeepAwake =
    keepScreenAwakeEnabled &&
    (Boolean(activeTab.url) || navigationVisible) &&
    !effectivePaywallVisible;

  useEffect(() => {
    const tag = 'paivate-browsing';
    if (shouldKeepAwake) {
      void activateKeepAwakeAsync(tag).catch(() => {});
    } else {
      void deactivateKeepAwake(tag).catch(() => {});
    }
    return () => {
      void deactivateKeepAwake(tag).catch(() => {});
    };
  }, [shouldKeepAwake]);

  const mountedTabs = useMemo(() => {
    const tabById = new Map(tabs.map((tab) => [tab.id, tab]));
    return effectiveMountedTabIds
      .map((id) => tabById.get(id))
      .filter((tab): tab is NonNullable<typeof tab> => Boolean(tab && tab.url));
  }, [effectiveMountedTabIds, tabs]);

  // "Now playing" (Phase 2 media layer). A WebView that is no longer mounted
  // (closed tab, evicted from the MRU pool, Quick Burn) cannot be playing.
  const nowPlaying = useNowPlayingStore((s) => s.current);
  const applyMediaState = useNowPlayingStore((s) => s.applyMediaState);
  const pruneNowPlayingTabs = useNowPlayingStore((s) => s.pruneTabs);
  const clearPrivateNowPlaying = useNowPlayingStore((s) => s.clearPrivate);

  useEffect(() => {
    pruneNowPlayingTabs(mountedTabs.map((tab) => tab.id));
  }, [mountedTabs, pruneNowPlayingTabs]);

  const handleMediaState = useCallback(
    (
      source: BrowserEventSource,
      payload: MediaStatePayload | null,
      pageUrl: string
    ) => {
      const target = useTabsStore
        .getState()
        .tabs.find((tab) => tab.id === source.tabId);
      // Late report from a closed / burned tab (same rule as BUG-014).
      if (!target) return;
      applyMediaState(
        { tabId: target.id, isPrivate: source.isPrivate || target.isPrivate },
        payload,
        pageUrl
      );
    },
    [applyMediaState]
  );

  // Single entry point for play / pause / next / previous — the phone UI now,
  // the Android media session (Android Auto), CarPlay later
  // (see src/core/media/mediaCommandBus.ts).
  useEffect(
    () =>
      setMediaCommandHandler((command: MediaCommand) => {
        const current = useNowPlayingStore.getState().current;
        if (!current) return false;
        const browser = browserRefs.current.get(current.tabId);
        if (!browser) return false;
        browser.sendMediaCommand(command);
        return true;
      }),
    []
  );

  // "Recently played" picked on the car screen. Runs while the app may be in
  // the background, where React cannot mount a new WebView, so it reuses a
  // mounted Normal tab: the one already on that page, else the last player.
  const handlePlayRecent = useCallback((item: RecentMediaItem) => {
    const { tabs: allTabs, createTab: openTab } = useTabsStore.getState();
    const current = useNowPlayingStore.getState().current;
    const mounted = allTabs.filter(
      (tab) => !tab.isPrivate && tab.url && browserRefs.current.has(tab.id)
    );
    const pageKey = toMediaPageKey(item.pageUrl);
    // tab.url is stale after a page change in the background (BUG-045); the
    // player's own report is not.
    const target =
      mounted.find(
        (tab) =>
          toMediaPageKey(tab.id === current?.tabId ? current.pageUrl : tab.url) ===
          pageKey
      ) ??
      mounted.find((tab) => tab.id === current?.tabId) ??
      mounted[mounted.length - 1];
    if (current && current.tabId !== target?.id) {
      browserRefs.current.get(current.tabId)?.sendMediaCommand('pause');
    }
    if (!target) {
      openTab(false, item.pageUrl);
      return;
    }
    void openAndPlay(target.id, item.pageUrl);
  }, []);

  useMediaSessionSync({
    enabled: backgroundAudioEnabled,
    onPlayRecent: handlePlayRecent,
  });

  const getActiveBrowser = useCallback(
    () => browserRefs.current.get(activeTab.id),
    [activeTab.id]
  );

  const setBrowserRef = useCallback(
    (tabId: string, handle: BrowserViewHandle | null) => {
      if (handle) {
        browserRefs.current.set(tabId, handle);
      } else {
        browserRefs.current.delete(tabId);
      }
    },
    []
  );

  const closeFindInPage = useCallback(() => {
    browserRefs.current.get(activeTab.id)?.clearFindInPage();
    setFindVisible(false);
    setFindQuery('');
    setFindMatch({ current: 0, total: 0 });
  }, [activeTab.id]);

  const currentModeTabCount = useMemo(
    () => tabs.filter((tab) => tab.isPrivate === activeTab.isPrivate).length,
    [tabs, activeTab.isPrivate]
  );

  const theme = useMemo(
    () => resolveTheme(themeMode, systemScheme, activeTab.isPrivate),
    [themeMode, systemScheme, activeTab.isPrivate]
  );

  const t = useMemo(() => getTranslations(language), [language]);
  const { session: castSession, castPage, stopPrivateCast } = useCast(t);

  useEffect(() => {
    setFindVisible(false);
    setFindQuery('');
    setFindMatch({ current: 0, total: 0 });
    setSiteInfoVisible(false);
    setCarFullscreen(false);
  }, [activeTab.id]);

  useEffect(() => {
    if (!isCarLandscape || !activeTab.url) {
      setCarFullscreen(false);
    }
  }, [isCarLandscape, activeTab.url]);

  const isCarFullscreenActive =
    carFullscreen && isCarLandscape && Boolean(activeTab.url);
  const barsShown =
    !isCarFullscreenActive && (barsVisible || !activeTab.url || findVisible);

  const isCurrentPageBookmarked = useMemo(
    () => Boolean(activeTab.url) && bookmarks.some((b) => b.url === activeTab.url),
    [bookmarks, activeTab.url]
  );

  const handleNavigate = useCallback(
    (rawInput: string) => {
      if (isChromeShortcutUrl(rawInput)) {
        void openChromeApp(t);
        return;
      }
      const resolvedUrl = resolveInputToUrl(rawInput, searchEngine);
      if (!resolvedUrl) return;
      if (findVisible) {
        closeFindInPage();
      }
      setBarsVisible(true);
      updateTab(activeTab.id, {
        url: resolvedUrl,
        isLoading: true,
        progress: 0.1,
      });
    },
    [
      activeTab.id,
      closeFindInPage,
      findVisible,
      searchEngine,
      t,
      updateTab,
    ]
  );

  const handleFindQueryChange = useCallback(
    (value: string) => {
      setFindQuery(value);
      if (!value.trim()) {
        setFindMatch({ current: 0, total: 0 });
        getActiveBrowser()?.clearFindInPage();
        return;
      }
      getActiveBrowser()?.findInPage(value);
    },
    [getActiveBrowser]
  );

  const handleFindInPageResult = useCallback(
    (source: BrowserEventSource, current: number, total: number) => {
      if (source.tabId !== activeTab.id) return;
      setFindMatch({ current, total });
    },
    [activeTab.id]
  );

  // WebView callbacks are attributed to the tab that EMITTED them (BUG-014):
  // the tab is looked up fresh in the store, so a late event from a tab that
  // was switched away from, closed or burned can never overwrite another tab
  // or leak a Private URL into history.
  const handleNavigationChange = useCallback(
    (source: BrowserEventSource, nav: WebViewNavigation) => {
      const target = useTabsStore
        .getState()
        .tabs.find((tab) => tab.id === source.tabId);
      if (!target) return; // closed or wiped by Quick Burn

      updateTab(target.id, {
        title: nav.title || target.title,
        url: nav.url || target.url,
        canGoBack: nav.canGoBack,
        canGoForward: nav.canGoForward,
        isLoading: nav.loading,
      });

      // Strictly never record history for Private Tabs (both the emitter's
      // identity and the stored tab must be non-private).
      if (!source.isPrivate && !target.isPrivate && !nav.loading && nav.url) {
        addHistoryItem(nav.title, nav.url);
      }
    },
    [addHistoryItem, updateTab]
  );

  const handleLoadProgress = useCallback(
    (source: BrowserEventSource, progress: number) => {
      const exists = useTabsStore
        .getState()
        .tabs.some((tab) => tab.id === source.tabId);
      if (!exists) return;
      updateTab(source.tabId, {
        progress,
        isLoading: progress < 1,
      });
    },
    [updateTab]
  );

  const handleScrollDirection = useCallback((direction: 'up' | 'down') => {
    setBarsVisible(direction === 'up');
  }, []);

  const handleShare = useCallback(async () => {
    if (!activeTab.url) return;
    try {
      await Share.share({
        title: activeTab.title || activeTab.url,
        url: activeTab.url,
        message: activeTab.url,
      });
    } catch {
      // User dismissed share sheet
    }
  }, [activeTab.title, activeTab.url]);

  const handleToggleBookmark = useCallback(() => {
    if (!activeTab.url) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isCurrentPageBookmarked) {
      removeBookmarkByUrl(activeTab.url);
    } else {
      addBookmark(activeTab.title, activeTab.url, null);
    }
  }, [
    activeTab.title,
    activeTab.url,
    addBookmark,
    isCurrentPageBookmarked,
    removeBookmarkByUrl,
  ]);

  // CarPlay taps always route into a Normal tab (never Private Mode).
  const handleCarPlayOpenUrl = useCallback(
    (url: string) => {
      const store = useTabsStore.getState();
      const current = store.tabs.find((tab) => tab.id === store.activeTabId);
      if (current && !current.isPrivate) {
        setBarsVisible(true);
        updateTab(current.id, { url, isLoading: true, progress: 0.1 });
        return;
      }
      const existingNormal = store.tabs.find((tab) => !tab.isPrivate);
      if (existingNormal) {
        setActiveTab(existingNormal.id);
        setBarsVisible(true);
        updateTab(existingNormal.id, { url, isLoading: true, progress: 0.1 });
      } else {
        const newTabId = createTab(false);
        setBarsVisible(true);
        updateTab(newTabId, { url, isLoading: true, progress: 0.1 });
      }
    },
    [createTab, setActiveTab, updateTab]
  );

  useCarPlaySync({
    onOpenUrl: handleCarPlayOpenUrl,
  });

  // Home = Speed Dial with the video apps (clears the current page).
  const handleGoHome = useCallback(() => {
    if (findVisible) closeFindInPage();
    setCarFullscreen(false);
    setBarsVisible(true);
    if (!activeTab.url) return;
    updateTab(activeTab.id, {
      url: '',
      title: activeTab.isPrivate ? t.privateTab : t.newTab,
      canGoBack: false,
      canGoForward: false,
      isLoading: false,
      progress: 0,
    });
  }, [
    activeTab.id,
    activeTab.isPrivate,
    activeTab.url,
    closeFindInPage,
    findVisible,
    t.newTab,
    t.privateTab,
    updateTab,
  ]);

  const handleGoBack = useCallback(() => {
    if (activeTab.url && activeTab.canGoBack) {
      getActiveBrowser()?.goBack();
      return;
    }
    handleGoHome();
  }, [activeTab.canGoBack, activeTab.url, getActiveBrowser, handleGoHome]);

  // Android hardware / gesture Back button: exit fullscreen -> close Find bar ->
  // WebView goBack() -> return to Speed Dial -> OS exit.
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (carFullscreen) {
          setCarFullscreen(false);
          setBarsVisible(true);
          return true;
        }
        if (findVisible) {
          closeFindInPage();
          return true;
        }
        if (activeTab.url && activeTab.canGoBack) {
          getActiveBrowser()?.goBack();
          return true;
        }
        if (activeTab.url) {
          setBarsVisible(true);
          updateTab(activeTab.id, {
            url: '',
            title: activeTab.isPrivate ? t.privateTab : t.newTab,
            canGoBack: false,
            canGoForward: false,
            isLoading: false,
            progress: 0,
          });
          return true;
        }
        return false;
      }
    );
    return () => subscription.remove();
  }, [
    activeTab.canGoBack,
    activeTab.id,
    activeTab.isPrivate,
    activeTab.url,
    carFullscreen,
    closeFindInPage,
    findVisible,
    getActiveBrowser,
    t.newTab,
    t.privateTab,
    updateTab,
  ]);

  const closeNavigation = useCallback(() => setNavigationVisible(false), []);

  const handleQuickBurn = useCallback(() => {
    const currentTabs = useTabsStore.getState().tabs;
    for (const tab of currentTabs) {
      if (tab.isPrivate) {
        browserRefs.current.get(tab.id)?.clearCache();
      }
    }
    quickBurnPrivateTabs();
    clearPrivateNowPlaying();
    stopPrivateCast();
    setFindVisible(false);
    setFindQuery('');
    setFindMatch({ current: 0, total: 0 });
    setSiteInfoVisible(false);
    setBarsVisible(true);
  }, [clearPrivateNowPlaying, quickBurnPrivateTabs, stopPrivateCast]);

  // A screen reader must not reach the page under the navigation screen.
  const behindNavigation = navigationVisible ? 'no-hide-descendants' : 'auto';

  const addressBar = (
    <>
      <AddressBar
        url={activeTab.url}
        isLoading={activeTab.isLoading}
        progress={activeTab.progress}
        isPrivate={activeTab.isPrivate}
        isDesktopMode={activeTab.isDesktopMode}
        isCarLayout={isCarLayout}
        isCarLandscape={isCarLandscape}
        canGoBack={activeTab.canGoBack}
        isBookmarked={isCurrentPageBookmarked}
        isFullscreen={isCarFullscreenActive}
        tabCount={currentModeTabCount}
        pageTextZoom={pageTextZoom}
        visible={barsShown}
        theme={theme}
        t={t}
        onSubmit={handleNavigate}
        onReload={() => getActiveBrowser()?.reload()}
        onStopLoading={() => getActiveBrowser()?.stopLoading()}
        onToggleDesktopMode={() => toggleDesktopMode(activeTab.id)}
        onPressSiteInfo={() => {
          if (activeTab.url) setSiteInfoVisible(true);
        }}
        onGoBack={handleGoBack}
        onGoHome={handleGoHome}
        onOpenBookmarks={() => setBookmarksVisible(true)}
        onToggleBookmark={handleToggleBookmark}
        onToggleFullscreen={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setCarFullscreen((prev) => !prev);
          setBarsVisible(true);
        }}
        onTriggerVideoMode={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          getActiveBrowser()?.triggerVideoMode();
        }}
        onCycleTextZoom={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          cyclePageTextZoom();
        }}
        onResetTextZoom={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          setPageTextZoom(DEFAULT_PAGE_TEXT_ZOOM);
        }}
        onOpenTabs={() => setTabsModalVisible(true)}
        onOpenMenu={() => setMenuVisible(true)}
      />
      <FindInPageBar
        visible={findVisible && Boolean(activeTab.url)}
        query={findQuery}
        currentMatch={findMatch.current}
        totalMatches={findMatch.total}
        isCarLayout={isCarLayout}
        theme={theme}
        t={t}
        onChangeQuery={handleFindQueryChange}
        onNext={() => getActiveBrowser()?.findNext()}
        onPrevious={() => getActiveBrowser()?.findPrevious()}
        onClose={closeFindInPage}
      />
    </>
  );

  const bottomToolbar = (
    <BottomToolbar
      isHome={!activeTab.url}
      tabCount={currentModeTabCount}
      isPrivate={activeTab.isPrivate}
      isCarLayout={isCarLayout}
      visible={toolbarIdle.visible}
      theme={theme}
      t={t}
      onGoHome={handleGoHome}
      onOpenTabs={() => setTabsModalVisible(true)}
      onOpenMenu={() => setMenuVisible(true)}
    />
  );

  return (
    <SafeAreaView
      // left/right: keep the notch / Dynamic Island off the panes in landscape.
      edges={['top', 'bottom', 'left', 'right']}
      onTouchStart={toolbarIdle.onTouchStart}
      onTouchEnd={toolbarIdle.onTouchEnd}
      onTouchCancel={toolbarIdle.onTouchEnd}
      style={[styles.safeArea, { backgroundColor: theme.surface }]}
    >
      <StatusBar style={theme.statusBarStyle} />

      {quota.showFiveMinBanner ? (
        <View
          style={[
            styles.warningBanner,
            { backgroundColor: theme.dangerSoft },
          ]}
        >
          <Pressable
            onPress={() => {
              quota.dismissFiveMinBanner();
              setPaywallOpen(true);
            }}
            style={styles.warningBannerMain}
          >
            <Clock size={15} color={theme.danger} />
            <Text
              numberOfLines={1}
              style={[styles.warningBannerText, { color: theme.text }]}
            >
              {t.dailyQuotaFiveMinWarning}
            </Text>
          </Pressable>
          <Pressable
            onPress={quota.dismissFiveMinBanner}
            hitSlop={10}
            accessibilityLabel={t.close}
          >
            <X size={16} color={theme.textSecondary} />
          </Pressable>
        </View>
      ) : null}

      <View importantForAccessibility={behindNavigation}>{addressBar}</View>

      <View
        importantForAccessibility={behindNavigation}
        style={[styles.content, { backgroundColor: theme.background }]}
      >
        {mountedTabs.map((tab) => {
          const isActive = tab.id === activeTab.id && Boolean(activeTab.url);
          return (
            <View
              key={tab.id}
              pointerEvents={isActive ? 'auto' : 'none'}
              style={
                isActive ? styles.mountedPaneActive : styles.mountedPaneHidden
              }
            >
              <BrowserView
                ref={(handle) => setBrowserRef(tab.id, handle)}
                tab={tab}
                adBlockerEnabled={adBlockerEnabled}
                backgroundAudioEnabled={backgroundAudioEnabled}
                pageTextZoom={pageTextZoom}
                privateBurnCounter={privateBurnCounter}
                theme={theme}
                t={t}
                onNavigationChange={handleNavigationChange}
                onLoadProgress={handleLoadProgress}
                onScrollDirection={isActive ? handleScrollDirection : NOOP_SCROLL}
                onAdBlocked={incrementBlockedAds}
                onFindInPageResult={handleFindInPageResult}
                onMediaState={handleMediaState}
              />
            </View>
          );
        })}
        {activeTab.url ? null : (
          <View style={styles.mountedPaneActive}>
            <SpeedDial
              isPrivate={activeTab.isPrivate}
              isCarLayout={isCarLayout}
              isCarLandscape={isCarLandscape}
              showQuotaBanner={quota.paywallActive && !quota.isPremium}
              remainingQuotaSeconds={quota.remainingSeconds}
              language={language}
              theme={theme}
              t={t}
              onNavigate={handleNavigate}
              onOpenPaywall={() => setPaywallOpen(true)}
              nowPlaying={
                // Never show a Private player in Normal mode or vice versa.
                nowPlaying && nowPlaying.isPrivate === activeTab.isPrivate
                  ? nowPlaying
                  : null
              }
              onMediaCommand={dispatchMediaCommand}
              onOpenNowPlaying={() => {
                if (!nowPlaying) return;
                setActiveTab(nowPlaying.tabId);
                setBarsVisible(true);
              }}
            />
          </View>
        )}
        {isCarFullscreenActive ? (
          <Pressable
            onPress={() => {
              setCarFullscreen(false);
              setBarsVisible(true);
            }}
            accessibilityRole="button"
            accessibilityLabel={t.carFullscreenExit}
            style={({ pressed }) => [
              styles.exitFullscreenPill,
              { opacity: pressed ? 0.95 : 0.72 },
            ]}
          >
            <Minimize2 size={18} color="#FFFFFF" />
            <Text style={styles.exitFullscreenText}>{t.carFullscreenExit}</Text>
          </Pressable>
        ) : null}
        {isCarLandscape ? null : bottomToolbar}
      </View>

      {castSession ? (
        <CastBar
          session={castSession}
          theme={theme}
          t={t}
          onCommand={sendCastCommand}
        />
      ) : null}

      {NavigationScreen && navigationVisible ? (
        <NavigationScreen
          initialDestination={parseMapsDestination(activeTab.url)}
          theme={theme}
          t={t}
          onClose={closeNavigation}
        />
      ) : null}

      <TabSwitcherModal
        visible={tabsModalVisible}
        tabs={tabs}
        activeTabId={activeTab.id}
        activeMode={activeMode}
        isCarLayout={isCarLayout}
        theme={theme}
        t={t}
        onClose={() => setTabsModalVisible(false)}
        onSelectTab={(id) => {
          setActiveTab(id);
          setBarsVisible(true);
        }}
        onCloseTab={closeTab}
        onCreateTab={(isPrivate) => {
          createTab(isPrivate);
          setBarsVisible(true);
        }}
        onQuickBurn={handleQuickBurn}
      />

      <PageMenuModal
        visible={menuVisible}
        hasUrl={Boolean(activeTab.url)}
        isBookmarked={isCurrentPageBookmarked}
        isDesktopMode={activeTab.isDesktopMode}
        pageTextZoom={pageTextZoom}
        theme={theme}
        t={t}
        onClose={() => setMenuVisible(false)}
        onShare={() => void handleShare()}
        onToggleBookmark={handleToggleBookmark}
        onToggleDesktopMode={() => toggleDesktopMode(activeTab.id)}
        onFindInPage={() => {
          setBarsVisible(true);
          setFindVisible(true);
        }}
        onCast={
          isCastSupported
            ? () =>
                void castPage({
                  url: activeTab.url,
                  isPrivate: activeTab.isPrivate,
                  browser: getActiveBrowser(),
                })
            : undefined
        }
        onStartNavigation={
          NavigationScreen && !activeTab.isPrivate
            ? () => setNavigationVisible(true)
            : undefined
        }
        onChangeTextZoom={(delta) => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setPageTextZoom(stepPageTextZoom(pageTextZoom, delta));
        }}
        onResetTextZoom={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          setPageTextZoom(DEFAULT_PAGE_TEXT_ZOOM);
        }}
        onOpenBookmarks={() => setBookmarksVisible(true)}
        onOpenHistory={() => setHistoryVisible(true)}
        onOpenSettings={() => setSettingsVisible(true)}
      />

      <SiteInfoModal
        visible={siteInfoVisible && Boolean(activeTab.url)}
        url={activeTab.url}
        title={activeTab.title}
        isPrivate={activeTab.isPrivate}
        isDesktopMode={activeTab.isDesktopMode}
        adBlockerEnabled={adBlockerEnabled}
        blockedAdsCount={blockedAdsCount}
        theme={theme}
        t={t}
        onClose={() => setSiteInfoVisible(false)}
        onShare={() => void handleShare()}
        onToggleDesktopMode={() => toggleDesktopMode(activeTab.id)}
        onReload={() => getActiveBrowser()?.reload()}
      />

      <BookmarksScreen
        visible={bookmarksVisible}
        theme={theme}
        t={t}
        onClose={() => setBookmarksVisible(false)}
        onSelectUrl={handleNavigate}
      />

      <HistoryScreen
        visible={historyVisible}
        theme={theme}
        t={t}
        onClose={() => setHistoryVisible(false)}
        onSelectUrl={handleNavigate}
      />

      <SettingsScreen
        visible={settingsVisible}
        theme={theme}
        t={t}
        onClose={() => setSettingsVisible(false)}
        onOpenPaywall={() => setPaywallOpen(true)}
      />

      <PaywallModal
        visible={effectivePaywallVisible}
        isQuotaLocked={quota.isQuotaLocked}
        clockTampered={quota.clockTampered}
        language={language}
        isCarLayout={isCarLayout}
        theme={theme}
        t={t}
        onClose={() => setPaywallOpen(false)}
        onOpenSettings={() => {
          setPaywallOpen(false);
          setSettingsVisible(true);
        }}
      />
    </SafeAreaView>
  );
};

// Loaded only when the build has the Navigation SDK: importing it elsewhere fails.
const NavigationScreen = isNavigationSupported
  ? (require('./NavigationScreen') as typeof import('./NavigationScreen'))
      .NavigationScreen
  : null;

const NOOP_SCROLL = () => undefined;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    // Clips the bottom toolbar while it is slid out.
    overflow: 'hidden',
  },
  mountedPaneActive: {
    flex: 1,
  },
  mountedPaneHidden: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0,
    zIndex: -1,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 10,
  },
  warningBannerMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  warningBannerText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '500',
  },
  exitFullscreenPill: {
    position: 'absolute',
    top: 12,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(15, 23, 42, 0.76)',
  },
  exitFullscreenText: {
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '600',
  },
});
