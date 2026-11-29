import { useEffect, useRef } from 'react';
import { Linking, NativeModules, Platform } from 'react-native';
import { useBookmarksStore } from '../store/useBookmarksStore';
import { useSettingsStore } from '../store/useSettingsStore';
import {
  buildCarPlaySyncPayload,
  CarPlayDeepLinkAction,
  parseCarPlayDeepLink,
} from '../utils/carPlayBridge';

interface PaiVateCarPlayNativeModule {
  syncData: (jsonPayload: string) => void;
}

function getCarPlayNativeModule(): PaiVateCarPlayNativeModule | null {
  if (Platform.OS !== 'ios') return null;
  const candidate = (NativeModules as Record<string, unknown>).PaiVateCarPlay;
  if (
    typeof candidate === 'object' &&
    candidate !== null &&
    'syncData' in candidate &&
    typeof (candidate as { syncData: unknown }).syncData === 'function'
  ) {
    return candidate as PaiVateCarPlayNativeModule;
  }
  return null;
}

/**
 * Syncs non-private Speed Dial, Bookmarks, and settings from Zustand to the
 * native iOS CarPlay scene, and routes `paivate://` actions triggered from
 * CarPlay back into the phone browser cleanly.
 */
export function useCarPlaySync(handlers: {
  onOpenUrl: (url: string) => void;
  onToggleSplitView: () => void;
}): void {
  const language = useSettingsStore((s) => s.language);
  const splitViewEnabled = useSettingsStore((s) => s.splitViewEnabled);
  const adBlockerEnabled = useSettingsStore((s) => s.adBlockerEnabled);
  const speedDial = useBookmarksStore((s) => s.speedDial);
  const bookmarks = useBookmarksStore((s) => s.bookmarks);

  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  // 1. Push Speed Dial + Bookmarks snapshot to native iOS CarPlay UserDefaults
  useEffect(() => {
    const nativeModule = getCarPlayNativeModule();
    if (!nativeModule) return;

    const payload = buildCarPlaySyncPayload({
      language,
      splitViewEnabled,
      adBlockerEnabled,
      speedDial,
      bookmarks,
    });

    try {
      nativeModule.syncData(JSON.stringify(payload));
    } catch {
      // Non-fatal: CarPlay scene falls back to defaults if sync fails
    }
  }, [language, splitViewEnabled, adBlockerEnabled, speedDial, bookmarks]);

  // 2. Listen for `paivate://` deep links triggered from CarPlay templates
  useEffect(() => {
    const dispatch = (action: CarPlayDeepLinkAction | null) => {
      if (!action) return;
      if (action.type === 'open_url') {
        handlersRef.current.onOpenUrl(action.url);
      } else if (action.type === 'toggle_split') {
        handlersRef.current.onToggleSplitView();
      }
    };

    void Linking.getInitialURL()
      .then((initialUrl) => {
        if (initialUrl) dispatch(parseCarPlayDeepLink(initialUrl));
      })
      .catch(() => undefined);

    const subscription = Linking.addEventListener('url', ({ url }) => {
      dispatch(parseCarPlayDeepLink(url));
    });

    return () => subscription.remove();
  }, []);
}
