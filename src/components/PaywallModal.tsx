import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
  AlertTriangle,
  Check,
  Clock,
  Crown,
  RotateCcw,
  Settings,
  X,
} from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import {
  getVipCatalog,
  openLegalDocument,
  purchaseVipPlan,
  restoreVipPurchases,
} from '../services/billingService';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { AppLanguage, ThemePalette } from '../types';
import {
  formatCountdownHMS,
  getMsUntilLocalMidnight,
} from '../utils/dailyQuota';
import APP_LOGO from '../../assets/splash-icon.png';
import { getVipPlanColors } from '../theme/vipPlanColors';
import { PaidVipPlan, VipPlanCatalogItem } from '../utils/premium';

interface PaywallModalProps {
  visible: boolean;
  /**
   * True when the user reached their 1-hour/day free quota: prevents dismiss
   * until midnight reset or VIP unlock, while keeping Settings & Restore
   * accessible (Google Play Store compliance).
   */
  isQuotaLocked: boolean;
  clockTampered: boolean;
  language: AppLanguage;
  isCarLayout?: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onClose: () => void;
  onOpenSettings: () => void;
}

function getPlanTitle(plan: PaidVipPlan, t: TranslationStrings): string {
  switch (plan) {
    case 'weekly':
      return t.vipPlanWeekly;
    case 'monthly':
      return t.vipPlanMonthly;
    case 'yearly':
      return t.vipPlanYearly;
    case 'lifetime':
      return t.vipPlanLifetime;
  }
}

function getPlanPeriodLabel(plan: PaidVipPlan, t: TranslationStrings): string {
  switch (plan) {
    case 'weekly':
      return t.vipPerWeek;
    case 'monthly':
      return t.vipPerMonth;
    case 'yearly':
      return t.vipPerYear;
    case 'lifetime':
      return t.vipOneTimePayment;
  }
}

function getPlanBadge(
  item: VipPlanCatalogItem,
  t: TranslationStrings
): string | null {
  if (item.badgeType === 'bestValue') return t.vipBadgeBestValue;
  if (item.badgeType === 'oneTime') return t.vipBadgeOneTime;
  return null;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({
  visible,
  isQuotaLocked,
  clockTampered,
  language,
  isCarLayout = false,
  theme,
  t,
  onClose,
  onOpenSettings,
}) => {
  const isSyncing = useSubscriptionStore((s) => s.isSyncing);
  const catalog = getVipCatalog();
  const [selectedPlan, setSelectedPlan] = useState<PaidVipPlan>('lifetime');
  const [countdownText, setCountdownText] = useState(() =>
    formatCountdownHMS(getMsUntilLocalMidnight(Date.now()))
  );

  useEffect(() => {
    if (!visible || !isQuotaLocked) return;
    const updateCountdown = () => {
      setCountdownText(formatCountdownHMS(getMsUntilLocalMidnight(Date.now())));
    };
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [visible, isQuotaLocked]);

  const selectedItem =
    catalog.find((item) => item.plan === selectedPlan) ?? catalog[0];
  // Each plan has its own tone; the CTA follows the selected plan.
  const selectedColors = getVipPlanColors(selectedItem.plan, theme.isDark);

  const getPriceDisplay = (item: VipPlanCatalogItem): string =>
    language === 'th' ? item.priceDisplayThb : `${item.priceDisplayThb} (${item.priceDisplayUsd})`;

  const handleSubscribe = async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const result = await purchaseVipPlan(selectedPlan);
    if (result.success) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        t.vipPurchaseSuccessTitle,
        result.isSandbox
          ? t.vipPurchaseSuccessSandbox
          : t.vipPurchaseSuccessStore,
        [{ text: t.done, onPress: onClose }]
      );
      return;
    }
    if (result.errorCode === 'not_configured') {
      Alert.alert(t.vipTitle, t.vipNotReadyMessage);
    } else if (result.errorCode === 'unknown') {
      Alert.alert(t.vipTitle, t.vipPurchaseFailed);
    }
  };

  const handleRestore = async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await restoreVipPurchases();
    if (result.success) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(t.vipPurchaseSuccessTitle, t.vipRestoreSuccess, [
        { text: t.done, onPress: onClose },
      ]);
      return;
    }
    Alert.alert(
      t.vipRestorePurchases,
      result.errorCode === 'unknown' ? t.vipPurchaseFailed : t.vipRestoreEmpty
    );
  };

  // Three short benefits only — easy to scan (owner: "ดูง่าย").
  const benefits = [
    t.vipBenefitUnlimited,
    t.vipBenefitStreaming,
    t.vipBenefitCrossDevice,
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => {
        if (!isQuotaLocked) onClose();
      }}
    >
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: theme.background }]}
      >
        {/* Top bar */}
        <View
          style={[
            styles.header,
            { backgroundColor: theme.surface, borderBottomColor: theme.border },
          ]}
        >
          <View style={styles.headerBrand}>
            <View
              style={[styles.crownBadge, { backgroundColor: theme.accentSoft }]}
            >
              <Crown size={18} color={theme.accent} />
            </View>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              {t.appName} {t.vipBadge}
            </Text>
          </View>

          <View style={styles.headerActions}>
            {isQuotaLocked ? (
              <Pressable
                onPress={onOpenSettings}
                style={[
                  styles.settingsChip,
                  {
                    backgroundColor: theme.surfaceSecondary,
                    borderColor: theme.border,
                  },
                ]}
                accessibilityLabel={t.vipOpenSettings}
              >
                <Settings size={15} color={theme.text} />
                <Text style={[styles.settingsChipText, { color: theme.text }]}>
                  {t.vipOpenSettings}
                </Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={onClose}
                hitSlop={10}
                accessibilityLabel={t.close}
                style={[
                  styles.closeBtn,
                  { backgroundColor: theme.surfaceSecondary },
                ]}
              >
                <X size={20} color={theme.textSecondary} />
              </Pressable>
            )}
          </View>
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            isCarLayout && styles.scrollContentCar,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Quota Reached Notice (only when 1-hour limit reached) */}
          {isQuotaLocked ? (
            <View
              style={[
                styles.lockCard,
                {
                  backgroundColor: theme.dangerSoft,
                  borderColor: theme.danger,
                },
              ]}
            >
              <View style={styles.lockCardTop}>
                <Clock size={22} color={theme.danger} />
                <Text style={[styles.lockTitle, { color: theme.text }]}>
                  {t.dailyQuotaReachedTitle}
                </Text>
              </View>
              <Text style={[styles.lockDesc, { color: theme.textSecondary }]}>
                {t.dailyQuotaReachedDesc}
              </Text>
              <View
                style={[
                  styles.countdownPill,
                  { backgroundColor: theme.surface },
                ]}
              >
                <Text
                  style={[
                    styles.countdownLabel,
                    { color: theme.textSecondary },
                  ]}
                >
                  {t.dailyQuotaResetCountdown}
                </Text>
                <Text style={[styles.countdownValue, { color: theme.accent }]}>
                  {countdownText}
                </Text>
              </View>
              {clockTampered ? (
                <View style={styles.tamperRow}>
                  <AlertTriangle size={14} color={theme.danger} />
                  <Text style={[styles.tamperText, { color: theme.danger }]}>
                    {t.dailyQuotaClockWarning}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : (
            <View style={styles.hero}>
              <Image
                source={APP_LOGO}
                style={styles.heroLogo}
                accessibilityIgnoresInvertColors
              />
              <Text style={[styles.heroTitle, { color: theme.text }]}>
                {t.vipTitle}
              </Text>
              <Text
                style={[styles.heroSubtitle, { color: theme.textSecondary }]}
              >
                {t.vipSubtitle}
              </Text>
            </View>
          )}

          {/* Benefits */}
          <View
            style={[
              styles.benefitsCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            {benefits.map((line) => (
              <View key={line} style={styles.benefitRow}>
                <View
                  style={[
                    styles.checkCircle,
                    { backgroundColor: theme.accentSoft },
                  ]}
                >
                  <Check size={14} color={theme.accent} strokeWidth={3} />
                </View>
                <Text style={[styles.benefitText, { color: theme.text }]}>
                  {line}
                </Text>
              </View>
            ))}
          </View>

          {/* 4-Tier Plan Grid (2x2) */}
          <View style={styles.planGrid}>
            {catalog.map((item) => {
              const selected = item.plan === selectedPlan;
              const badge = getPlanBadge(item, t);
              const tone = getVipPlanColors(item.plan, theme.isDark);
              return (
                <Pressable
                  key={item.plan}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setSelectedPlan(item.plan);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={[
                    styles.planCard,
                    catalog.length === 1 && styles.planCardSingle,
                    {
                      backgroundColor: selected ? tone.soft : theme.surface,
                      borderColor: selected ? tone.solid : tone.faint,
                      borderWidth: selected ? 2 : 1,
                    },
                  ]}
                >
                  {badge ? (
                    <View
                      style={[
                        styles.planBadge,
                        catalog.length === 1 && styles.planBadgeCentered,
                        {
                          backgroundColor: selected ? tone.solid : tone.soft,
                        },
                      ]}
                    >
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.planBadgeText,
                          { color: selected ? tone.onSolid : tone.text },
                        ]}
                      >
                        {badge}
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.planBadgeSpacer} />
                  )}

                  <Text
                    style={[
                      styles.planName,
                      { color: tone.text },
                    ]}
                  >
                    {getPlanTitle(item.plan, t)}
                  </Text>

                  <Text style={[styles.planPrice, { color: theme.text }]}>
                    {item.priceDisplayThb}
                  </Text>

                  <Text
                    style={[styles.planPeriod, { color: theme.textSecondary }]}
                  >
                    {getPlanPeriodLabel(item.plan, t)}
                  </Text>

                  {item.plan === 'yearly' ? (
                    <Text
                      style={[styles.planHint, { color: tone.text }]}
                    >
                      {t.vipSave87}
                    </Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          {/* Legal Links & Notice (Google Play & Apple Store Mandatory) */}
          <View style={styles.footerActions}>
            <View style={styles.legalLinksRow}>
              <Pressable onPress={() => void openLegalDocument('privacy')}>
                <Text
                  style={[styles.legalLink, { color: theme.textSecondary }]}
                >
                  {t.privacyPolicy}
                </Text>
              </Pressable>
              <Text style={[styles.legalDot, { color: theme.textSecondary }]}>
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
          </View>
        </ScrollView>

        {/* Sticky Primary CTA Footer (always visible above the fold on 720x1600+) */}
        <View
          style={[
            styles.stickyFooter,
            {
              backgroundColor: theme.surface,
              borderTopColor: theme.border,
            },
          ]}
        >
          <View
            style={[
              styles.stickyFooterInner,
              isCarLayout && styles.stickyFooterInnerCar,
            ]}
          >
            <Pressable
              onPress={() => void handleSubscribe()}
              disabled={isSyncing}
              style={({ pressed }) => [
                styles.ctaButton,
                {
                  backgroundColor: selectedColors.solid,
                  shadowColor: selectedColors.solid,
                  opacity: pressed || isSyncing ? 0.85 : 1,
                },
              ]}
            >
              {isSyncing ? (
                <ActivityIndicator color={selectedColors.onSolid} />
              ) : (
                <Text style={[styles.ctaText, { color: selectedColors.onSolid }]}>
                  {t.vipSubscribeCta} · {getPriceDisplay(selectedItem)}
                </Text>
              )}
            </Pressable>

            {/* Renewal terms next to the buy button (App Store 3.1.2). */}
            <Text style={[styles.legalNotice, { color: theme.textSecondary }]}>
              {t.vipLegalNotice}
            </Text>

            <Pressable
              onPress={() => void handleRestore()}
              disabled={isSyncing}
              style={styles.restoreBtn}
            >
              <RotateCcw size={14} color={theme.accent} />
              <Text style={[styles.restoreText, { color: theme.accent }]}>
                {t.vipRestorePurchases}
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  crownBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  settingsChipText: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 36,
    gap: 16,
  },
  scrollContentCar: {
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  lockCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 16,
    gap: 10,
  },
  lockCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  lockTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
  },
  lockDesc: {
    fontSize: 14.5,
    lineHeight: 19,
  },
  countdownPill: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countdownLabel: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  countdownValue: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  tamperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tamperText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 6,
    gap: 8,
  },
  heroLogo: {
    width: 68,
    height: 68,
    marginBottom: 2,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  benefitsCard: {
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 14,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 21,
  },
  planGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  planCardSingle: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 20,
  },
  planCard: {
    width: '48.4%',
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  planBadgeCentered: {
    alignSelf: 'center',
  },
  planBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    marginBottom: 4,
  },
  planBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  planBadgeSpacer: {
    height: 22,
  },
  planName: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  planPrice: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  planPeriod: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  planHint: {
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 2,
  },
  ctaButton: {
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.28,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  stickyFooter: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 8,
  },
  stickyFooterInner: {
    width: '100%',
    gap: 4,
  },
  stickyFooterInnerCar: {
    maxWidth: 680,
    alignSelf: 'center',
  },
  footerActions: {
    alignItems: 'center',
    gap: 10,
    paddingTop: 4,
  },
  restoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  restoreText: {
    fontSize: 15.5,
    fontWeight: '700',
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
  legalDot: {
    fontSize: 13.5,
  },
  legalNotice: {
    fontSize: 11.5,
    textAlign: 'center',
    lineHeight: 15,
    paddingHorizontal: 4,
    paddingTop: 6,
  },
});
