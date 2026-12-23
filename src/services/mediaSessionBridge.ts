import { NativeModule, requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';
import {
  PLAY_WHEN_READY_JS,
  SessionRecentItem,
  SessionSnapshot,
  SessionTrack,
  webViewNativeId,
} from '../core/media/mediaSession';

/**
 * JS side of modules/paivate-media-session (Android). In Expo Go, on iOS and
 * in store builds without the service every call is a no-op.
 */
interface MediaCommandEvent {
  command: string;
  id: string;
}

type MediaSessionEvents = {
  onMediaCommand: (event: MediaCommandEvent) => void;
};

declare class PaiVateMediaSession extends NativeModule<MediaSessionEvents> {
  readonly isEnabled: boolean;
  update(track: SessionTrack | null, recent: SessionRecentItem[]): Promise<void>;
  runInPage(nativeId: string, js: string): Promise<boolean>;
  openAndPlay(nativeId: string, url: string, playJs: string): Promise<boolean>;
}

const native =
  Platform.OS === 'android'
    ? requireOptionalNativeModule<PaiVateMediaSession>('PaiVateMediaSession')
    : null;

export const isMediaSessionEnabled = native?.isEnabled === true;

export function publishMediaSession(snapshot: SessionSnapshot): void {
  if (!native || !isMediaSessionEnabled) return;
  native.update(snapshot.track, snapshot.recent).catch(() => undefined);
}

export function onMediaSessionCommand(
  listener: (event: MediaCommandEvent) => void
): () => void {
  if (!native || !isMediaSessionEnabled) return () => undefined;
  const subscription = native.addListener('onMediaCommand', listener);
  return () => subscription.remove();
}

/** Runs JS in a tab's page even while the app is in the background. */
export function runInPage(
  tabId: string,
  js: string,
  fallback: () => void
): void {
  if (!native) {
    fallback();
    return;
  }
  native.runInPage(webViewNativeId(tabId), js).then(
    (done) => {
      if (!done) fallback();
    },
    fallback
  );
}

/**
 * Starts a page's player in an existing tab. Loads the page first unless the
 * WebView is really showing it (tab.url can be stale in the background).
 */
export async function openAndPlay(tabId: string, url: string): Promise<boolean> {
  if (!native) return false;
  try {
    return await native.openAndPlay(webViewNativeId(tabId), url, PLAY_WHEN_READY_JS);
  } catch {
    return false;
  }
}
