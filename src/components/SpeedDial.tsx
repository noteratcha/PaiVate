import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Clock, Crown, ShieldCheck } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { useBookmarksStore } from '../store/useBookmarksStore';
import { AppLanguage, ThemePalette } from '../types';
import { formatRemainingQuotaWithPrefix } from '../utils/dailyQuota';
import { SiteIcon } from './SiteIcon';

interface SpeedDialProps {
  isPrivate: boolean;
  isCarLayout?: boolean;
  showQuotaBanner?: boolean;
  remainingQuotaSeconds?: number;
  language?: AppLanguage;
  theme: ThemePalette;
  t: TranslationStrings;
  onNavigate: (input: string) => void;
  onOpenPaywall?: () => void;
}

/**
 * Home page: the fixed set of video apps (YouTube, Netflix, WeTV, iQIYI,
 * Viu). Owner decision 2026-12-02 — no Split Screen, Maps or GAC.
 */
export const SpeedDial: React.FC<SpeedDialProps> = ({
  isPrivate,
  isCarLayout = false,
  showQuotaBanner = false,
  remainingQuotaSeconds = 3600,
  language = 'th',
  theme,
  t,
  onNavigate,
  onOpenPaywall,
}) => {
  const speedDial = useBookmarksStore((s) => s.speedDial);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.content, isCarLayout && styles.contentCar]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.brandHeader}>
        <View
          style={[
            styles.logoBadge,
            { backgroundColor: theme.accentSoft, borderColor: theme.accent },
          ]}
        >
          <Text style={[styles.logoLetter, { color: theme.accent }]}>PV</Text>
        </View>
        <Text style={[styles.brandTitle, { color: theme.text }]}>
          {t.appName}
        </Text>
      </View>

      {showQuotaBanner && onOpenPaywall ? (
        <Pressable
          onPress={onOpenPaywall}
          style={({ pressed }) => [
            styles.quotaBanner,
            {
              backgroundColor: theme.surface,
              borderColor:
                remainingQuotaSeconds <= 300 ? theme.danger : theme.border,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Clock
            size={16}
            color={remainingQuotaSeconds <= 300 ? theme.danger : theme.accent}
          />
          <Text style={[styles.quotaBannerText, { color: theme.text }]}>
            {t.dailyQuotaLabel}:{' '}
            <Text
              style={{
                fontWeight: '700',
                color:
                  remainingQuotaSeconds <= 300 ? theme.danger : theme.accent,
              }}
            >
              {formatRemainingQuotaWithPrefix(
                t.dailyQuotaRemaining,
                remainingQuotaSeconds,
                language
              )}
            </Text>
          </Text>
          <View
            style={[styles.quotaVipPill, { backgroundColor: theme.accentSoft }]}
          >
            <Crown size={12} color={theme.accent} />
            <Text style={[styles.quotaVipText, { color: theme.accent }]}>
              {t.vipBadge}
            </Text>
          </View>
        </Pressable>
      ) : null}

      {isPrivate ? (
        <View
          style={[
            styles.privateCard,
            { backgroundColor: theme.surface, borderColor: theme.accent },
          ]}
        >
          <ShieldCheck size={22} color={theme.accent} />
          <View style={styles.privateCardText}>
            <Text style={[styles.privateTitle, { color: theme.text }]}>
              {t.privateModeBannerTitle}
            </Text>
            <Text style={[styles.privateDesc, { color: theme.textSecondary }]}>
              {t.privateModeBannerDesc}
            </Text>
          </View>
        </View>
      ) : null}

      <Text
        style={[
          styles.sectionLabel,
          isCarLayout && styles.sectionLabelCar,
          { color: theme.text },
        ]}
      >
        {t.speedDialTitle}
      </Text>

      <View style={[styles.grid, isCarLayout && styles.gridCar]}>
        {speedDial.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => onNavigate(item.url)}
            accessibilityRole="button"
            accessibilityLabel={item.title}
            style={({ pressed }) => [
              styles.tile,
              isCarLayout && styles.tileCar,
              pressed && styles.tilePressed,
            ]}
          >
            <View
              style={[
                styles.tileIconBox,
                isCarLayout && styles.tileIconBoxCar,
                { backgroundColor: theme.surface, borderColor: theme.border },
                !theme.isDark && styles.softShadow,
              ]}
            >
              <SiteIcon
                url={item.url}
                title={item.title}
                size={isCarLayout ? 54 : 42}
                emptyIconColor={theme.accent}
              />
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.tileTitle,
                isCarLayout && styles.tileTitleCar,
                { color: theme.text },
              ]}
            >
              {item.title}
            </Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 40,
  },
  contentCar: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    paddingHorizontal: 32,
    paddingTop: 24,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 20,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  softShadow: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  privateCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 20,
  },
  privateCardText: {
    flex: 1,
  },
  privateTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 3,
  },
  privateDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  sectionLabelCar: {
    fontSize: 19,
  },
  // Exact 4-column grid: each tile is 25% wide with inner padding, so
  // columns line up on every screen width (no percentage + gap drift).
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  gridCar: {
    marginHorizontal: -6,
  },
  tile: {
    width: '25%',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tileCar: {
    width: 120,
    paddingHorizontal: 6,
    paddingVertical: 8,
  },
  tilePressed: {
    opacity: 0.6,
    transform: [{ scale: 0.95 }],
  },
  tileIconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
  },
  tileIconBoxCar: {
    width: 74,
    height: 74,
    borderRadius: 20,
    marginBottom: 8,
  },
  tileTitle: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    maxWidth: '100%',
  },
  tileTitleCar: {
    fontSize: 14,
    fontWeight: '600',
  },
  quotaBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  quotaBannerText: {
    flex: 1,
    fontSize: 13,
  },
  quotaVipPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  quotaVipText: {
    fontSize: 11,
    fontWeight: '800',
  },
});
