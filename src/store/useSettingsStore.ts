import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_SPLIT_PRIMARY_URL } from '../utils/mapsHelper';
import { clampSplitRatio, DEFAULT_SPLIT_RATIO } from '../utils/splitRatio';
import { AppLanguage, AppSettings, SearchEngine, ThemeMode } from '../types';

interface SettingsState extends AppSettings {
  blockedAdsCount: number;
  /**
   * Runtime only (never persisted): true once the persisted settings were
   * read from AsyncStorage (also on a read error, so the app never stays
   * blocked). PrivacyOverlay waits for it to apply App Lock on cold launch.
   */
  hasHydrated: boolean;
  setLanguage: (language: AppLanguage) => void;
  setTheme: (theme: ThemeMode) => void;
  setSearchEngine: (searchEngine: SearchEngine) => void;
  setAdBlockerEnabled: (enabled: boolean) => void;
  setAppLockEnabled: (enabled: boolean) => void;
  setPrivacyBlurEnabled: (enabled: boolean) => void;
  setBackgroundAudioEnabled: (enabled: boolean) => void;
  setCarModeEnabled: (enabled: boolean) => void;
  setSplitViewEnabled: (enabled: boolean) => void;
  toggleSplitSwapped: () => void;
  setSplitRatio: (ratio: number) => void;
  setSplitPrimaryUrl: (url: string) => void;
  incrementBlockedAds: () => void;
  resetBlockedAds: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'th',
      theme: 'system',
      searchEngine: 'google',
      adBlockerEnabled: true,
      appLockEnabled: false,
      privacyBlurEnabled: true,
      backgroundAudioEnabled: true,
      carModeEnabled: false,
      splitViewEnabled: false,
      splitSwapped: false,
      splitRatio: DEFAULT_SPLIT_RATIO,
      splitPrimaryUrl: DEFAULT_SPLIT_PRIMARY_URL,
      blockedAdsCount: 0,
      hasHydrated: false,

      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      setSearchEngine: (searchEngine) => set({ searchEngine }),
      setAdBlockerEnabled: (adBlockerEnabled) => set({ adBlockerEnabled }),
      setAppLockEnabled: (appLockEnabled) => set({ appLockEnabled }),
      setPrivacyBlurEnabled: (privacyBlurEnabled) => set({ privacyBlurEnabled }),
      setBackgroundAudioEnabled: (backgroundAudioEnabled) =>
        set({ backgroundAudioEnabled }),
      setCarModeEnabled: (carModeEnabled) => set({ carModeEnabled }),
      setSplitViewEnabled: (splitViewEnabled) => set({ splitViewEnabled }),
      toggleSplitSwapped: () =>
        set((state) => ({ splitSwapped: !state.splitSwapped })),
      setSplitRatio: (ratio) => set({ splitRatio: clampSplitRatio(ratio) }),
      setSplitPrimaryUrl: (url) => {
        const trimmed = url.trim();
        if (!trimmed) return;
        set({ splitPrimaryUrl: trimmed });
      },
      incrementBlockedAds: () =>
        set((state) => ({ blockedAdsCount: state.blockedAdsCount + 1 })),
      resetBlockedAds: () => set({ blockedAdsCount: 0 }),
    }),
    {
      name: 'paivate-settings-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => {
        const { hasHydrated: _runtimeOnly, ...persisted } = state;
        return persisted;
      },
      // Called after rehydration (success or error); storage is async, so
      // `useSettingsStore` is already initialised when this runs.
      onRehydrateStorage: () => () => {
        useSettingsStore.setState({ hasHydrated: true });
      },
    }
  )
);
