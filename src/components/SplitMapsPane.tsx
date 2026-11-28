import React, { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import WebView from 'react-native-webview';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';
import { ArrowLeftRight, MapPin, RotateCw, X } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';
import { getUserAgent } from '../utils/userAgents';

/** Fixed start page of the primary (main) pane in Split Screen. */
export const SPLIT_PRIMARY_URL = 'https://www.google.com/maps';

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

  // Keep the map inside the pane: ignore attempts to jump to the Google Maps
  // app or other custom schemes (intent:, comgooglemaps://, etc.).
  const handleShouldStartLoad = (request: ShouldStartLoadRequest): boolean =>
    /^(https?:|about:|blob:|data:)/i.test(request.url);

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
