import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Tab, TabMode } from '../types';
import { generateId, getFaviconUrl } from '../utils/urlHelper';

function buildNewTab(isPrivate: boolean, initialUrl = ''): Tab {
  const now = Date.now();
  return {
    id: generateId(isPrivate ? 'priv' : 'tab'),
    title: '',
    url: initialUrl,
    isPrivate,
    isDesktopMode: false,
    canGoBack: false,
    canGoForward: false,
    isLoading: false,
    progress: 0,
    faviconUrl: initialUrl ? getFaviconUrl(initialUrl) : undefined,
    createdAt: now,
    updatedAt: now,
  };
}

const initialNormalTab = buildNewTab(false);

interface TabsState {
  tabs: Tab[];
  activeTabId: string;
  activeMode: TabMode;
  privateBurnCounter: number;

  createTab: (isPrivate: boolean, initialUrl?: string) => string;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  setActiveMode: (mode: TabMode) => void;
  updateTab: (
    id: string,
    patch: Partial<Omit<Tab, 'id' | 'isPrivate' | 'createdAt'>>
  ) => void;
  toggleDesktopMode: (id: string) => void;
  quickBurnPrivateTabs: () => void;
}

interface PersistedTabsSlice {
  tabs: Tab[];
  activeTabId: string;
}

export const useTabsStore = create<TabsState>()(
  persist(
    (set, get) => ({
      tabs: [initialNormalTab],
      activeTabId: initialNormalTab.id,
      activeMode: 'normal',
      privateBurnCounter: 0,

      createTab: (isPrivate, initialUrl = '') => {
        const tab = buildNewTab(isPrivate, initialUrl);
        set((state) => ({
          tabs: [...state.tabs, tab],
          activeTabId: tab.id,
          activeMode: isPrivate ? 'private' : 'normal',
        }));
        return tab.id;
      },

      closeTab: (id) => {
        const state = get();
        const target = state.tabs.find((t) => t.id === id);
        if (!target) return;

        const remaining = state.tabs.filter((t) => t.id !== id);
        const sameModeRemaining = remaining.filter(
          (t) => t.isPrivate === target.isPrivate
        );

        // If closing the last normal tab, create a clean new normal tab
        if (!target.isPrivate && sameModeRemaining.length === 0) {
          const fresh = buildNewTab(false);
          set({
            tabs: [...remaining, fresh],
            activeTabId: fresh.id,
            activeMode: 'normal',
          });
          return;
        }

        // If closing the last private tab, fall back to a normal tab
        if (target.isPrivate && sameModeRemaining.length === 0) {
          const normalTabs = remaining.filter((t) => !t.isPrivate);
          if (normalTabs.length > 0) {
            set({
              tabs: remaining,
              activeTabId: normalTabs[normalTabs.length - 1].id,
              activeMode: 'normal',
            });
          } else {
            const fresh = buildNewTab(false);
            set({
              tabs: [fresh],
              activeTabId: fresh.id,
              activeMode: 'normal',
            });
          }
          return;
        }

        const nextActiveId =
          state.activeTabId === id
            ? sameModeRemaining[sameModeRemaining.length - 1].id
            : state.activeTabId;

        set({
          tabs: remaining,
          activeTabId: nextActiveId,
        });
      },

      setActiveTab: (id) => {
        const tab = get().tabs.find((t) => t.id === id);
        if (!tab) return;
        set({
          activeTabId: tab.id,
          activeMode: tab.isPrivate ? 'private' : 'normal',
        });
      },

      setActiveMode: (mode) => {
        const state = get();
        const isPrivate = mode === 'private';
        const matching = state.tabs.filter((t) => t.isPrivate === isPrivate);

        if (matching.length > 0) {
          set({
            activeMode: mode,
            activeTabId: matching[matching.length - 1].id,
          });
          return;
        }

        // Automatically open a fresh tab in the requested mode if none exist
        const fresh = buildNewTab(isPrivate);
        set({
          tabs: [...state.tabs, fresh],
          activeTabId: fresh.id,
          activeMode: mode,
        });
      },

      updateTab: (id, patch) =>
        set((state) => ({
          tabs: state.tabs.map((tab) => {
            if (tab.id !== id) return tab;
            const nextUrl = patch.url !== undefined ? patch.url : tab.url;
            return {
              ...tab,
              ...patch,
              faviconUrl:
                patch.url !== undefined
                  ? nextUrl
                    ? getFaviconUrl(nextUrl)
                    : undefined
                  : tab.faviconUrl,
              updatedAt: Date.now(),
            };
          }),
        })),

      toggleDesktopMode: (id) =>
        set((state) => ({
          tabs: state.tabs.map((tab) =>
            tab.id === id
              ? {
                  ...tab,
                  isDesktopMode: !tab.isDesktopMode,
                  updatedAt: Date.now(),
                }
              : tab
          ),
        })),

      quickBurnPrivateTabs: () =>
        set((state) => {
          const normalTabs = state.tabs.filter((t) => !t.isPrivate);
          const ensuredNormalTabs =
            normalTabs.length > 0 ? normalTabs : [buildNewTab(false)];
          return {
            tabs: ensuredNormalTabs,
            activeTabId: ensuredNormalTabs[ensuredNormalTabs.length - 1].id,
            activeMode: 'normal',
            privateBurnCounter: state.privateBurnCounter + 1,
          };
        }),
    }),
    {
      name: 'paivate-tabs-v1',
      storage: createJSONStorage(() => AsyncStorage),
      // Strictly keep Private Tabs in memory only — never persist them to disk
      partialize: (state): PersistedTabsSlice => {
        const normalTabs = state.tabs
          .filter((t) => !t.isPrivate)
          .map((t) => ({
            ...t,
            isLoading: false,
            progress: 0,
          }));
        const fallbackTabs =
          normalTabs.length > 0 ? normalTabs : [buildNewTab(false)];
        const activeNormal =
          fallbackTabs.find((t) => t.id === state.activeTabId) ??
          fallbackTabs[0];

        return {
          tabs: fallbackTabs,
          activeTabId: activeNormal.id,
        };
      },
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        if (!state.tabs || state.tabs.length === 0) {
          const fresh = buildNewTab(false);
          state.tabs = [fresh];
          state.activeTabId = fresh.id;
          state.activeMode = 'normal';
        }
      },
    }
  )
);
