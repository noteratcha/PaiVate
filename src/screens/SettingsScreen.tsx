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
  Clock,
  Crown,
  ExternalLink,
  EyeOff,
  FlaskConical,
  Globe,
  Headphones,
  Lock,
  Palette,
  RotateCcw,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import {
  openLegalDocument,
  openManageSubscriptions,
  restoreVipPurchases,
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
import { isPaywallActive, PAYWALL_ENABLED } from '../utils/premium';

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
  const sandboxEnforcePaywall = useSubscriptionStore(
    (s) => s.sandboxEnforcePaywall
  );
  const setSandboxEnforcePaywall = useSubscriptionStore(
    (s) => s.setSandboxEnforcePaywall
  );
  const resetToFree = useSubscriptionStore((s) => s.resetToFree);

  const quotaState = useUsageQuotaStore();
  const remainingSeconds = getRemainingSeconds(quotaState, isPremium);
  const paywallActive = isPaywallActive(sandboxEnforcePaywall);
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
        accessibilityRole="radio"
        accessibilityState={{ selected: active }}
        style={({ pressed }) => [
          styles.pill,
          {
            backgroundColor: active ? theme.accent : theme.surfaceSecondary,
            opacity: pressed ? 0.75 : 1,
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
          {/* PaiVate VIP Membership & Daily Quota Section */}
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            {t.vipSection}
          </Text>
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.surface,
                borderColor: isPremium ? theme.accent : theme.border,
              },
            ]}
          >
            <View style={styles.vipCardBody}>
              <View style={styles.vipHeaderRow}>
                <View
                  style={[
                    styles.vipIconBox,
                    { backgroundColor: theme.accentSoft },
                  ]}
                >
                  <Crown size={20} color={theme.accent} />
                </View>
                <View style={styles.switchTextWrap}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>
                    {isPremium
                      ? vipPlan === 'lifetime'
                        ? t.vipStatusLifetime
                        : t.vipStatusActive
                      : t.vipStatusFree}
                  </Text>
                  <Text
                    style={[styles.rowDesc, { color: theme.textSecondary }]}
                  >
                    {isPremium
                      ? formattedExpiry
                        ? `${t.vipRenewsUntil} ${formattedExpiry}`
                        : t.vipBenefitUnlimited
                      : `${t.dailyQuotaLabel}: ${formatRemainingQuotaWithPrefix(t.dailyQuotaRemaining, remainingSeconds, language)}`}
                  </Text>
                </View>
              </View>

              {!isPremium && paywallActive ? (
                <View
                  style={[
                    styles.quotaBarTrack,
                    { backgroundColor: theme.surfaceSecondary },
                  ]}
                >
                  <View
                    style={[
                      styles.quotaBarFill,
                      {
                        backgroundColor:
                          remainingSeconds <= 300 ? theme.danger : theme.accent,
                        width: `${Math.round(quotaRatio * 100)}%`,
                      },
                    ]}
                  />
                </View>
              ) : null}

              <View style={styles.vipActionsRow}>
                {isPremium ? (
                  <Pressable
                    onPress={() => void openManageSubscriptions()}
                    style={[
                      styles.vipSecondaryBtn,
                      {
                        backgroundColor: theme.surfaceSecondary,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <ExternalLink size={15} color={theme.text} />
                    <Text style={[styles.vipBtnText, { color: theme.text }]}>
                      {t.vipManageSubscription}
                    </Text>
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={() => {
                      onClose();
                      onOpenPaywall();
                    }}
                    style={[
                      styles.vipPrimaryBtn,
                      { backgroundColor: theme.accent },
                    ]}
                  >
                    <Crown size={15} color="#FFFFFF" />
                    <Text style={styles.vipPrimaryBtnText}>
                      {t.vipUpgradeButton}
                    </Text>
                  </Pressable>
                )}

                <Pressable
                  onPress={() => void handleRestore()}
                  style={[
                    styles.vipSecondaryBtn,
                    {
                      backgroundColor: theme.surfaceSecondary,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <RotateCcw size={14} color={theme.textSecondary} />
                  <Text
                    style={[styles.vipBtnText, { color: theme.textSecondary }]}
                  >
                    {t.vipRestorePurchases}
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Phase 1 Sandbox Preview Controls (automatically hidden when PAYWALL_ENABLED = true) */}
            {!PAYWALL_ENABLED ? (
              <>
                <View
                  style={[styles.divider, { marginLeft: 0, backgroundColor: theme.border }]}
                />
                <View style={styles.sandboxBox}>
                  <View style={styles.switchRowCompact}>
                    <View style={styles.switchLeft}>
                      <FlaskConical size={18} color={theme.accent} />
                      <View style={styles.switchTextWrap}>
                        <Text style={[styles.sandboxTitle, { color: theme.text }]}>
                          {t.vipSandboxTitle}
                        </Text>
                        <Text
                          style={[
                            styles.rowDesc,
                            { color: theme.textSecondary },
                          ]}
                        >
                          {t.vipSandboxEnforceToggle}
                        </Text>
                      </View>
                    </View>
                    <Switch
                      value={sandboxEnforcePaywall}
                      onValueChange={setSandboxEnforcePaywall}
                      trackColor={{ false: theme.border, true: theme.accent }}
                    />
                  </View>

                  <View style={styles.sandboxChipRow}>
                    <Pressable
                      onPress={() => {
                        resetToFree();
                        setSandboxEnforcePaywall(true);
                        quotaState.simulateRemainingSeconds(300);
                        onClose();
                      }}
                      style={[
                        styles.sandboxChip,
                        { backgroundColor: theme.surfaceSecondary },
                      ]}
                    >
                      <Clock size={12} color={theme.accent} />
                      <Text
                        style={[styles.sandboxChipText, { color: theme.text }]}
                      >
                        {t.vipSandboxSim5Min}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => {
                        resetToFree();
                        setSandboxEnforcePaywall(true);
                        quotaState.simulateRemainingSeconds(0);
                        onClose();
                      }}
                      style={[
                        styles.sandboxChip,
                        { backgroundColor: theme.dangerSoft },
                      ]}
                    >
                      <Clock size={12} color={theme.danger} />
                      <Text
                        style={[
                          styles.sandboxChipText,
                          { color: theme.danger },
                        ]}
                      >
                        {t.vipSandboxSimExpired}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => {
                        resetToFree();
                        quotaState.resetQuotaForSandbox();
                      }}
                      style={[
                        styles.sandboxChip,
                        { backgroundColor: theme.surfaceSecondary },
                      ]}
                    >
                      <RotateCcw size={12} color={theme.textSecondary} />
                      <Text
                        style={[
                          styles.sandboxChipText,
                          { color: theme.textSecondary },
                        ]}
                      >
                        {t.vipSandboxResetFree}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </>
            ) : null}
          </View>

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
                <View style={[styles.iconTile, { backgroundColor: theme.accentSoft }]}>
                  <Search size={17} color={theme.accent} />
                </View>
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
                <View style={[styles.iconTile, { backgroundColor: theme.accentSoft }]}>
                  <Globe size={17} color={theme.accent} />
                </View>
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
                {renderPillOption<AppLanguage>(
                  'zh',
                  language,
                  '中文',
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
                <View style={[styles.iconTile, { backgroundColor: theme.accentSoft }]}>
                  <Palette size={17} color={theme.accent} />
                </View>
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
                <View style={[styles.iconTile, { backgroundColor: theme.accentSoft }]}>
                  <ShieldCheck size={17} color={theme.accent} />
                </View>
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
                <View style={[styles.iconTile, { backgroundColor: theme.accentSoft }]}>
                  <Lock size={17} color={theme.accent} />
                </View>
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
                <View style={[styles.iconTile, { backgroundColor: theme.accentSoft }]}>
                  <EyeOff size={17} color={theme.accent} />
                </View>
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
                <View style={[styles.iconTile, { backgroundColor: theme.accentSoft }]}>
                  <Headphones size={17} color={theme.accent} />
                </View>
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
                <View style={[styles.iconTile, { backgroundColor: theme.accentSoft }]}>
                  <Car size={17} color={theme.accent} />
                </View>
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

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <View style={styles.switchRow}>
              <View style={styles.switchLeft}>
                <View style={[styles.iconTile, { backgroundColor: theme.accentSoft }]}>
                  <Sun size={17} color={theme.accent} />
                </View>
                <View style={styles.switchTextWrap}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>
                    {t.keepScreenAwake}
                  </Text>
                  <Text
                    style={[styles.rowDesc, { color: theme.textSecondary }]}
                  >
                    {t.keepScreenAwakeDesc}
                  </Text>
                </View>
              </View>
              <Switch
                value={keepScreenAwakeEnabled}
                onValueChange={setKeepScreenAwakeEnabled}
                trackColor={{ false: theme.border, true: theme.accent }}
              />
            </View>
          </View>

          {/* Legal & Explicit App Version Footer */}
          <View style={styles.footer}>
            <View style={styles.legalLinksRow}>
              <Pressable onPress={() => void openLegalDocument('privacy')}>
                <Text
                  style={[styles.legalLink, { color: theme.textSecondary }]}
                >
                  {t.privacyPolicy}
                </Text>
              </Pressable>
              <Text style={[styles.footerText, { color: theme.textSecondary }]}>
                ·
              </Text>
              <Pressable onPress={() => void openLegalDocument('terms')}>
                <Text
                  style={[styles.legalLink, { color: theme.textSecondary }]}
                >
                  {t.termsOfService}
                </Text>
              </Pressable>
            </View>
            <Text
              style={[styles.footerText, { color: theme.textSecondary }]}
            >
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
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginTop: 18,
    marginBottom: 8,
    marginLeft: 6,
  },
  iconTile: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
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
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    minWidth: 72,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
  },
  pillText: {
    fontSize: 14.5,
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
    fontSize: 16,
    fontWeight: '600',
  },
  rowDesc: {
    fontSize: 13.5,
    marginTop: 2,
    lineHeight: 16,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 56,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 10,
  },
  legalLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legalLink: {
    fontSize: 13.5,
    textDecorationLine: 'underline',
  },
  footerText: {
    fontSize: 14.5,
    fontWeight: '500',
  },
  vipCardBody: {
    padding: 14,
    gap: 12,
  },
  vipHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  vipIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quotaBarTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  quotaBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  vipActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  vipPrimaryBtn: {
    flex: 1,
    height: 40,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  vipPrimaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
  vipSecondaryBtn: {
    flex: 1,
    height: 40,
    borderRadius: 11,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  vipBtnText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  sandboxBox: {
    padding: 14,
    gap: 10,
  },
  switchRowCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sandboxTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  sandboxChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sandboxChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
  },
  sandboxChipText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
});
