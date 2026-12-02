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
  Modal,
  PermissionsAndroid,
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
  ShouldStartLoadRequest,
  WebViewErrorEvent,
  WebViewHttpErrorEvent,
} from 'react-native-webview/lib/WebViewTypes';
import {
  ArrowLeftRight,
  ChevronLeft,
  LayoutGrid,
  MapPin,
  RotateCw,
  WifiOff,
  X,
} from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';
import {
  AD_BLOCK_INJECTED_JS,
  shouldBlockRequest,
} from '../utils/adBlockRules';
import { devLog } from '../utils/devLog';
import { getContainFullscreenJS } from '../utils/fullscreenHelper';
import {
  classifyMapsNavigation,
  DEFAULT_SPLIT_PRIMARY_URL,
  isGoogleMapsUrl,
  MAPS_DISMISS_APP_PROMPT_JS,
  parseAndroidIntentUrl,
} from '../utils/mapsHelper';
import {
  AUTO_UNMUTE_INJECTED_JS,
  BACKGROUND_AUDIO_INJECTED_JS,
} from '../utils/mediaHelper';
import { isDownloadableUrl, isExternalScheme } from '../utils/urlHelper';
import { getUserAgent } from '../utils/userAgents';
import {
  canOpenMapsSideBySide,
  openMapsUrlSideBySide,
  SIDE_BY_SIDE_LAUNCH_DELAY_MS,
} from '../services/gacSplitService';

/** Default start page of Pane 1 in Split Screen (user can switch to any web app). */
export const SPLIT_PRIMARY_URL = DEFAULT_SPLIT_PRIMARY_URL;

/** Remember if the user already responded to the location disclosure in this app session. */
let locationDisclosureRespondedInSession = false;

export interface SplitPaneHandle {
  goBack: () => void;
  reload: () => void;
  exitFullscreen: () => void;
  clearCache: () => void;
}

interface SplitMapsPaneProps {
  url: string;
  isPrivate: boolean;
  privateBurnCounter: number;
  adBlockerEnabled: boolean;
  backgroundAudioEnabled: boolean;
  isCarLayout: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onUrlChange?: (url: string) => void;
  onCanGoBackChange?: (canGoBack: boolean) => void;
  onPseudoFullscreenChange?: (active: boolean) => void;
  onAdBlocked: () => void;
  onOpenAppPicker: () => void;
  onSwapSides: () => void;
  onClose: () => void;
}

interface PseudoFullscreenPayload {
  type: 'PSEUDO_FULLSCREEN';
  active: boolean;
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

/**
 * Primary pane (Screen 1) of Split Screen: a dedicated, always-mounted WebView
 * that defaults to Google Maps but can switch to any web app (YouTube, Netflix,
 * iQIYI, Viu, custom URLs, etc.). Supports Ad Blocker, Auto-Unmute, Background
 * Audio, contained video fullscreen, Private Mode isolation, and smart Android
 * Google Maps `intent://` fallback + optional native app handoff.
 */
export const SplitMapsPane = forwardRef<SplitPaneHandle, SplitMapsPaneProps>(
  (
    {
      url,
      isPrivate,
      privateBurnCounter,
      adBlockerEnabled,
      backgroundAudioEnabled,
      isCarLayout,
      theme,
      t,
      onUrlChange,
      onCanGoBackChange,
      onPseudoFullscreenChange,
      onAdBlocked,
      onOpenAppPicker,
      onSwapSides,
      onClose,
    },
    ref
  ) => {
    const webViewRef = useRef<WebView<object> | null>(null);
    const iconSize = isCarLayout ? 24 : 18;
    const hitSlop = isCarLayout ? 14 : 10;

    const webViewKey = `split1_${
      isPrivate ? `priv_${privateBurnCounter}` : 'norm'
    }`;

    const reportedUrlRef = useRef<string | null>(null);
    const currentUrlRef = useRef<string>(url);
    // Last `url` PROP applied to the WebView. Only a new prop value (user
    // picked another app/site for Screen 1) may replace `source`; internal
    // navigations (intent fallback, error retry) must not be reverted to the
    // prop on the next render (BUG-028).
    const appliedUrlRef = useRef<string>(url);
    const lastNoticeAtRef = useRef(0);
    const lastFallbackRef = useRef<{ url: string; at: number }>({
      url: '',
      at: 0,
    });
    const resizeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const [source, setSource] = useState<{ key: string; uri: string }>({
      key: webViewKey,
      uri: url,
    });
    const [liveUrl, setLiveUrl] = useState<string>(url);
    const [canGoBack, setCanGoBack] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [paneFullscreen, setPaneFullscreen] = useState(false);
    const [locationDisclosureVisible, setLocationDisclosureVisible] =
      useState(false);

    // Sync WebView source only on explicit user URL switch or Private/Burn remount (BUG-004).
    if (source.key !== webViewKey) {
      reportedUrlRef.current = null;
      currentUrlRef.current = url;
      appliedUrlRef.current = url;
      setSource({ key: webViewKey, uri: url });
      if (liveUrl !== url) setLiveUrl(url);
      if (loadError !== null) setLoadError(null);
      if (paneFullscreen) setPaneFullscreen(false);
      if (canGoBack) setCanGoBack(false);
    } else if (url !== appliedUrlRef.current) {
      appliedUrlRef.current = url;
      currentUrlRef.current = url;
      setSource({ key: webViewKey, uri: url });
      if (liveUrl !== url) setLiveUrl(url);
      if (loadError !== null) setLoadError(null);
      if (paneFullscreen) setPaneFullscreen(false);
    }

    useImperativeHandle(ref, () => ({
      goBack: () => webViewRef.current?.goBack(),
      reload: () => {
        if (loadError) {
          setSource({ key: webViewKey, uri: currentUrlRef.current || url });
          setLoadError(null);
          return;
        }
        webViewRef.current?.reload();
      },
      exitFullscreen: () => {
        webViewRef.current?.injectJavaScript(
          'window.__pvExitFs && window.__pvExitFs(); true;'
        );
      },
      clearCache: () => webViewRef.current?.clearCache?.(true),
    }));

    const isMapsContext = isGoogleMapsUrl(liveUrl);

    useEffect(() => {
      // Never request device location in Private Mode or outside web maps
      if (Platform.OS !== 'android' || !isMapsContext || isPrivate) return;
      if (locationDisclosureRespondedInSession) return;
      let active = true;
      const checkLocationPermission = async () => {
        try {
          const fineGranted = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
          );
          const coarseGranted = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION
          );
          // Show Prominent In-App Disclosure BEFORE invoking Android runtime permission prompt
          if (!fineGranted && !coarseGranted && active) {
            setLocationDisclosureVisible(true);
          }
        } catch {
          // Non-fatal: Maps still works without blue dot on devices lacking GPS
        }
      };
      void checkLocationPermission();
      return () => {
        active = false;
      };
    }, [isMapsContext, isPrivate]);

    const handleDeclineLocationDisclosure = () => {
      locationDisclosureRespondedInSession = true;
      setLocationDisclosureVisible(false);
    };

    const handleAgreeLocationDisclosure = async () => {
      locationDisclosureRespondedInSession = true;
      setLocationDisclosureVisible(false);
      if (Platform.OS !== 'android' || isPrivate) return;
      try {
        await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        ]);
      } catch {
        // Non-fatal: Maps still works without blue dot on devices lacking GPS
      }
    };

    useEffect(
      () => () => {
        if (resizeTimerRef.current) clearTimeout(resizeTimerRef.current);
        resizeTimerRef.current = null;
      },
      []
    );

    useEffect(() => {
      onCanGoBackChange?.(canGoBack);
    }, [canGoBack, onCanGoBackChange]);

    useEffect(() => {
      onPseudoFullscreenChange?.(paneFullscreen);
    }, [paneFullscreen, onPseudoFullscreenChange]);

    // Tell sites like Google Maps / video players to re-layout when pane size changes.
    const handleLayout = () => {
      if (resizeTimerRef.current) clearTimeout(resizeTimerRef.current);
      resizeTimerRef.current = setTimeout(() => {
        webViewRef.current?.injectJavaScript(
          "window.dispatchEvent(new Event('resize')); true;"
        );
      }, 150);
    };

    const beforeContentJS = useMemo(() => {
      const fullscreenJS = getContainFullscreenJS(true, __DEV__);
      const base = `${fullscreenJS}\n${AUTO_UNMUTE_INJECTED_JS}`;
      return backgroundAudioEnabled
        ? `${base}\n${BACKGROUND_AUDIO_INJECTED_JS}`
        : base;
    }, [backgroundAudioEnabled, webViewKey]);

    const openExternalMapsUrl = (
      externalUrl: string,
      fallbackUrl: string | null
    ) => {
      // Android: native Google Maps opens next to PaiVate with the same
      // route (voice guidance); PaiVate's own split closes so the other
      // pane (e.g. YouTube) fills PaiVate's half of the screen.
      // Order matters (BUG-036): close PaiVate's split first and let the
      // Alert finish dismissing, then launch — same order as the working
      // "Google Maps app 2 screens" picker button.
      if (canOpenMapsSideBySide()) {
        onClose();
        setTimeout(() => {
          if (!openMapsUrlSideBySide(externalUrl)) {
            void Linking.openURL(externalUrl).catch(() => undefined);
          }
        }, SIDE_BY_SIDE_LAUNCH_DELAY_MS);
        return;
      }
      void Linking.openURL(externalUrl).catch(() => {
        const retryUrl = fallbackUrl || currentUrlRef.current || url;
        if (retryUrl && retryUrl !== externalUrl) {
          void Linking.openURL(retryUrl).catch(() => undefined);
        }
      });
    };

    const showMapsExternalPrompt = (
      externalUrl: string,
      fallbackUrl: string | null
    ) => {
      const now = Date.now();
      if (now - lastNoticeAtRef.current <= 3000) return;
      lastNoticeAtRef.current = now;
      Alert.alert(t.mapsNavAppOnlyTitle, t.mapsNavAppOnlyDesc, [
        { text: t.stayInSplitScreen, style: 'cancel' },
        {
          text: t.openGoogleMapsApp,
          onPress: () => openExternalMapsUrl(externalUrl, fallbackUrl),
        },
      ]);
    };

    const handleShouldStartLoad = (request: ShouldStartLoadRequest): boolean => {
      const targetUrl = request.url;
      const platform = Platform.OS === 'android' ? 'android' : 'ios';
      const mapsFlow =
        isGoogleMapsUrl(currentUrlRef.current) || isGoogleMapsUrl(targetUrl);

      if (mapsFlow) {
        const decision = classifyMapsNavigation(targetUrl, platform);
        devLog(
          'Maps',
          `${decision.action.toUpperCase()} ${request.navigationType ?? ''} ${targetUrl}`
        );

        if (decision.action === 'load_fallback') {
          const now = Date.now();
          const isLoop =
            lastFallbackRef.current.url === decision.url &&
            now - lastFallbackRef.current.at < 2500;
          if (isLoop) {
            showMapsExternalPrompt(decision.url, decision.url);
            return false;
          }
          lastFallbackRef.current = { url: decision.url, at: now };
          setSource({ key: webViewKey, uri: decision.url });
          return false;
        }

        if (decision.action === 'prompt_external') {
          showMapsExternalPrompt(decision.externalUrl, decision.fallbackUrl);
          return false;
        }
      }

      // Standard non-Maps external scheme handling (including Android intent://)
      if (isExternalScheme(targetUrl)) {
        const parsedIntent = parseAndroidIntentUrl(targetUrl);
        if (parsedIntent?.fallbackUrl) {
          const now = Date.now();
          const isLoop =
            lastFallbackRef.current.url === parsedIntent.fallbackUrl &&
            now - lastFallbackRef.current.at < 2500;
          if (!isLoop) {
            lastFallbackRef.current = { url: parsedIntent.fallbackUrl, at: now };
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

      // Direct file downloads
      if (isDownloadableUrl(targetUrl)) {
        Alert.alert(
          t.downloadFileTitle,
          `${t.downloadFileMessage}\n\n${targetUrl}`,
          [
            { text: t.cancel, style: 'cancel' },
            {
              text: t.openInSafari,
              onPress: () => {
                void Linking.openURL(targetUrl).catch(() => undefined);
              },
            },
          ]
        );
        return false;
      }

      // Ad & tracker blocker (non-Maps or ad domains everywhere)
      if (adBlockerEnabled && shouldBlockRequest(targetUrl)) {
        onAdBlocked();
        return false;
      }

      return true;
    };

    const handleNavigationStateChange = (nav: WebViewNavigation) => {
      if (loadError) setLoadError(null);
      setCanGoBack(nav.canGoBack);
      if (nav.url) {
        reportedUrlRef.current = nav.url;
        currentUrlRef.current = nav.url;
        setLiveUrl(nav.url);
        onUrlChange?.(nav.url);
      }
    };

    const handleLoadEnd = () => {
      const liveUrl = currentUrlRef.current || url;
      const syncFullscreenJS = `(function () {
        if (!window.__pvFsInstalled) { ${getContainFullscreenJS(true, __DEV__)} }
        window.__pvSetContainFs && window.__pvSetContainFs(true);
        window.__pvReportFs && window.__pvReportFs();
      })(); true;`;
      webViewRef.current?.injectJavaScript(syncFullscreenJS);

      if (isGoogleMapsUrl(liveUrl)) {
        webViewRef.current?.injectJavaScript(MAPS_DISMISS_APP_PROMPT_JS);
      } else if (adBlockerEnabled) {
        webViewRef.current?.injectJavaScript(AD_BLOCK_INJECTED_JS);
      }
    };

    const handleMessage = (event: WebViewMessageEvent) => {
      try {
        const parsed: unknown = JSON.parse(event.nativeEvent.data);
        if (isPseudoFullscreenMessage(parsed)) {
          setPaneFullscreen(parsed.active);
          return;
        }
      } catch {
        // Ignore non-JSON messages
      }
      devLog('Maps', `page message: ${event.nativeEvent.data}`);
    };

    const handleError = (event: WebViewErrorEvent) => {
      setLoadError(event.nativeEvent.description || t.pageLoadErrorDesc);
    };

    const handleHttpError = (event: WebViewHttpErrorEvent) => {
      if (event.nativeEvent.statusCode >= 500) {
        setLoadError(`HTTP ${event.nativeEvent.statusCode}`);
      }
    };

    const buttonSize = isCarLayout ? 50 : 38;
    const buttonStyle = [
      styles.floatButton,
      { width: buttonSize, height: buttonSize },
    ];

    return (
      <View
        style={[styles.container, { backgroundColor: theme.background }]}
        onLayout={handleLayout}
      >
        {loadError ? (
          <View
            style={[
              styles.errorContainer,
              { backgroundColor: theme.background },
            ]}
          >
            <View
              style={[
                styles.errorIconCircle,
                { backgroundColor: theme.surfaceSecondary },
              ]}
            >
              <WifiOff size={28} color={theme.textSecondary} />
            </View>
            <Text style={[styles.errorTitle, { color: theme.text }]}>
              {t.pageLoadErrorTitle}
            </Text>
            <Text style={[styles.errorDesc, { color: theme.textSecondary }]}>
              {loadError}
            </Text>
            <Pressable
              onPress={() => {
                setSource({ key: webViewKey, uri: currentUrlRef.current || url });
                setLoadError(null);
              }}
              style={[styles.retryButton, { backgroundColor: theme.accent }]}
            >
              <RotateCw size={15} color="#FFFFFF" />
              <Text style={styles.retryButtonText}>{t.retry}</Text>
            </Pressable>
          </View>
        ) : (
          <WebView<object>
            key={webViewKey}
            ref={webViewRef}
            source={{ uri: source.uri }}
            userAgent={getUserAgent(
              false,
              Platform.OS === 'android' ? 'android' : 'ios'
            )}
            incognito={isPrivate}
            cacheEnabled={!isPrivate}
            thirdPartyCookiesEnabled={!isPrivate}
            sharedCookiesEnabled={!isPrivate}
            domStorageEnabled={!isPrivate}
            javaScriptEnabled
            geolocationEnabled={!isPrivate && isMapsContext}
            pullToRefreshEnabled
            allowsBackForwardNavigationGestures
            allowsInlineMediaPlayback
            allowsFullscreenVideo={false}
            allowsAirPlayForMediaPlayback={backgroundAudioEnabled}
            allowsPictureInPictureMediaPlayback={backgroundAudioEnabled}
            mediaPlaybackRequiresUserAction={!backgroundAudioEnabled}
            mixedContentMode="compatibility"
            setSupportMultipleWindows={false}
            injectedJavaScriptBeforeContentLoaded={beforeContentJS}
            onShouldStartLoadWithRequest={handleShouldStartLoad}
            onNavigationStateChange={handleNavigationStateChange}
            onLoadEnd={handleLoadEnd}
            onMessage={handleMessage}
            onError={handleError}
            onHttpError={handleHttpError}
            style={[styles.flex, { backgroundColor: theme.background }]}
          />
        )}

        {/* Compact floating controls on left edge; hidden during contained video fullscreen */}
        {paneFullscreen ? null : (
          <View
            pointerEvents="box-none"
            style={[styles.floatLayer, isCarLayout && styles.floatLayerCar]}
          >
            <View
              style={[
                styles.floatPill,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Pressable
                onPress={onOpenAppPicker}
                hitSlop={hitSlop}
                accessibilityLabel={t.chooseSplitApp}
                style={[
                  buttonStyle,
                  styles.pickerButton,
                  { backgroundColor: theme.accentSoft },
                ]}
              >
                <LayoutGrid size={iconSize} color={theme.accent} />
              </Pressable>

              {canGoBack ? (
                <Pressable
                  onPress={() => webViewRef.current?.goBack()}
                  hitSlop={hitSlop}
                  accessibilityLabel={t.goBack}
                  style={buttonStyle}
                >
                  <ChevronLeft size={iconSize} color={theme.text} />
                </Pressable>
              ) : null}

              <Pressable
                onPress={() => {
                  if (loadError) {
                    setSource({
                      key: webViewKey,
                      uri: currentUrlRef.current || url,
                    });
                    setLoadError(null);
                  } else {
                    webViewRef.current?.reload();
                  }
                }}
                hitSlop={hitSlop}
                accessibilityLabel={t.reload}
                style={buttonStyle}
              >
                <RotateCw size={iconSize} color={theme.text} />
              </Pressable>

              <Pressable
                onPress={onSwapSides}
                hitSlop={hitSlop}
                accessibilityLabel={t.swapSplitSides}
                style={buttonStyle}
              >
                <ArrowLeftRight size={iconSize} color={theme.text} />
              </Pressable>

              <Pressable
                onPress={onClose}
                hitSlop={hitSlop}
                accessibilityLabel={t.exitSplitView}
                style={buttonStyle}
              >
                <X size={iconSize} color={theme.text} />
              </Pressable>
            </View>
          </View>
        )}

        {/* Google Play Prominent In-App Disclosure before Android location permission */}
        <Modal
          visible={locationDisclosureVisible}
          transparent
          animationType="fade"
          onRequestClose={handleDeclineLocationDisclosure}
        >
          <View style={styles.disclosureBackdrop}>
            <View
              style={[
                styles.disclosureCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View
                style={[
                  styles.disclosureIconWrap,
                  { backgroundColor: theme.accentSoft },
                ]}
              >
                <MapPin size={24} color={theme.accent} />
              </View>
              <Text style={[styles.disclosureTitle, { color: theme.text }]}>
                {t.locationDisclosureTitle}
              </Text>
              <Text
                style={[
                  styles.disclosureBody,
                  { color: theme.textSecondary },
                ]}
              >
                {t.locationDisclosureBody}
              </Text>
              <View style={styles.disclosureActions}>
                <Pressable
                  onPress={handleDeclineLocationDisclosure}
                  style={[
                    styles.disclosureBtnSecondary,
                    {
                      backgroundColor: theme.surfaceSecondary,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.disclosureBtnSecondaryText,
                      { color: theme.text },
                    ]}
                  >
                    {t.locationDisclosureDecline}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => void handleAgreeLocationDisclosure()}
                  style={[
                    styles.disclosureBtnPrimary,
                    { backgroundColor: theme.accent },
                  ]}
                >
                  <Text style={styles.disclosureBtnPrimaryText}>
                    {t.locationDisclosureAgree}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }
);

SplitMapsPane.displayName = 'SplitMapsPane';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  disclosureBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.58)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  disclosureCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  disclosureIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disclosureTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  disclosureBody: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  disclosureActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
  disclosureBtnSecondary: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  disclosureBtnSecondaryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  disclosureBtnPrimary: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  disclosureBtnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  floatLayer: {
    position: 'absolute',
    left: 8,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  floatLayerCar: {
    left: 12,
  },
  floatPill: {
    borderRadius: 19,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 4,
    gap: 4,
    opacity: 0.96,
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  floatButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
  },
  pickerButton: {
    borderRadius: 15,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  errorIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  errorDesc: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 18,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 11,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
