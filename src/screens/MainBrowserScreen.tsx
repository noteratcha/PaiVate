import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  LayoutChangeEvent,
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
import { Clock, X } from 'lucide-react-native';
import type { WebViewNavigation } from 'react-native-webview';
import { AddressBar } from '../components/AddressBar';
import { BottomToolbar } from '../components/BottomToolbar';
import {
  BrowserEventSource,
  BrowserView,
  BrowserViewHandle,
} from '../components/BrowserView';
import { FindInPageBar } from '../components/FindInPageBar';
import { PageMenuModal } from '../components/PageMenuModal';
import { PaywallModal } from '../components/PaywallModal';
import { SiteInfoModal } from '../components/SiteInfoModal';
import { SpeedDial } from '../components/SpeedDial';
import {
  SplitAppPickerModal,
  SplitTargetPane,
} from '../components/SplitAppPickerModal';
import { SplitDivider } from '../components/SplitDivider';
import { SplitMapsPane, SplitPaneHandle } from '../components/SplitMapsPane';
import { TabSwitcherModal } from '../components/TabSwitcherModal';
import { useCarPlaySync } from '../hooks/useCarPlaySync';
import { useDailyQuotaTimer } from '../hooks/useDailyQuotaTimer';
import { getTranslations } from '../i18n/translations';
import {
  launchGacSplitScreen,
  launchNavAppSplitScreen,
} from '../services/gacSplitService';
import { useBookmarksStore } from '../store/useBookmarksStore';
import { useHistoryStore } from '../store/useHistoryStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useTabsStore } from '../store/useTabsStore';
import { resolveTheme } from '../theme/colors';
import { isGacSplitShortcutUrl } from '../utils/gacSplitHelper';
import { DEFAULT_SPLIT_PRIMARY_URL } from '../utils/mapsHelper';
import { clampSplitRatio } from '../utils/splitRatio';
import { updateMountedTabPool } from '../utils/tabPool';
import { resolveInputToUrl } from '../utils/urlHelper';
import { BookmarksScreen } from './BookmarksScreen';
import { HistoryScreen } from './HistoryScreen';
import { SettingsScreen } from './SettingsScreen';

export const MainBrowserScreen: React.FC = () => {
  const systemScheme = useColorScheme();
  const { width, height } = useWindowDimensions();
  const browserRefs = useRef<Map<string, BrowserViewHandle>>(new Map());
  const splitPaneRef = useRef<SplitPaneHandle | null>(null);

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
  const blockedAdsCount = useSettingsStore((s) => s.blockedAdsCount);
  const incrementBlockedAds = useSettingsStore((s) => s.incrementBlockedAds);
  const isCarLayout = carModeEnabled || (width >= 720 && width > height);
  const splitViewEnabled = useSettingsStore((s) => s.splitViewEnabled);
  const splitSwapped = useSettingsStore((s) => s.splitSwapped);
  const setSplitViewEnabled = useSettingsStore((s) => s.setSplitViewEnabled);
  const toggleSplitSwapped = useSettingsStore((s) => s.toggleSplitSwapped);
  const splitRatio = useSettingsStore((s) => s.splitRatio);
  const setSplitRatio = useSettingsStore((s) => s.setSplitRatio);
  const splitPrimaryUrl = useSettingsStore((s) => s.splitPrimaryUrl);
  const setSplitPrimaryUrl = useSettingsStore((s) => s.setSplitPrimaryUrl);
  // Private Mode Screen 1 URL stays strictly in RAM (never persisted, wiped on Quick Burn).
  const [privateSplitPrimaryUrl, setPrivateSplitPrimaryUrl] = useState<
    string | null
  >(null);
  const [splitPrimaryLiveUrl, setSplitPrimaryLiveUrl] = useState<string>(
    splitPrimaryUrl || DEFAULT_SPLIT_PRIMARY_URL
  );
  const [splitPrimaryCanGoBack, setSplitPrimaryCanGoBack] = useState(false);
  const [splitPrimaryFullscreen, setSplitPrimaryFullscreen] = useState(false);
  const [splitPickerPane, setSplitPickerPane] =
    useState<SplitTargetPane | null>(null);
  // Live ratio while the divider is being dragged; persisted on release.
  const [dragSplitRatio, setDragSplitRatio] = useState<number | null>(null);
  const [splitContainer, setSplitContainer] = useState({ width: 0, height: 0 });
  const effectiveSplitRatio = clampSplitRatio(dragSplitRatio ?? splitRatio);
  const isLandscape = width > height;

  const bookmarks = useBookmarksStore((s) => s.bookmarks);
  const addBookmark = useBookmarksStore((s) => s.addBookmark);
  const removeBookmarkByUrl = useBookmarksStore((s) => s.removeBookmarkByUrl);

  const addHistoryItem = useHistoryStore((s) => s.addHistoryItem);

  // Local UI state
  const [barsVisible, setBarsVisible] = useState(true);
  const [tabsModalVisible, setTabsModalVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [siteInfoVisible, setSiteInfoVisible] = useState(false);
  const [bookmarksVisible, setBookmarksVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);

  const quota = useDailyQuotaTimer({
    paused: paywallOpen || settingsVisible,
  });
  const effectivePaywallVisible =
    (paywallOpen || quota.isQuotaLocked) && !settingsVisible;
  // Find-in-Page state
  const [findVisible, setFindVisible] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [findMatch, setFindMatch] = useState({ current: 0, total: 0 });
  // Recently used tabs kept mounted so switching back preserves scroll & state.
  const [mountedTabIds, setMountedTabIds] = useState<string[]>([]);
  // Site video "fullscreen" contained to the secondary pane (Split Screen).
  const [paneFullscreen, setPaneFullscreen] = useState(false);

  const activeTab = useMemo(
    () => tabs.find((tab) => tab.id === activeTabId) ?? tabs[0],
    [tabs, activeTabId]
  );

  const effectiveSplitPrimaryUrl = activeTab.isPrivate
    ? privateSplitPrimaryUrl || DEFAULT_SPLIT_PRIMARY_URL
    : splitPrimaryUrl || DEFAULT_SPLIT_PRIMARY_URL;

  useEffect(() => {
    setSplitPrimaryLiveUrl(effectiveSplitPrimaryUrl);
  }, [effectiveSplitPrimaryUrl]);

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

  const mountedTabs = useMemo(() => {
    const tabById = new Map(tabs.map((tab) => [tab.id, tab]));
    return effectiveMountedTabIds
      .map((id) => tabById.get(id))
      .filter((tab): tab is NonNullable<typeof tab> => Boolean(tab && tab.url));
  }, [effectiveMountedTabIds, tabs]);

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

  useEffect(() => {
    setPaneFullscreen(false);
    setFindVisible(false);
    setFindQuery('');
    setFindMatch({ current: 0, total: 0 });
    setSiteInfoVisible(false);
  }, [activeTab.id]);

  // Contained fullscreen only exists while a page is shown in Split Screen;
  // never let a stale flag hide the bars elsewhere (BUG-016).
  const paneFullscreenActive =
    paneFullscreen && splitViewEnabled && Boolean(activeTab.url);
  const barsShown =
    (barsVisible || !activeTab.url || findVisible) && !paneFullscreenActive;

  const isCurrentPageBookmarked = useMemo(
    () => Boolean(activeTab.url) && bookmarks.some((b) => b.url === activeTab.url),
    [bookmarks, activeTab.url]
  );

  const handleLaunchGacSplit = useCallback(() => {
    if (quota.isQuotaLocked) {
      setSplitPickerPane(null);
      setPaywallOpen(true);
      return;
    }
    if (splitViewEnabled) {
      setSplitViewEnabled(false);
    }
    setSplitPickerPane(null);
    void launchGacSplitScreen(t);
  }, [quota.isQuotaLocked, setSplitViewEnabled, splitViewEnabled, t]);

  // Native Google Maps / Waze next to PaiVate (Android Multi-Window). Like
  // GAC, PaiVate's own split closes so the browser keeps a full pane.
  const handleLaunchNavSplit = useCallback(() => {
    if (quota.isQuotaLocked) {
      setSplitPickerPane(null);
      setPaywallOpen(true);
      return;
    }
    if (splitViewEnabled) {
      setSplitViewEnabled(false);
    }
    setSplitPickerPane(null);
    launchNavAppSplitScreen(t);
  }, [quota.isQuotaLocked, setSplitViewEnabled, splitViewEnabled, t]);

  const handleNavigate = useCallback(
    (rawInput: string) => {
      if (isGacSplitShortcutUrl(rawInput)) {
        handleLaunchGacSplit();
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
      handleLaunchGacSplit,
      searchEngine,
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

  useEffect(() => {
    if (!splitViewEnabled || !activeTab.url) setPaneFullscreen(false);
    if (!splitViewEnabled) {
      setSplitPrimaryFullscreen(false);
      setSplitPickerPane(null);
    }
  }, [splitViewEnabled, activeTab.url]);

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

  const handlePseudoFullscreenChange = useCallback(
    (source: BrowserEventSource, active: boolean) => {
      // Only the tab currently on screen may hide/show the bars.
      if (source.tabId !== activeTab.id) return;
      setPaneFullscreen(active);
    },
    [activeTab.id]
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

  const handleToggleSplitView = useCallback(() => {
    if (splitViewEnabled) {
      setSplitViewEnabled(false);
      return;
    }
    if (quota.isQuotaLocked) {
      setPaywallOpen(true);
      return;
    }
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSplitViewEnabled(true);
  }, [quota.isQuotaLocked, setSplitViewEnabled, splitViewEnabled]);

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
    onToggleSplitView: handleToggleSplitView,
  });

  const handleSelectSplitPaneUrl = useCallback(
    (pane: SplitTargetPane, rawInput: string) => {
      if (isGacSplitShortcutUrl(rawInput)) {
        handleLaunchGacSplit();
        return;
      }
      const resolvedUrl = resolveInputToUrl(rawInput, searchEngine);
      if (!resolvedUrl) return;
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (pane === 1) {
        if (activeTab.isPrivate) {
          setPrivateSplitPrimaryUrl(resolvedUrl);
        } else {
          setSplitPrimaryUrl(resolvedUrl);
        }
        setSplitPrimaryLiveUrl(resolvedUrl);
        setSplitPrimaryFullscreen(false);
        return;
      }
      handleNavigate(resolvedUrl);
    },
    [
      activeTab.isPrivate,
      handleLaunchGacSplit,
      handleNavigate,
      searchEngine,
      setSplitPrimaryUrl,
    ]
  );

  // Android hardware / gesture Back button: exit fullscreen -> close Find bar ->
  // WebView goBack() -> Pane 1 goBack() -> return to Speed Dial -> OS exit.
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (paneFullscreenActive) {
          getActiveBrowser()?.exitFullscreen();
          setPaneFullscreen(false);
          return true;
        }
        if (splitViewEnabled && splitPrimaryFullscreen) {
          splitPaneRef.current?.exitFullscreen();
          setSplitPrimaryFullscreen(false);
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
        if (splitViewEnabled && splitPrimaryCanGoBack) {
          splitPaneRef.current?.goBack();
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
    closeFindInPage,
    findVisible,
    getActiveBrowser,
    paneFullscreenActive,
    splitPrimaryCanGoBack,
    splitPrimaryFullscreen,
    splitViewEnabled,
    t.newTab,
    t.privateTab,
    updateTab,
  ]);

  const handleQuickBurn = useCallback(() => {
    const currentTabs = useTabsStore.getState().tabs;
    for (const tab of currentTabs) {
      if (tab.isPrivate) {
        browserRefs.current.get(tab.id)?.clearCache();
      }
    }
    if (activeTab.isPrivate) {
      splitPaneRef.current?.clearCache();
    }
    quickBurnPrivateTabs();
    setPrivateSplitPrimaryUrl(null);
    setSplitPrimaryFullscreen(false);
    setFindVisible(false);
    setFindQuery('');
    setFindMatch({ current: 0, total: 0 });
    setSiteInfoVisible(false);
    setBarsVisible(true);
  }, [activeTab.isPrivate, quickBurnPrivateTabs]);

  // In Split Screen the bars live inside the secondary column so the map
  // pane gets the full screen height.
  const addressBar = (
    <>
      <AddressBar
        url={activeTab.url}
        isLoading={activeTab.isLoading}
        progress={activeTab.progress}
        isPrivate={activeTab.isPrivate}
        isDesktopMode={activeTab.isDesktopMode}
        isCarLayout={isCarLayout}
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
      />
      <FindInPageBar
        visible={findVisible && Boolean(activeTab.url) && !paneFullscreenActive}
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
      isSplitView={splitViewEnabled}
      tabCount={currentModeTabCount}
      isPrivate={activeTab.isPrivate}
      isCarLayout={isCarLayout}
      compact={splitViewEnabled}
      visible
      theme={theme}
      t={t}
      onToggleSplitView={handleToggleSplitView}
      onOpenSplitPicker={() => setSplitPickerPane(2)}
      onOpenTabs={() => setTabsModalVisible(true)}
      onOpenMenu={() => setMenuVisible(true)}
    />
  );

  return (
    <SafeAreaView
      // left/right: keep the notch / Dynamic Island off the panes in landscape.
      edges={['top', 'bottom', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.surface }]}
    >
      <StatusBar style={theme.statusBarStyle} />

      {quota.showFiveMinBanner ? (
        <View
          style={[
            styles.warningBanner,
            { backgroundColor: theme.dangerSoft, borderBottomColor: theme.danger },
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

      {splitViewEnabled ? null : addressBar}

      <View
        style={[
          styles.content,
          splitViewEnabled && {
            flexDirection: isLandscape
              ? splitSwapped
                ? 'row-reverse'
                : 'row'
              : splitSwapped
                ? 'column-reverse'
                : 'column',
          },
          { backgroundColor: theme.background },
        ]}
        onLayout={(event: LayoutChangeEvent) => {
          const { width: w, height: h } = event.nativeEvent.layout;
          setSplitContainer({ width: w, height: h });
        }}
      >
        {splitViewEnabled ? (
          <>
            <View style={{ flex: effectiveSplitRatio }}>
              <SplitMapsPane
                ref={splitPaneRef}
                url={effectiveSplitPrimaryUrl}
                isPrivate={activeTab.isPrivate}
                privateBurnCounter={privateBurnCounter}
                adBlockerEnabled={adBlockerEnabled}
                backgroundAudioEnabled={backgroundAudioEnabled}
                isCarLayout={isCarLayout}
                theme={theme}
                t={t}
                onUrlChange={setSplitPrimaryLiveUrl}
                onCanGoBackChange={setSplitPrimaryCanGoBack}
                onPseudoFullscreenChange={setSplitPrimaryFullscreen}
                onAdBlocked={incrementBlockedAds}
                onOpenAppPicker={() => setSplitPickerPane(1)}
                onSwapSides={toggleSplitSwapped}
                onClose={() => setSplitViewEnabled(false)}
              />
            </View>
            <SplitDivider
              isHorizontal={isLandscape}
              containerSize={isLandscape ? splitContainer.width : splitContainer.height}
              ratio={effectiveSplitRatio}
              inverted={splitSwapped}
              isCarLayout={isCarLayout}
              theme={theme}
              accessibilityLabel={t.splitDividerLabel}
              onRatioChange={setDragSplitRatio}
              onRatioCommit={(ratio) => {
                setSplitRatio(ratio);
                setDragSplitRatio(null);
              }}
            />
          </>
        ) : null}
        <View
          style={
            splitViewEnabled ? { flex: 1 - effectiveSplitRatio } : styles.content
          }
        >
          {splitViewEnabled ? addressBar : null}
          <View style={styles.content}>
            {mountedTabs.map((tab) => {
              const isActive = tab.id === activeTab.id && Boolean(activeTab.url);
              return (
                <View
                  key={tab.id}
                  pointerEvents={isActive ? 'auto' : 'none'}
                  style={
                    isActive
                      ? styles.mountedPaneActive
                      : styles.mountedPaneHidden
                  }
                >
                  <BrowserView
                    ref={(handle) => setBrowserRef(tab.id, handle)}
                    tab={tab}
                    adBlockerEnabled={adBlockerEnabled}
                    backgroundAudioEnabled={backgroundAudioEnabled}
                    privateBurnCounter={privateBurnCounter}
                    theme={theme}
                    t={t}
                    onNavigationChange={handleNavigationChange}
                    onLoadProgress={handleLoadProgress}
                    onScrollDirection={
                      isActive ? handleScrollDirection : NOOP_SCROLL
                    }
                    onAdBlocked={incrementBlockedAds}
                    containFullscreen={isActive && splitViewEnabled}
                    onPseudoFullscreenChange={handlePseudoFullscreenChange}
                    onFindInPageResult={handleFindInPageResult}
                  />
                </View>
              );
            })}
            {activeTab.url ? null : (
              <View style={styles.mountedPaneActive}>
                <SpeedDial
                  isPrivate={activeTab.isPrivate}
                  isCarLayout={isCarLayout}
                  isSplitView={splitViewEnabled}
                  showQuotaBanner={quota.paywallActive && !quota.isPremium}
                  remainingQuotaSeconds={quota.remainingSeconds}
                  language={language}
                  theme={theme}
                  t={t}
                  onNavigate={handleNavigate}
                  onToggleSplitView={handleToggleSplitView}
                  onOpenPaywall={() => setPaywallOpen(true)}
                />
              </View>
            )}
          </View>
          {splitViewEnabled ? bottomToolbar : null}
        </View>
      </View>

      {splitViewEnabled ? null : bottomToolbar}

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
        isSplitView={splitViewEnabled}
        theme={theme}
        t={t}
        onClose={() => setMenuVisible(false)}
        onToggleSplitView={handleToggleSplitView}
        onOpenSplitPicker={() => setSplitPickerPane(1)}
        onShare={() => void handleShare()}
        onToggleBookmark={handleToggleBookmark}
        onToggleDesktopMode={() => toggleDesktopMode(activeTab.id)}
        onFindInPage={() => {
          setBarsVisible(true);
          setFindVisible(true);
        }}
        onReload={() => getActiveBrowser()?.reload()}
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

      <SplitAppPickerModal
        visible={splitPickerPane !== null}
        initialPane={splitPickerPane ?? 1}
        pane1Url={splitPrimaryLiveUrl}
        pane2Url={activeTab.url}
        isCarLayout={isCarLayout}
        theme={theme}
        t={t}
        onClose={() => setSplitPickerPane(null)}
        onSelectPaneUrl={handleSelectSplitPaneUrl}
        onSwapSides={toggleSplitSwapped}
        onLaunchGacSplit={handleLaunchGacSplit}
        onLaunchNavSplit={
          Platform.OS === 'android' ? handleLaunchNavSplit : undefined
        }
      />
    </SafeAreaView>
  );
};

const NOOP_SCROLL = () => undefined;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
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
    borderBottomWidth: StyleSheet.hairlineWidth,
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
    fontSize: 12,
    fontWeight: '700',
  },
});
