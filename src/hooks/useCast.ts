import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Linking } from 'react-native';
import { BrowserViewHandle } from '../components/BrowserView';
import { CastFailure, forPrivateTab } from '../core/media/castVideo';
import { TranslationStrings } from '../i18n/translations';
import { castVideo, onCastState, sendCastCommand } from '../services/castBridge';
import { isYouTubeUrl } from '../utils/urlHelper';

export interface CastSessionInfo {
  status: 'connecting' | 'connected';
  deviceName: string;
  title: string;
  isPlaying: boolean;
}

interface CastSource {
  url: string;
  isPrivate: boolean;
  browser: BrowserViewHandle | undefined;
}

/** "Cast to TV" for the page the user is on, plus the state of the TV. */
export function useCast(t: TranslationStrings) {
  const [session, setSession] = useState<CastSessionInfo | null>(null);
  // What was last sent to the TV (memory only).
  const sentRef = useRef<{ title: string; source: CastSource } | null>(null);
  const localPausedRef = useRef(false);
  const errorShownRef = useRef(false);

  useEffect(
    () =>
      onCastState((event) => {
        if (event.state === 'error') {
          setSession((prev) =>
            prev && event.deviceName ? { ...prev, isPlaying: false } : null
          );
          if (errorShownRef.current) return;
          errorShownRef.current = true;
          Alert.alert(
            t.castToTv,
            event.reason === 'load_failed' ? t.castLoadFailed : t.castConnectFailed
          );
          return;
        }
        if (event.state === 'idle') {
          setSession(null);
          sentRef.current = null;
          return;
        }
        // The TV took over: do not play the same video twice.
        if (event.state === 'connected' && event.isPlaying && !localPausedRef.current) {
          localPausedRef.current = true;
          sentRef.current?.source.browser?.sendMediaCommand('pause');
        }
        setSession({
          status: event.state,
          deviceName: event.deviceName,
          title: sentRef.current?.title ?? '',
          isPlaying: event.isPlaying,
        });
      }),
    [t]
  );

  const castPage = useCallback(
    async (source: CastSource) => {
      if (isYouTubeUrl(source.url)) {
        Alert.alert(t.castToTv, t.castYouTube, [
          { text: t.cancel, style: 'cancel' },
          {
            text: t.open,
            onPress: () => void Linking.openURL(source.url).catch(() => undefined),
          },
        ]);
        return;
      }
      const found = (await source.browser?.findCastVideo()) ?? {
        ok: false as const,
        reason: 'none' as const,
      };
      if (!found.ok) {
        const messages: Record<CastFailure, string> = {
          none: t.castNoVideo,
          iframe: t.castEmbedded,
          drm: t.castProtected,
          unsupported: t.castUnsupported,
        };
        Alert.alert(t.castToTv, messages[found.reason]);
        return;
      }
      const video = source.isPrivate ? forPrivateTab(found.video) : found.video;
      sentRef.current = { title: video.title, source };
      localPausedRef.current = false;
      errorShownRef.current = false;
      if (!(await castVideo(video))) Alert.alert(t.castToTv, t.castUnavailable);
    },
    [t]
  );

  /** Quick Burn: a private video must not keep playing on the TV. */
  const stopPrivateCast = useCallback(() => {
    if (sentRef.current?.source.isPrivate) sendCastCommand('stop');
  }, []);

  return { session, castPage, stopPrivateCast };
}
