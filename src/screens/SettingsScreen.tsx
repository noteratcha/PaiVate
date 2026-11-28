import React from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import * as LocalAuthentication from 'expo-local-authentication';
import {
  Car,
  EyeOff,
  Globe,
  Headphones,
  Lock,
  Palette,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { useSettingsStore } from '../store/useSettingsStore';
import { AppLanguage, SearchEngine, ThemeMode, ThemePalette } from '../types';

interface SettingsScreenProps {
  visible: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onClose: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  visible,
  theme,
  t,
  onClose,
}) => {
  const language = useSettingsStore((s) => s.language);
  const themeMode = useSettingsStore((s) => s.theme);
  const searchEngine = useSettingsStore((s) => s.searchEngine);
  const adBlockerEnabled = useSettingsStore((s) => s.adBlockerEnabled);
  const appLockEnabled = useSettingsStore((s) => s.appLockEnabled);
  const privacyBlurEnabled = useSettingsStore((s) => s.privacyBlurEnabled);
  const backgroundAudioEnabled = useSettingsStore(
    (s) => s.backgroundAudioEnabled
  );
  const carModeEnabled = useSettingsStore((s) => s.carModeEnabled);
  const blockedAdsCount = useSettingsStore((s) => s.blockedAdsCount);

  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const setSearchEngine = useSettingsStore((s) => s.setSearchEngine);
  const setAdBlockerEnabled = useSettingsStore((s) => s.setAdBlockerEnabled);
  const setAppLockEnabled = useSettingsStore((s) => s.setAppLockEnabled);
  const setPrivacyBlurEnabled = useSettingsStore(
    (s) => s.setPrivacyBlurEnabled
  );
  const setBackgroundAudioEnabled = useSettingsStore(
    (s) => s.setBackgroundAudioEnabled
  );
  const setCarModeEnabled = useSettingsStore((s) => s.setCarModeEnabled);

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  const handleToggleAppLock = async (nextValue: boolean) => {
    if (!nextValue) {
      setAppLockEnabled(false);
      return;
    }

    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    if (!hasHardware || !isEnrolled) {
      Alert.alert(t.appLock, t.appLockUnavailable);
      return;
    }

    const authResult = await LocalAuthentication.authenticateAsync({
      promptMessage: t.authPrompt,
      cancelLabel: t.cancel,
    });
    if (authResult.success) {
      setAppLockEnabled(true);
    }
  };

  const renderPillOption = <T extends string>(
    value: T,
    current: T,
    label: string,
    onSelect: (val: T) => void
  ) => {
    const active = value === current;
    return (
      <Pressable
        key={value}
        onPress={() => onSelect(value)}
        style={[
          styles.pill,
          {
            backgroundColor: active ? theme.accent : theme.surfaceSecondary,
          },
        ]}
      >
        <Text
          style={[
            styles.pillText,
            { color: active ? '#FFFFFF' : theme.text },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.background }]}
      >
        <View
          style={[
            styles.header,
            { backgroundColor: theme.surface, borderBottomColor: theme.border },
          ]}
        >
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            {t.settings}
          </Text>
          <Pressable
            onPress={onClose}
            style={styles.closeBtn}
            accessibilityLabel={t.close}
          >
            <X size={22} color={theme.textSecondary} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* General Section */}
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            {t.generalSection}
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.settingBlock}>
              <View style={styles.labelRow}>
                <Search size={18} color={theme.accent} />
                <Text style={[styles.rowTitle, { color: theme.text }]}>
                  {t.searchEngine}
                </Text>
              </View>
              <View style={styles.pillRow}>
                {renderPillOption<SearchEngine>(
                  'google',
                  searchEngine,
                  'Google',
                  setSearchEngine
                )}
                {renderPillOption<SearchEngine>(
                  'duckduckgo',
                  searchEngine,
                  'DuckDuckGo',
                  setSearchEngine
                )}
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <View style={styles.settingBlock}>
              <View style={styles.labelRow}>
                <Globe size={18} color={theme.accent} />
                <Text style={[styles.rowTitle, { color: theme.text }]}>
                  {t.language}
                </Text>
              </View>
              <View style={styles.pillRow}>
                {renderPillOption<AppLanguage>(
                  'th',
                  language,
                  'ไทย',
                  setLanguage
                )}
                {renderPillOption<AppLanguage>(
                  'en',
                  language,
                  'English',
                  setLanguage
                )}
              </View>
            </View>
          </View>

          {/* Appearance Section */}
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            {t.appearanceSection}
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.settingBlock}>
              <View style={styles.labelRow}>
                <Palette size={18} color={theme.accent} />
                <Text style={[styles.rowTitle, { color: theme.text }]}>
                  {t.theme}
                </Text>
              </View>
              <View style={styles.pillRow}>
                {renderPillOption<ThemeMode>(
                  'system',
                  themeMode,
                  t.themeSystem,
                  setTheme
                )}
                {renderPillOption<ThemeMode>(
                  'light',
                  themeMode,
                  t.themeLight,
                  setTheme
                )}
                {renderPillOption<ThemeMode>(
                  'dark',
                  themeMode,
                  t.themeDark,
                  setTheme
                )}
              </View>
            </View>
          </View>

          {/* Privacy & Security Section */}
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            {t.privacySection}
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.switchRow}>
              <View style={styles.switchLeft}>
                <ShieldCheck size={20} color={theme.accent} />
                <View style={styles.switchTextWrap}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>
                    {t.adBlocker}
                  </Text>
                  <Text
                    style={[styles.rowDesc, { color: theme.textSecondary }]}
                  >
                    {t.adBlockerDesc} ({t.blockedCount}: {blockedAdsCount})
                  </Text>
                </View>
              </View>
              <Switch
                value={adBlockerEnabled}
                onValueChange={setAdBlockerEnabled}
                trackColor={{ false: theme.border, true: theme.accent }}
              />
            </View>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <View style={styles.switchRow}>
              <View style={styles.switchLeft}>
                <Lock size={20} color={theme.accent} />
                <View style={styles.switchTextWrap}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>
                    {t.appLock}
                  </Text>
                  <Text
                    style={[styles.rowDesc, { color: theme.textSecondary }]}
                  >
                    {t.appLockDesc}
                  </Text>
                </View>
              </View>
              <Switch
                value={appLockEnabled}
                onValueChange={(val) => void handleToggleAppLock(val)}
                trackColor={{ false: theme.border, true: theme.accent }}
              />
            </View>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <View style={styles.switchRow}>
              <View style={styles.switchLeft}>
                <EyeOff size={20} color={theme.accent} />
                <View style={styles.switchTextWrap}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>
                    {t.privacyBlur}
                  </Text>
                  <Text
                    style={[styles.rowDesc, { color: theme.textSecondary }]}
                  >
                    {t.privacyBlurDesc}
                  </Text>
                </View>
              </View>
              <Switch
                value={privacyBlurEnabled}
                onValueChange={setPrivacyBlurEnabled}
                trackColor={{ false: theme.border, true: theme.accent }}
              />
            </View>
          </View>

          {/* Media & CarPlay Section */}
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            {t.mediaSection}
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.switchRow}>
              <View style={styles.switchLeft}>
                <Headphones size={20} color={theme.accent} />
                <View style={styles.switchTextWrap}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>
                    {t.backgroundAudio}
                  </Text>
                  <Text
                    style={[styles.rowDesc, { color: theme.textSecondary }]}
                  >
                    {t.backgroundAudioDesc}
                  </Text>
                </View>
              </View>
              <Switch
                value={backgroundAudioEnabled}
                onValueChange={setBackgroundAudioEnabled}
                trackColor={{ false: theme.border, true: theme.accent }}
              />
            </View>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <View style={styles.switchRow}>
              <View style={styles.switchLeft}>
                <Car size={20} color={theme.accent} />
                <View style={styles.switchTextWrap}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>
                    {t.carMode}
                  </Text>
                  <Text
                    style={[styles.rowDesc, { color: theme.textSecondary }]}
                  >
                    {t.carModeDesc}
                  </Text>
                </View>
              </View>
              <Switch
                value={carModeEnabled}
                onValueChange={setCarModeEnabled}
                trackColor={{ false: theme.border, true: theme.accent }}
              />
            </View>
          </View>

          {/* Explicit App Version Footer */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: theme.textSecondary }]}>
              {t.appName} · {t.versionLabel} v{appVersion}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 8,
  },
  settingBlock: {
    padding: 14,
    gap: 10,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    gap: 12,
  },
  switchLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  switchTextWrap: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  rowDesc: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 14,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 28,
  },
  footerText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
