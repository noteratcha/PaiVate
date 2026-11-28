import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Share,
  StyleSheet,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import type { WebViewNavigation } from 'react-native-webview';
import { AddressBar } from '../components/AddressBar';
import { BottomToolbar } from '../components/BottomToolbar';
import { BrowserView, BrowserViewHandle } from '../components/BrowserView';
import { PageMenuModal } from '../components/PageMenuModal';
import { SpeedDial } from '../components/SpeedDial';
import { SplitMapsPane } from '../components/SplitMapsPane';
import { TabSwitcherModal } from '../components/TabSwitcherModal';
import { getTranslations } from '../i18n/translations';
import { useBookmarksStore } from '../store/useBookmarksStore';
import { useHistoryStore } from '../store/useHistoryStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useTabsStore } from '../store/useTabsStore';
import { resolveTheme } from '../theme/colors';
import { resolveInputToUrl } from '../utils/urlHelper';
import { BookmarksScreen } from './BookmarksScreen';
import { HistoryScreen } from './HistoryScreen';
import { SettingsScreen } from './SettingsScreen';

export const MainBrowserScreen: React.FC = () => {
  const systemScheme = useColorScheme();
  const { width, height } = useWindowDimensions();
  const browserRef = useRef<BrowserViewHandle | null>(null);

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
  const incrementBlockedAds = useSettingsStore((s) => s.incrementBlockedAds);
  const isCarLayout = carModeEnabled || (width >= 720 && width > height);
  const splitViewEnabled = useSettingsStore((s) => s.splitViewEnabled);
  const splitSwapped = useSettingsStore((s) => s.splitSwapped);
  const setSplitViewEnabled = useSettingsStore((s) => s.setSplitViewEnabled);
  const toggleSplitSwapped = useSettingsStore((s) => s.toggleSplitSwapped);
  const isLandscape = width > height;

  const bookmarks = useBookmarksStore((s) => s.bookmarks);
  const addBookmark = useBookmarksStore((s) => s.addBookmark);
  const removeBookmarkByUrl = useBookmarksStore((s) => s.removeBookmarkByUrl);

  const addHistoryItem = useHistoryStore((s) => s.addHistoryItem);

  // Local UI state
  const [barsVisible, setBarsVisible] = useState(true);
  const [tabsModalVisible, setTabsModalVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [bookmarksVisible, setBookmarksVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);

  const activeTab = useMemo(
    () => tabs.find((tab) => tab.id === activeTabId) ?? tabs[0],
    [tabs, activeTabId]
  );

  const currentModeTabCount = useMemo(
    () => tabs.filter((tab) => tab.isPrivate === activeTab.isPrivate).length,
    [tabs, activeTab.isPrivate]
  );

  const theme = useMemo(
    () => resolveTheme(themeMode, systemScheme, activeTab.isPrivate),
    [themeMode, systemScheme, activeTab.isPrivate]
  );

  const t = useMemo(() => getTranslations(language), [language]);

  const isCurrentPageBookmarked = useMemo(
    () => Boolean(activeTab.url) && bookmarks.some((b) => b.url === activeTab.url),
    [bookmarks, activeTab.url]
  );

  const handleNavigate = useCallback(
    (rawInput: string) => {
      const resolvedUrl = resolveInputToUrl(rawInput, searchEngine);
      if (!resolvedUrl) return;
      setBarsVisible(true);
      updateTab(activeTab.id, {
        url: resolvedUrl,
        isLoading: true,
        progress: 0.1,
      });
    },
    [activeTab.id, searchEngine, updateTab]
  );

  const handleNavigationChange = useCallback(
    (nav: WebViewNavigation) => {
      updateTab(activeTab.id, {
        title: nav.title || activeTab.title,
        url: nav.url || activeTab.url,
        canGoBack: nav.canGoBack,
        canGoForward: nav.canGoForward,
        isLoading: nav.loading,
      });

      // Strictly never record history for Private Tabs
      if (!activeTab.isPrivate && !nav.loading && nav.url) {
        addHistoryItem(nav.title, nav.url);
      }
    },
    [activeTab.id, activeTab.isPrivate, activeTab.title, activeTab.url, addHistoryItem, updateTab]
  );

  const handleLoadProgress = useCallback(
    (progress: number) => {
      updateTab(activeTab.id, {
        progress,
        isLoading: progress < 1,
      });
    },
    [activeTab.id, updateTab]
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

  const handleQuickBurn = useCallback(() => {
    browserRef.current?.clearCache();
    quickBurnPrivateTabs();
    setBarsVisible(true);
  }, [quickBurnPrivateTabs]);

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safeArea, { backgroundColor: theme.surface }]}
    >
      <StatusBar style={theme.statusBarStyle} />

      <AddressBar
        url={activeTab.url}
        isLoading={activeTab.isLoading}
        progress={activeTab.progress}
        isPrivate={activeTab.isPrivate}
        isDesktopMode={activeTab.isDesktopMode}
        isCarLayout={isCarLayout}
        visible={barsVisible || !activeTab.url}
        theme={theme}
        t={t}
        onSubmit={handleNavigate}
        onReload={() => browserRef.current?.reload()}
        onStopLoading={() => browserRef.current?.stopLoading()}
        onToggleDesktopMode={() => toggleDesktopMode(activeTab.id)}
      />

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
      >
        {splitViewEnabled ? (
          <View
            style={[
              styles.splitPrimary,
              {
                borderColor: theme.border,
                [isLandscape
                  ? splitSwapped
                    ? 'borderLeftWidth'
                    : 'borderRightWidth'
                  : splitSwapped
                    ? 'borderTopWidth'
                    : 'borderBottomWidth']: 1,
              },
            ]}
          >
            <SplitMapsPane
              isCarLayout={isCarLayout}
              theme={theme}
              t={t}
              onSwapSides={toggleSplitSwapped}
              onClose={() => setSplitViewEnabled(false)}
            />
          </View>
        ) : null}
        <View style={splitViewEnabled ? styles.splitSecondary : styles.content}>
        {activeTab.url ? (
          <BrowserView
            ref={browserRef}
            tab={activeTab}
            adBlockerEnabled={adBlockerEnabled}
            backgroundAudioEnabled={backgroundAudioEnabled}
            privateBurnCounter={privateBurnCounter}
            theme={theme}
            t={t}
            onNavigationChange={handleNavigationChange}
            onLoadProgress={handleLoadProgress}
            onScrollDirection={handleScrollDirection}
            onAdBlocked={incrementBlockedAds}
          />
        ) : (
          <SpeedDial
            isPrivate={activeTab.isPrivate}
            isCarLayout={isCarLayout}
            theme={theme}
            t={t}
            onNavigate={handleNavigate}
          />
        )}
        </View>
      </View>

      <BottomToolbar
        canGoBack={activeTab.canGoBack}
        canGoForward={activeTab.canGoForward}
        canShare={Boolean(activeTab.url)}
        tabCount={currentModeTabCount}
        isPrivate={activeTab.isPrivate}
        isCarLayout={isCarLayout}
        visible={barsVisible || !activeTab.url}
        theme={theme}
        t={t}
        onGoBack={() => browserRef.current?.goBack()}
        onGoForward={() => browserRef.current?.goForward()}
        onShare={() => void handleShare()}
        onOpenTabs={() => setTabsModalVisible(true)}
        onOpenMenu={() => setMenuVisible(true)}
      />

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
        onToggleSplitView={() => setSplitViewEnabled(!splitViewEnabled)}
        onToggleBookmark={handleToggleBookmark}
        onToggleDesktopMode={() => toggleDesktopMode(activeTab.id)}
        onReload={() => browserRef.current?.reload()}
        onOpenBookmarks={() => setBookmarksVisible(true)}
        onOpenHistory={() => setHistoryVisible(true)}
        onOpenSettings={() => setSettingsVisible(true)}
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
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  // Split Screen: primary (Google Maps) 60%, secondary (active tab) 40%
  splitPrimary: {
    flex: 3,
  },
  splitSecondary: {
    flex: 2,
  },
});
