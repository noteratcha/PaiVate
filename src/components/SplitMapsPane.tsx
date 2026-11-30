import React, { useEffect, useRef } from 'react';
import {
  Alert,
  PermissionsAndroid,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';
import { ArrowLeftRight, RotateCw, X } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';
import { devLog } from '../utils/devLog';
import { MAPS_DISMISS_APP_PROMPT_JS } from '../utils/mapsHelper';
import { getUserAgent } from '../utils/userAgents';

/** Fixed start page of the primary (main) pane in Split Screen. */
export const SPLIT_PRIMARY_URL = 'https://www.google.com/maps';

/**
 * https URLs that Google Maps web uses to hand navigation off to the native
 * app ("Start" button) or the App Store. On iOS these can act as Universal
 * Links and leave PaiVate, so they are blocked in the Maps pane.
 */
const MAPS_APP_HANDOFF_PATTERNS: readonly RegExp[] = [
  /[?&]dir_action=navigate(&|$)/i,
  /[?&](nav|navigate)=1(&|$)/i,
  /comgooglemapsurl/i,
  /^https?:\/\/(apps|itunes)\.apple\.com\//i,
  /^https?:\/\/play\.google\.com\/store\//i,
  /^https?:\/\/(www\.)?google\.[a-z.]+\/maps\/(app|download)/i,
];

function isMapsAppHandoffUrl(url: string): boolean {
  return MAPS_APP_HANDOFF_PATTERNS.some((pattern) => pattern.test(url));
}

interface SplitMapsPaneProps {
  isCarLayout: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onSwapSides: () => void;
  onClose: () => void;
}

/**
 * Primary pane of Split Screen: a dedicated, always-mounted Google Maps
 * WebView. It is not a tab, so it never records history and is unaffected
 * by tab switching or Quick Burn — the map keeps its state while the user
 * browses in the secondary pane.
 */
export const SplitMapsPane: React.FC<SplitMapsPaneProps> = ({
  isCarLayout,
  theme,
  t,
  onSwapSides,
  onClose,
}) => {
  const webViewRef = useRef<WebView<object> | null>(null);
  const iconSize = isCarLayout ? 24 : 18;
  const hitSlop = isCarLayout ? 14 : 10;

  const lastNoticeAtRef = useRef(0);
  const resizeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    let active = true;
    const ensureLocationPermission = async () => {
      try {
        const granted = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        if (!granted && active) {
          await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
          );
        }
      } catch {
        // Non-fatal: Maps still works without blue dot if permission fails
      }
    };
    void ensureLocationPermission();
    return () => {
      active = false;
    };
  }, []);

  useEffect(
    () => () => {
      if (resizeTimerRef.current) clearTimeout(resizeTimerRef.current);
      resizeTimerRef.current = null;
    },
    []
  );

  // Google Maps sizes itself from the viewport at load; when the pane is
  // resized (bars moved, divider dragged, rotation) tell it to re-layout,
  // otherwise part of the pane stays blank.
  const handleLayout = () => {
    if (resizeTimerRef.current) clearTimeout(resizeTimerRef.current);
    resizeTimerRef.current = setTimeout(() => {
      webViewRef.current?.injectJavaScript(
        "window.dispatchEvent(new Event('resize')); true;"
      );
    }, 150);
  };

  // Keep the user inside PaiVate (Split Screen stays usable): block every
  // hand-off to the Google Maps app / App Store and explain why instead.
  const handleShouldStartLoad = (request: ShouldStartLoadRequest): boolean => {
    const { url } = request;
    const isWebUrl = /^(https?:|about:|blob:|data:)/i.test(url);
    const isAppHandoff = !isWebUrl || isMapsAppHandoffUrl(url);

    devLog('Maps', `${isAppHandoff ? 'BLOCK' : 'ALLOW'} ${request.navigationType ?? ''} ${url}`);

    if (isAppHandoff) {
      const now = Date.now();
      if (now - lastNoticeAtRef.current > 3000) {
        lastNoticeAtRef.current = now;
        Alert.alert(t.mapsNavAppOnlyTitle, t.mapsNavAppOnlyDesc, [
          { text: t.done },
        ]);
      }
      return false;
    }
    return true;
  };

  const buttonSize = isCarLayout ? 48 : 36;
  const buttonStyle = [
    styles.floatButton,
    { width: buttonSize, height: buttonSize },
  ];

  return (
    <View
      style={[styles.container, { backgroundColor: theme.background }]}
      onLayout={handleLayout}
    >
      <WebView<object>
        ref={webViewRef}
        source={{ uri: SPLIT_PRIMARY_URL }}
        userAgent={getUserAgent(
          false,
          Platform.OS === 'android' ? 'android' : 'ios'
        )}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        geolocationEnabled
        allowsInlineMediaPlayback
        setSupportMultipleWindows={false}
        onShouldStartLoadWithRequest={handleShouldStartLoad}
        injectedJavaScript={MAPS_DISMISS_APP_PROMPT_JS}
        injectedJavaScriptForMainFrameOnly={false}
        onMessage={(event: WebViewMessageEvent) => {
          devLog('Maps', `page message: ${event.nativeEvent.data}`);
        }}
        style={[styles.flex, { backgroundColor: theme.background }]}
      />

      {/* Compact floating controls (no header bar) so the map gets the
          whole pane. Left edge, vertically centred: Google Maps keeps its
          own controls at the top, right and bottom. */}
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
            onPress={() => webViewRef.current?.reload()}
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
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
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 2,
    opacity: 0.92,
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  floatButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
