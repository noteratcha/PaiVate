import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { AppLanguage, AppSettings, SearchEngine, ThemeMode } from '../types';

interface SettingsState extends AppSettings {
  blockedAdsCount: number;
  setLanguage: (language: AppLanguage) => void;
  setTheme: (theme: ThemeMode) => void;
  setSearchEngine: (searchEngine: SearchEngine) => void;
  setAdBlockerEnabled: (enabled: boolean) => void;
  setAppLockEnabled: (enabled: boolean) => void;
  setPrivacyBlurEnabled: (enabled: boolean) => void;
  setBackgroundAudioEnabled: (enabled: boolean) => void;
  setCarModeEnabled: (enabled: boolean) => void;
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
      blockedAdsCount: 0,

      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      setSearchEngine: (searchEngine) => set({ searchEngine }),
      setAdBlockerEnabled: (adBlockerEnabled) => set({ adBlockerEnabled }),
      setAppLockEnabled: (appLockEnabled) => set({ appLockEnabled }),
      setPrivacyBlurEnabled: (privacyBlurEnabled) => set({ privacyBlurEnabled }),
      setBackgroundAudioEnabled: (backgroundAudioEnabled) =>
        set({ backgroundAudioEnabled }),
      setCarModeEnabled: (carModeEnabled) => set({ carModeEnabled }),
      incrementBlockedAds: () =>
        set((state) => ({ blockedAdsCount: state.blockedAdsCount + 1 })),
      resetBlockedAds: () => set({ blockedAdsCount: 0 }),
    }),
    {
      name: 'paivate-settings-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
