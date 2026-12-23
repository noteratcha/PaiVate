import React, { useEffect, useMemo } from 'react';
import { NavigationBar } from 'expo-navigation-bar';
import { Appearance, StyleSheet, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PrivacyOverlay } from './src/components/PrivacyOverlay';
import { getTranslations } from './src/i18n/translations';
import { MainBrowserScreen } from './src/screens/MainBrowserScreen';
import { useSettingsStore } from './src/store/useSettingsStore';
import { useTabsStore } from './src/store/useTabsStore';
import { resolveTheme } from './src/theme/colors';

const AppContent: React.FC = () => {
  const systemScheme = useColorScheme();
  const language = useSettingsStore((s) => s.language);
  const themeMode = useSettingsStore((s) => s.theme);
  const appLockEnabled = useSettingsStore((s) => s.appLockEnabled);
  const privacyBlurEnabled = useSettingsStore((s) => s.privacyBlurEnabled);
  const settingsHydrated = useSettingsStore((s) => s.hasHydrated);
  const activeMode = useTabsStore((s) => s.activeMode);

  const theme = useMemo(
    () => resolveTheme(themeMode, systemScheme, activeMode === 'private'),
    [themeMode, systemScheme, activeMode]
  );

  const t = useMemo(() => getTranslations(language), [language]);

  // System bars and native dialogs follow the theme picked in the app, not only the phone's.
  const nativeScheme =
    activeMode === 'private' ? 'dark' : themeMode === 'system' ? 'unspecified' : themeMode;
  useEffect(() => {
    if (settingsHydrated) Appearance.setColorScheme(nativeScheme);
  }, [nativeScheme, settingsHydrated]);

  return (
    <View style={styles.root}>
      <NavigationBar style="auto" />
      <MainBrowserScreen />
      <PrivacyOverlay
        appLockEnabled={appLockEnabled}
        privacyBlurEnabled={privacyBlurEnabled}
        settingsHydrated={settingsHydrated}
        theme={theme}
        t={t}
      />
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
