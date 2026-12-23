import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import WebView, {
  WebViewMessageEvent,
  WebViewNavigation,
} from 'react-native-webview';
import type {
  FileDownloadEvent,
  ShouldStartLoadRequest,
  WebViewErrorEvent,
  WebViewHttpErrorEvent,
  WebViewProgressEvent,
} from 'react-native-webview/lib/WebViewTypes';
import { RotateCw, WifiOff } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { Tab, ThemePalette } from '../types';
import {
  AD_BLOCK_INJECTED_JS,
  SCROLL_DETECTION_INJECTED_JS,
  shouldBlockRequest,
} from '../utils/adBlockRules';
import { devLog } from '../utils/devLog';
import {
  buildFindInPageJS,
  CLEAR_FIND_JS,
  FIND_NEXT_JS,
  FIND_PREV_JS,
} from '../utils/findInPageHelper';
import { getContainFullscreenJS } from '../utils/fullscreenHelper';
import {
  classifyMapsNavigation,
  isGoogleMapsUrl,
  MAPS_DISMISS_APP_PROMPT_JS,
  parseAndroidIntentUrl,
} from '../utils/mapsHelper';
import {
  buildPageTextZoomJS,
  DEFAULT_PAGE_TEXT_ZOOM,
  SCROLL_TO_TOP_ON_OPEN_JS,
  TRIGGER_VIDEO_FOCUS_JS,
} from '../utils/pageHelper';
import {
  AUTO_UNMUTE_INJECTED_JS,
  BACKGROUND_AUDIO_INJECTED_JS,
} from '../utils/mediaHelper';
import {
  isDownloadableUrl,
  isExternalScheme,
  isYouTubeUrl,
} from '../utils/urlHelper';
import {
  buildMediaCommandJS,
  MEDIA_SESSION_BRIDGE_JS,
  MediaCommand,
  MediaStatePayload,
  parseMediaStateMessage,
} from '../core/media/nowPlaying';
import {
  buildFindCastVideoJS,
  CastLookup,
  parseCastVideoMessage,
} from '../core/media/castVideo';
import { webViewNativeId } from '../core/media/mediaSession';
import { runInPage } from '../services/mediaSessionBridge';
import { getUserAgent } from '../utils/userAgents';

export interface BrowserViewHandle {
  goBack: () => void;
  goForward: () => void;
  reload: () => void;
  stopLoading: () => void;
  clearCache: () => void;
  findInPage: (query: string) => void;
  findNext: () => void;
  findPrevious: () => void;
  clearFindInPage: () => void;
  exitFullscreen: () => void;
  triggerVideoMode: () => void;
  sendMediaCommand: (command: MediaCommand) => void;
  /** Looks for a video a TV can play. Do not call on YouTube pages. */
  findCastVideo: () => Promise<CastLookup>;
}

interface BrowserViewProps {
  tab: Tab;
  adBlockerEnabled: boolean;
  backgroundAudioEnabled: boolean;
  pageTextZoom?: number;
  privateBurnCounter: number;
  theme: ThemePalette;
  t: TranslationStrings;
  /**
   * Every WebView callback carries the EMITTING tab (id + isPrivate captured
   * when that WebView was rendered), never "the active tab": a late event
   * during a tab switch / Quick Burn must not touch another tab (BUG-014).
   */
  onNavigationChange: (source: BrowserEventSource, nav: WebViewNavigation) => void;
  onLoadProgress: (source: BrowserEventSource, progress: number) => void;
  onScrollDirection: (direction: 'up' | 'down') => void;
  onAdBlocked: () => void;
  /**
   * Keep site fullscreen (e.g. YouTube) inside this view instead of the
   * native player. Was used by Split Screen (removed 2026-12-02); off by
   * default, which also disables the Google Maps hand-off flow below.
   */
  containFullscreen?: boolean;
  onPseudoFullscreenChange?: (source: BrowserEventSource, active: boolean) => void;
  onFindInPageResult?: (
    source: BrowserEventSource,
    current: number,
    total: number
  ) => void;
  /**
   * "Now playing" reports from the page (Phase 2 media layer). `null` means
   * the page is gone / reloading, so this tab no longer plays anything.
   */
  onMediaState?: (
    source: BrowserEventSource,
    payload: MediaStatePayload | null,
    pageUrl: string
  ) => void;
}

/** Identity of the tab whose WebView emitted an event. */
export interface BrowserEventSource {
  tabId: string;
  isPrivate: boolean;
}

interface ScrollMessagePayload {
  type: 'SCROLL';
  direction: 'up' | 'down';
  y: number;
}

interface PseudoFullscreenPayload {
  type: 'PSEUDO_FULLSCREEN';
  active: boolean;
}

interface FindInPagePayload {
  type: 'FIND_IN_PAGE_RESULT';
  current: number;
  total: number;
}

const CAST_LOOKUP_TIMEOUT_MS = 2500;

function isFindInPageMessage(data: unknown): data is FindInPagePayload {
  if (typeof data !== 'object' || data === null) return false;
  const candidate = data as Record<string, unknown>;
  return (
    candidate.type === 'FIND_IN_PAGE_RESULT' &&
    typeof candidate.current === 'number' &&
    typeof candidate.total === 'number'
  );
}

function isPseudoFullscreenMessage(
  data: unknown
): data is PseudoFullscreenPayload {
  if (typeof data !== 'object' || data === null) return false;
  const candidate = data as Record<string, unknown>;
  return (
    candidate.type === 'PSEUDO_FULLSCREEN' &&
    typeof candidate.active === 'boolean'
  );
}

function isDebugMessage(
  data: unknown
): data is { type: 'PV_DEBUG'; msg: string } {
  if (typeof data !== 'object' || data === null) return false;
  const candidate = data as Record<string, unknown>;
  return candidate.type === 'PV_DEBUG' && typeof candidate.msg === 'string';
}

function isScrollMessage(data: unknown): data is ScrollMessagePayload {
  if (typeof data !== 'object' || data === null) return false;
  const candidate = data as Record<string, unknown>;
  return (
    candidate.type === 'SCROLL' &&
    (candidate.direction === 'up' || candidate.direction === 'down')
  );
}

export const BrowserView = forwardRef<BrowserViewHandle, BrowserViewProps>(
  (
    {
      tab,
      adBlockerEnabled,
      backgroundAudioEnabled,
      pageTextZoom = DEFAULT_PAGE_TEXT_ZOOM,
      privateBurnCounter,
      theme,
      t,
      onNavigationChange,
      onLoadProgress,
      onScrollDirection,
      onAdBlocked,
      containFullscreen = false,
      onPseudoFullscreenChange = NOOP_PSEUDO_FULLSCREEN,
      onFindInPageResult,
      onMediaState,
    },
    ref
  ) => {
    const webViewRef = useRef<WebView<object> | null>(null);
    const [loadError, setLoadError] = useState<string | null>(null);
    const castRequestRef = useRef<{
      token: string;
      resolve: (result: CastLookup) => void;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      goBack: () => webViewRef.current?.goBack(),
      goForward: () => webViewRef.current?.goForward(),
      reload: () => {
        if (loadError) {
          setSource({ key: webViewKey, uri: tab.url });
          setLoadError(null);
          return;
        }
        webViewRef.current?.reload();
      },
      stopLoading: () => webViewRef.current?.stopLoading(),
      clearCache: () => webViewRef.current?.clearCache?.(true),
      findInPage: (query: string) => {
        webViewRef.current?.injectJavaScript(buildFindInPageJS(query));
      },
      findNext: () => {
        webViewRef.current?.injectJavaScript(FIND_NEXT_JS);
      },
      findPrevious: () => {
        webViewRef.current?.injectJavaScript(FIND_PREV_JS);
      },
      clearFindInPage: () => {
        webViewRef.current?.injectJavaScript(CLEAR_FIND_JS);
      },
      exitFullscreen: () => {
        webViewRef.current?.injectJavaScript(
          'window.__pvExitFs && window.__pvExitFs(); true;'
        );
      },
      triggerVideoMode: () => {
        webViewRef.current?.injectJavaScript(TRIGGER_VIDEO_FOCUS_JS);
      },
      sendMediaCommand: (command: MediaCommand) => {
        // Direct path first: React Native holds back injectJavaScript while
        // the app is in the background (car, lock screen, headset).
        const js = buildMediaCommandJS(command);
        runInPage(tab.id, js, () => webViewRef.current?.injectJavaScript(js));
      },
      findCastVideo: () =>
        new Promise<CastLookup>((resolve) => {
          const token = `c${Date.now()}_${Math.random().toString(36).slice(2)}`;
          const finish = (result: CastLookup) => {
            if (castRequestRef.current?.token === token) {
              castRequestRef.current = null;
            }
            resolve(result);
          };
          castRequestRef.current = { token, resolve: finish };
          webViewRef.current?.injectJavaScript(buildFindCastVideoJS(token));
          setTimeout(
            () => finish({ ok: false, reason: 'none' }),
            CAST_LOOKUP_TIMEOUT_MS
          );
        }),
    }));

    // The WebView `source` must only change when the user explicitly requests a
    // URL (address bar, Speed Dial, bookmark), switches tab, or the WebView is
    // remounted (desktop toggle / Quick Burn). URLs reported back by the WebView
    // itself (link taps, redirects, SPA pushState) are written to `tab.url` for
    // display — feeding them back into `source` would reload the page.
    const webViewKey = `${tab.id}_${tab.isDesktopMode ? 'desk' : 'mob'}_${
      tab.isPrivate ? privateBurnCounter : 0
    }`;
    const reportedUrlRef = useRef<string | null>(null);
    const lastMapsNoticeAtRef = useRef(0);
    const lastFallbackRef = useRef<{ url: string; at: number }>({
      url: '',
      at: 0,
    });
    const [source, setSource] = useState<{ key: string; uri: string }>({
      key: webViewKey,
      uri: tab.url,
    });
    // A new WebView (tab switch / desktop toggle / Quick Burn) or a
    // user-requested URL replaces the page, so any error view from the
    // previous page must go too (BUG-012).
    if (source.key !== webViewKey) {
      reportedUrlRef.current = null;
      setSource({ key: webViewKey, uri: tab.url });
      if (loadError !== null) setLoadError(null);
    } else if (tab.url !== source.uri && tab.url !== reportedUrlRef.current) {
      setSource({ key: webViewKey, uri: tab.url });
      if (loadError !== null) setLoadError(null);
    }

    // Identity of the tab this WebView belongs to (BUG-014).
    const eventSource = useMemo<BrowserEventSource>(
      () => ({ tabId: tab.id, isPrivate: tab.isPrivate }),
      [tab.id, tab.isPrivate]
    );

    // Fullscreen containment is installed on every page; its on/off flag is
    // pushed at runtime so toggling Split Screen never reloads the page.
    // The initial flag is taken from the CURRENT value whenever a new WebView
    // is created (webViewKey), not only from the first mount (BUG-016).
    const containRef = useRef(containFullscreen);
    containRef.current = containFullscreen;
    // webViewKey whose first load has already been scrolled to the top.
    const scrolledTopForKeyRef = useRef<string | null>(null);
    const beforeContentJS = useMemo(() => {
      const fullscreenJS = getContainFullscreenJS(containRef.current, __DEV__);
      const base = `${fullscreenJS}\n${AUTO_UNMUTE_INJECTED_JS}\n${MEDIA_SESSION_BRIDGE_JS}`;
      return backgroundAudioEnabled
        ? `${base}\n${BACKGROUND_AUDIO_INJECTED_JS}`
        : base;
    }, [backgroundAudioEnabled, webViewKey]);

    // Install the helper now if the before-content injection did not run
    // (it can be skipped on iOS), apply the current on/off flag, and have the
    // page report its real contained-fullscreen state.
    const syncContainFullscreen = () => {
      const flag = containFullscreen ? 'true' : 'false';
      const debugJS = __DEV__
        ? `try {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'PV_DEBUG',
              msg: 'sync contain=' + ${flag} + ' preinstalled=' + preinstalled +
                ' installed=' + !!window.__pvFsInstalled + ' url=' + location.href
            }));
          } catch (e) {}`
        : '';
      webViewRef.current?.injectJavaScript(
        `(function () {
          var preinstalled = !!window.__pvFsInstalled;
          if (!preinstalled) { ${getContainFullscreenJS(containFullscreen, __DEV__)} }
          window.__pvSetContainFs && window.__pvSetContainFs(${flag});
          window.__pvReportFs && window.__pvReportFs();
          ${debugJS}
        })(); true;`
      );
    };

    useEffect(() => {
      syncContainFullscreen();
      if (!containFullscreen) onPseudoFullscreenChange(eventSource, false);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [containFullscreen]);

    useEffect(() => {
      webViewRef.current?.injectJavaScript(buildPageTextZoomJS(pageTextZoom));
    }, [pageTextZoom]);

    const injectedJS = useMemo(() => {
      const zoomJS =
        pageTextZoom !== DEFAULT_PAGE_TEXT_ZOOM
          ? `\n${buildPageTextZoomJS(pageTextZoom)}`
          : '';
      // The media bridge is guarded (window.__pvMediaBridge): this second
      // copy only installs it when the before-content injection was skipped.
      const base = `${SCROLL_DETECTION_INJECTED_JS}\n${MEDIA_SESSION_BRIDGE_JS}`;
      if (adBlockerEnabled) {
        return `${base}\n${AD_BLOCK_INJECTED_JS}${zoomJS}`;
      }
      return `${base}${zoomJS}`;
    }, [adBlockerEnabled, pageTextZoom]);

    const handleShouldStartLoad = (
      request: ShouldStartLoadRequest
    ): boolean => {
      const targetUrl = request.url;
      const platform = Platform.OS === 'android' ? 'android' : 'ios';
      const currentUrl = reportedUrlRef.current || tab.url;

      // 0. Split Screen Google Maps handling (symmetric with Screen 1)
      if (
        containFullscreen &&
        (isGoogleMapsUrl(currentUrl) || isGoogleMapsUrl(targetUrl))
      ) {
        const decision = classifyMapsNavigation(targetUrl, platform);
        if (decision.action === 'load_fallback') {
          const now = Date.now();
          const isLoop =
            lastFallbackRef.current.url === decision.url &&
            now - lastFallbackRef.current.at < 2500;
          if (!isLoop) {
            lastFallbackRef.current = { url: decision.url, at: now };
            // Mark tab.url as "already handled" so the render-time sync does
            // not immediately revert `source` back to tab.url (BUG-028).
            reportedUrlRef.current = tab.url;
            setSource({ key: webViewKey, uri: decision.url });
            return false;
          }
        }
        if (decision.action === 'prompt_external') {
          const now = Date.now();
          if (now - lastMapsNoticeAtRef.current > 3000) {
            lastMapsNoticeAtRef.current = now;
            Alert.alert(t.mapsNavAppOnlyTitle, t.mapsNavAppOnlyDesc, [
              { text: t.stayInSplitScreen, style: 'cancel' },
              {
                text: t.openGoogleMapsApp,
                onPress: () => {
                  void Linking.openURL(decision.externalUrl).catch(() => {
                    const retryUrl = decision.fallbackUrl || currentUrl;
                    if (retryUrl && retryUrl !== decision.externalUrl) {
                      void Linking.openURL(retryUrl).catch(() => undefined);
                    }
                  });
                },
              },
            ]);
          }
          return false;
        }
      }

      // 1. Custom URL schemes (tel:, mailto:, line://, Android intent://, etc.)
      if (isExternalScheme(targetUrl)) {
        const parsedIntent = parseAndroidIntentUrl(targetUrl);
        if (parsedIntent?.fallbackUrl) {
          const now = Date.now();
          const isLoop =
            lastFallbackRef.current.url === parsedIntent.fallbackUrl &&
            now - lastFallbackRef.current.at < 2500;
          if (!isLoop) {
            lastFallbackRef.current = { url: parsedIntent.fallbackUrl, at: now };
            reportedUrlRef.current = tab.url; // see BUG-028 above
            setSource({ key: webViewKey, uri: parsedIntent.fallbackUrl });
            return false;
          }
        }
        const openableUrl =
          parsedIntent?.reconstructedUrl ??
          parsedIntent?.fallbackUrl ??
          targetUrl;
        Alert.alert(
          t.openExternalAppTitle,
          `${t.openExternalAppMessage}\n\n${openableUrl}`,
          [
            { text: t.cancel, style: 'cancel' },
            {
              text: t.open,
              onPress: () => {
                void Linking.openURL(openableUrl).catch(() => undefined);
              },
            },
          ]
        );
        return false;
      }

      // 2. Direct file downloads
      if (isDownloadableUrl(targetUrl)) {
        Alert.alert(t.downloadFileTitle, `${t.downloadFileMessage}\n\n${targetUrl}`, [
          { text: t.cancel, style: 'cancel' },
          {
            text: t.openInSafari,
            onPress: () => {
              void Linking.openURL(targetUrl).catch(() => undefined);
            },
          },
        ]);
        return false;
      }

      // 3. Ad & Tracker domain blocker — never on YouTube pages (its ads are
      // part of YouTube's Terms of Service; Google Play policy).
      if (
        adBlockerEnabled &&
        !isYouTubeUrl(reportedUrlRef.current || tab.url) &&
        !isYouTubeUrl(targetUrl) &&
        shouldBlockRequest(targetUrl)
      ) {
        onAdBlocked();
        return false;
      }

      return true;
    };

    const handleMessage = (event: WebViewMessageEvent) => {
      try {
        const parsed: unknown = JSON.parse(event.nativeEvent.data);
        if (isDebugMessage(parsed)) {
          devLog('FS', parsed.msg);
        } else if (isFindInPageMessage(parsed)) {
          onFindInPageResult?.(eventSource, parsed.current, parsed.total);
        } else if (isPseudoFullscreenMessage(parsed)) {
          onPseudoFullscreenChange(eventSource, parsed.active);
        } else if (isScrollMessage(parsed)) {
          onScrollDirection(parsed.direction);
        } else {
          const castRequest = castRequestRef.current;
          const cast = parseCastVideoMessage(parsed, castRequest?.token ?? null);
          if (cast) {
            castRequest?.resolve(cast);
            return;
          }
          const media = parseMediaStateMessage(parsed);
          if (media) {
            onMediaState?.(
              eventSource,
              media,
              reportedUrlRef.current || tab.url
            );
          }
        }
      } catch {
        // Ignore non-JSON messages from third-party scripts
      }
    };

    const handleFileDownload = ({ nativeEvent }: FileDownloadEvent) => {
      const { downloadUrl } = nativeEvent;
      if (!downloadUrl) return;
      Alert.alert(t.downloadFileTitle, `${t.downloadFileMessage}\n\n${downloadUrl}`, [
        { text: t.cancel, style: 'cancel' },
        {
          text: t.openInSafari,
          onPress: () => {
            void Linking.openURL(downloadUrl).catch(() => undefined);
          },
        },
      ]);
    };

    const handleError = (event: WebViewErrorEvent) => {
      // The error view replaces (unmounts) the WebView and its player.
      onMediaState?.(eventSource, null, '');
      setLoadError(event.nativeEvent.description || t.pageLoadErrorDesc);
    };

    const handleHttpError = (event: WebViewHttpErrorEvent) => {
      if (event.nativeEvent.statusCode >= 500) {
        onMediaState?.(eventSource, null, '');
        setLoadError(`HTTP ${event.nativeEvent.statusCode}`);
      }
    };

    const handleProgress = (event: WebViewProgressEvent) => {
      onLoadProgress(eventSource, event.nativeEvent.progress);
    };

    if (loadError) {
      return (
        <View
          style={[styles.errorContainer, { backgroundColor: theme.background }]}
        >
          <View
            style={[
              styles.errorIconCircle,
              { backgroundColor: theme.surfaceSecondary },
            ]}
          >
            <WifiOff size={32} color={theme.textSecondary} />
          </View>
          <Text style={[styles.errorTitle, { color: theme.text }]}>
            {t.pageLoadErrorTitle}
          </Text>
          <Text style={[styles.errorDesc, { color: theme.textSecondary }]}>
            {loadError}
          </Text>
          <Pressable
            onPress={() => {
              // The WebView is unmounted while the error view shows, so
              // remount it on the page the user was actually on.
              setSource({ key: webViewKey, uri: tab.url });
              setLoadError(null);
            }}
            style={[styles.retryButton, { backgroundColor: theme.accent }]}
          >
            <RotateCw size={16} color="#FFFFFF" />
            <Text style={styles.retryButtonText}>{t.retry}</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View style={styles.flex}>
        <WebView<object>
          key={webViewKey}
          ref={webViewRef}
          nativeID={webViewNativeId(tab.id)}
          source={{ uri: source.uri }}
          userAgent={getUserAgent(
            tab.isDesktopMode,
            Platform.OS === 'android' ? 'android' : 'ios'
          )}
          incognito={tab.isPrivate}
          cacheEnabled={!tab.isPrivate}
          thirdPartyCookiesEnabled={!tab.isPrivate}
          sharedCookiesEnabled={!tab.isPrivate}
          pullToRefreshEnabled
          allowsBackForwardNavigationGestures
          allowsInlineMediaPlayback
          allowsFullscreenVideo={!containFullscreen}
          allowsAirPlayForMediaPlayback={backgroundAudioEnabled}
          allowsPictureInPictureMediaPlayback={backgroundAudioEnabled}
          mediaPlaybackRequiresUserAction={!backgroundAudioEnabled}
          mixedContentMode="compatibility"
          javaScriptEnabled
          // No location access: the Maps Split Screen pane that needed it
          // was removed (2026-12-02).
          geolocationEnabled={false}
          domStorageEnabled={!tab.isPrivate}
          setSupportMultipleWindows={false}
          injectedJavaScriptBeforeContentLoaded={beforeContentJS}
          injectedJavaScript={injectedJS}
          onMessage={handleMessage}
          onNavigationStateChange={(nav) => {
            if (loadError) setLoadError(null);
            if (nav.url) reportedUrlRef.current = nav.url;
            onNavigationChange(eventSource, nav);
          }}
          onLoadProgress={handleProgress}
          onLoadStart={() => {
            // A new document replaces the old player.
            onMediaState?.(eventSource, null, '');
          }}
          onLoadEnd={() => {
            // Re-apply the flag; the page itself reports whether it is still
            // in contained fullscreen (no blind reset that pops the bars back
            // over a playing video).
            syncContainFullscreen();
            if (
              containFullscreen &&
              isGoogleMapsUrl(reportedUrlRef.current || tab.url)
            ) {
              webViewRef.current?.injectJavaScript(MAPS_DISMISS_APP_PROMPT_JS);
            }
            // First load of this WebView (app open / tab switch / remount):
            // start at the top so e.g. the YouTube player is ready to play.
            if (scrolledTopForKeyRef.current !== webViewKey) {
              scrolledTopForKeyRef.current = webViewKey;
              webViewRef.current?.injectJavaScript(SCROLL_TO_TOP_ON_OPEN_JS);
            }
          }}
          onShouldStartLoadWithRequest={handleShouldStartLoad}
          onFileDownload={handleFileDownload}
          onError={handleError}
          onHttpError={handleHttpError}
          style={[styles.flex, { backgroundColor: theme.background }]}
        />
      </View>
    );
  }
);

BrowserView.displayName = 'BrowserView';

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  errorIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorDesc: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});

function NOOP_PSEUDO_FULLSCREEN(): void {
  // Split Screen removed: nothing listens for contained fullscreen.
}
