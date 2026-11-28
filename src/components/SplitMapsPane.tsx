import React, { useRef } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import WebView from 'react-native-webview';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';
import { ArrowLeftRight, MapPin, RotateCw, X } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';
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
  const iconSize = isCarLayout ? 22 : 18;
  const hitSlop = isCarLayout ? 14 : 10;

  const lastNoticeAtRef = useRef(0);

  // Keep the user inside PaiVate (Split Screen stays usable): block every
  // hand-off to the Google Maps app / App Store and explain why instead.
  const handleShouldStartLoad = (request: ShouldStartLoadRequest): boolean => {
    const { url } = request;
    const isWebUrl = /^(https?:|about:|blob:|data:)/i.test(url);
    const isAppHandoff = !isWebUrl || isMapsAppHandoffUrl(url);

    if (__DEV__) {
      // Diagnostics for new hand-off URL patterns (shown in the Metro log).
      console.log(
        `[PaiVate][Maps] ${isAppHandoff ? 'BLOCK' : 'ALLOW'} ${request.navigationType ?? ''} ${url}`
      );
    }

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

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.header,
          isCarLayout && styles.headerCar,
          { backgroundColor: theme.surface, borderBottomColor: theme.border },
        ]}
      >
        <MapPin size={iconSize} color={theme.accent} />
        <Text
          numberOfLines={1}
          style={[styles.title, isCarLayout && styles.titleCar, { color: theme.text }]}
        >
          {t.mapsPaneTitle}
        </Text>
        <Pressable
          onPress={() => webViewRef.current?.reload()}
          hitSlop={hitSlop}
          accessibilityLabel={t.reload}
          style={styles.iconButton}
        >
          <RotateCw size={iconSize} color={theme.textSecondary} />
        </Pressable>
        <Pressable
          onPress={onSwapSides}
          hitSlop={hitSlop}
          accessibilityLabel={t.swapSplitSides}
          style={styles.iconButton}
        >
          <ArrowLeftRight size={iconSize} color={theme.textSecondary} />
        </Pressable>
        <Pressable
          onPress={onClose}
          hitSlop={hitSlop}
          accessibilityLabel={t.exitSplitView}
          style={styles.iconButton}
        >
          <X size={iconSize} color={theme.textSecondary} />
        </Pressable>
      </View>

      <WebView<object>
        ref={webViewRef}
        source={{ uri: SPLIT_PRIMARY_URL }}
        userAgent={getUserAgent(false)}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        geolocationEnabled
        allowsInlineMediaPlayback
        setSupportMultipleWindows={false}
        onShouldStartLoadWithRequest={handleShouldStartLoad}
        style={[styles.flex, { backgroundColor: theme.background }]}
      />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    height: 40,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerCar: {
    height: 52,
    paddingHorizontal: 16,
    gap: 14,
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  titleCar: {
    fontSize: 17,
  },
  iconButton: {
    padding: 4,
  },
});
