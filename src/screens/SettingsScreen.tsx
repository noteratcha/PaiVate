import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import * as LocalAuthentication from 'expo-local-authentication';
import {
  Car,
  Crown,
  EyeOff,
  Globe,
  Headphones,
  Lock,
  Palette,
  Search,
  ShieldCheck,
  Sun,
} from 'lucide-react-native';
import {
  Button,
  ChoiceRow,
  Field,
  Row,
  ScreenHeader,
  SectionTitle,
  SwitchRow,
} from '../components/ui';
import { TranslationStrings } from '../i18n/translations';
import {
  openLegalDocument,
  openManageSubscriptions,
  restoreVipPurchases,
  unlockWithOwnerKey,
} from '../services/billingService';
import { useSettingsStore } from '../store/useSettingsStore';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { useUsageQuotaStore } from '../store/useUsageQuotaStore';
import { AppLanguage, SearchEngine, ThemeMode, ThemePalette } from '../types';
import {
  DAILY_FREE_LIMIT_SECONDS,
  formatRemainingQuotaWithPrefix,
  getRemainingSeconds,
} from '../utils/dailyQuota';
import { OWNER_KEY_ENABLED } from '../utils/ownerKey';
import { isPaywallActive } from '../utils/premium';

const LANGUAGES: ReadonlyArray<{ value: AppLanguage; label: string }> = [
  { value: 'th', label: 'ไทย' },
  { value: 'en', label: 'English' },
  { value: 'zh', label: '中文' },
];

const SEARCH_ENGINES: ReadonlyArray<{ value: SearchEngine; label: string }> = [
  { value: 'google', label: 'Google' },
  { value: 'duckduckgo', label: 'DuckDuckGo' },
];

interface SettingsScreenProps {
  visible: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onClose: () => void;
  onOpenPaywall: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  visible,
  theme,
  t,
  onClose,
  onOpenPaywall,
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
  const keepScreenAwakeEnabled = useSettingsStore(
    (s) => s.keepScreenAwakeEnabled ?? true
  );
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
  const setKeepScreenAwakeEnabled = useSettingsStore(
    (s) => s.setKeepScreenAwakeEnabled
  );

  const vipPlan = useSubscriptionStore((s) => s.plan);
  const isPremium = useSubscriptionStore((s) => s.isPremium);
  const vipExpiresAt = useSubscriptionStore((s) => s.expiresAt);
  const isOwner = useSubscriptionStore((s) => s.source === 'owner' && s.isPremium);
  const resetToFree = useSubscriptionStore((s) => s.resetToFree);
  const [ownerKeyInput, setOwnerKeyInput] = useState('');
  const [isCheckingKey, setIsCheckingKey] = useState(false);

  const quotaState = useUsageQuotaStore();
  const remainingSeconds = getRemainingSeconds(quotaState, isPremium);
  const paywallActive = isPaywallActive();
  const quotaRatio = isPremium
    ? 1
    : Math.max(0, Math.min(1, remainingSeconds / DAILY_FREE_LIMIT_SECONDS));

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  const formattedExpiry =
    vipExpiresAt !== null
      ? new Date(vipExpiresAt).toLocaleDateString(
          language === 'th' ? 'th-TH' : language === 'zh' ? 'zh-CN' : 'en-US',
          { year: 'numeric', month: 'short', day: 'numeric' }
        )
      : null;

  const handleRestore = async () => {
    const result = await restoreVipPurchases();
    Alert.alert(
      t.vipRestorePurchases,
      result.success
        ? t.vipRestoreSuccess
        : result.errorCode === 'unknown'
          ? t.vipPurchaseFailed
          : t.vipRestoreEmpty
    );
  };

  const handleOwnerUnlock = async () => {
    if (isCheckingKey || !ownerKeyInput.trim()) return;
    setIsCheckingKey(true);
    const result = await unlockWithOwnerKey(ownerKeyInput);
    setIsCheckingKey(false);
    if (result === 'ok') {
      setOwnerKeyInput('');
      return;
    }
    Alert.alert(
      t.ownerKeyLabel,
      result === 'wrong' ? t.ownerKeyWrong : t.ownerKeyUnavailable
    );
  };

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

  const themeOptions: ReadonlyArray<{ value: ThemeMode; label: string }> = [
    { value: 'system', label: t.themeSystem },
    { value: 'light', label: t.themeLight },
    { value: 'dark', label: t.themeDark },
  ];

  const vipTitle = isOwner
    ? t.ownerStatus
    : !isPremium
      ? t.vipStatusFree
      : vipPlan === 'lifetime'
        ? t.vipStatusLifetime
        : t.vipStatusActive;

  const vipDescription = !isPremium
    ? `${t.dailyQuotaLabel}: ${formatRemainingQuotaWithPrefix(t.dailyQuotaRemaining, remainingSeconds, language)}`
    : formattedExpiry
      ? `${t.vipRenewsUntil} ${formattedExpiry}`
      : t.vipBenefitUnlimited;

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
        <ScreenHeader
          title={t.settings}
          closeLabel={t.close}
          theme={theme}
          onClose={onClose}
        />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          <Row
            icon={Crown}
            title={vipTitle}
            description={vipDescription}
            active={isPremium}
            theme={theme}
          />
          <View style={styles.vipBody}>
            {!isPremium && paywallActive ? (
              <View
                style={[
                  styles.quotaTrack,
                  { backgroundColor: theme.surfaceSecondary },
                ]}
              >
                <View
                  style={[
                    styles.quotaFill,
                    {
                      backgroundColor:
                        remainingSeconds <= 300 ? theme.danger : theme.accent,
                      width: `${Math.round(quotaRatio * 100)}%`,
                    },
                  ]}
                />
              </View>
            ) : null}

            {isOwner ? (
              <Button
                label={t.ownerKeyRemove}
                theme={theme}
                onPress={resetToFree}
              />
            ) : (
              <>
                {isPremium ? (
                  <Button
                    label={t.vipManageSubscription}
                    theme={theme}
                    onPress={() => void openManageSubscriptions()}
                  />
                ) : (
                  <Button
                    label={t.vipUpgradeButton}
                    theme={theme}
                    kind="primary"
                    onPress={() => {
                      onClose();
                      onOpenPaywall();
                    }}
                  />
                )}
                <Button
                  label={t.vipRestorePurchases}
                  theme={theme}
                  onPress={() => void handleRestore()}
                />
              </>
            )}

            {OWNER_KEY_ENABLED && !isPremium ? (
              <View style={styles.keyRow}>
                <Field
                  theme={theme}
                  value={ownerKeyInput}
                  onChangeText={setOwnerKeyInput}
                  onSubmitEditing={() => void handleOwnerUnlock()}
                  placeholder={t.ownerKeyLabel}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="off"
                  spellCheck={false}
                  returnKeyType="done"
                  editable={!isCheckingKey}
                  style={styles.keyField}
                />
                <Button
                  label={t.ownerKeyUnlock}
                  theme={theme}
                  disabled={isCheckingKey || !ownerKeyInput.trim()}
                  onPress={() => void handleOwnerUnlock()}
                />
              </View>
            ) : null}
          </View>

          <SectionTitle label={t.generalSection} theme={theme} />
          <ChoiceRow
            icon={Globe}
            title={t.language}
            theme={theme}
            value={language}
            options={LANGUAGES}
            onChange={setLanguage}
          />
          <ChoiceRow
            icon={Search}
            title={t.searchEngine}
            theme={theme}
            value={searchEngine}
            options={SEARCH_ENGINES}
            onChange={setSearchEngine}
          />
          <ChoiceRow
            icon={Palette}
            title={t.theme}
            theme={theme}
            value={themeMode}
            options={themeOptions}
            onChange={setTheme}
          />

          <SectionTitle label={t.privacySection} theme={theme} />
          <SwitchRow
            icon={ShieldCheck}
            title={t.adBlocker}
            description={`${t.adBlockerDesc} (${t.blockedCount}: ${blockedAdsCount})`}
            theme={theme}
            value={adBlockerEnabled}
            onChange={setAdBlockerEnabled}
          />
          <SwitchRow
            icon={Lock}
            title={t.appLock}
            description={t.appLockDesc}
            theme={theme}
            value={appLockEnabled}
            onChange={(value) => void handleToggleAppLock(value)}
          />
          <SwitchRow
            icon={EyeOff}
            title={t.privacyBlur}
            description={t.privacyBlurDesc}
            theme={theme}
            value={privacyBlurEnabled}
            onChange={setPrivacyBlurEnabled}
          />

          <SectionTitle label={t.mediaSection} theme={theme} />
          <SwitchRow
            icon={Headphones}
            title={t.backgroundAudio}
            description={t.backgroundAudioDesc}
            theme={theme}
            value={backgroundAudioEnabled}
            onChange={setBackgroundAudioEnabled}
          />
          <SwitchRow
            icon={Car}
            title={t.carMode}
            description={t.carModeDesc}
            theme={theme}
            value={carModeEnabled}
            onChange={setCarModeEnabled}
          />
          <SwitchRow
            icon={Sun}
            title={t.keepScreenAwake}
            description={t.keepScreenAwakeDesc}
            theme={theme}
            value={keepScreenAwakeEnabled}
            onChange={setKeepScreenAwakeEnabled}
          />

          <View style={styles.footer}>
            <View style={styles.legalRow}>
              <Pressable
                onPress={() => void openLegalDocument('privacy')}
                accessibilityRole="link"
                hitSlop={10}
              >
                <Text style={[styles.legalLink, { color: theme.accent }]}>
                  {t.privacyPolicy}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => void openLegalDocument('terms')}
                accessibilityRole="link"
                hitSlop={10}
              >
                <Text style={[styles.legalLink, { color: theme.accent }]}>
                  {t.termsOfService}
                </Text>
              </Pressable>
            </View>
            <Text style={[styles.version, { color: theme.textSecondary }]}>
              {t.appName} · {t.versionLabel} v{appVersion}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingBottom: 32,
  },
  vipBody: { paddingHorizontal: 20, paddingTop: 6, gap: 10 },
  quotaTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  quotaFill: { height: '100%', borderRadius: 3 },
  keyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  keyField: { flex: 1, minWidth: 0 },
  footer: { alignItems: 'center', paddingTop: 30, gap: 12 },
  legalRow: { flexDirection: 'row', gap: 22 },
  legalLink: { fontSize: 15, lineHeight: 23 },
  version: { fontSize: 14, lineHeight: 21 },
});
