import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  AlertTriangle,
  Lock,
  Monitor,
  RotateCw,
  Share2,
  Shield,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';
import { getDisplayHost, isSecureUrl } from '../utils/urlHelper';

interface SiteInfoModalProps {
  visible: boolean;
  url: string;
  title: string;
  isPrivate: boolean;
  isDesktopMode: boolean;
  adBlockerEnabled: boolean;
  blockedAdsCount: number;
  theme: ThemePalette;
  t: TranslationStrings;
  onClose: () => void;
  onShare: () => void;
  onToggleDesktopMode: () => void;
  onReload: () => void;
}

export const SiteInfoModal: React.FC<SiteInfoModalProps> = ({
  visible,
  url,
  title,
  isPrivate,
  isDesktopMode,
  adBlockerEnabled,
  blockedAdsCount,
  theme,
  t,
  onClose,
  onShare,
  onToggleDesktopMode,
  onReload,
}) => {
  const secure = isSecureUrl(url);
  const host = getDisplayHost(url);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.handleBar} />

          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              {t.siteInfoTitle}
            </Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <X size={20} color={theme.textSecondary} />
            </Pressable>
          </View>

          {/* Security Card */}
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.surfaceSecondary,
                borderColor: secure ? theme.accent : '#F59E0B',
              },
            ]}
          >
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: secure
                    ? theme.accentSoft
                    : 'rgba(245, 158, 11, 0.16)',
                },
              ]}
            >
              {secure ? (
                <Lock size={20} color={theme.accent} />
              ) : (
                <AlertTriangle size={20} color="#F59E0B" />
              )}
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.statusTitle, { color: theme.text }]}>
                {secure ? t.connectionSecure : t.connectionNotSecure}
              </Text>
              <Text style={[styles.statusDesc, { color: theme.textSecondary }]}>
                {secure ? t.connectionSecureDesc : t.connectionNotSecureDesc}
              </Text>
            </View>
          </View>

          {/* Host & Full URL (selectable) */}
          <View
            style={[
              styles.urlCard,
              { backgroundColor: theme.surfaceSecondary },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[styles.hostText, { color: theme.text }]}
            >
              {host || title}
            </Text>
            <Text
              selectable
              numberOfLines={3}
              style={[styles.urlText, { color: theme.textSecondary }]}
            >
              {url}
            </Text>
          </View>

          {/* Protection status row */}
          <View
            style={[
              styles.metaRow,
              { backgroundColor: theme.surfaceSecondary },
            ]}
          >
            <ShieldCheck
              size={18}
              color={adBlockerEnabled ? theme.accent : theme.textSecondary}
            />
            <Text style={[styles.metaText, { color: theme.text }]}>
              {t.adBlocker}:{' '}
              <Text style={{ color: adBlockerEnabled ? theme.accent : theme.textSecondary }}>
                {adBlockerEnabled
                  ? `${t.enabledLabel} (${t.blockedCount} ${blockedAdsCount})`
                  : t.disabledLabel}
              </Text>
            </Text>
          </View>

          {isPrivate ? (
            <View
              style={[
                styles.metaRow,
                { backgroundColor: theme.accentSoft },
              ]}
            >
              <Shield size={18} color={theme.accent} />
              <Text style={[styles.metaText, { color: theme.text }]}>
                {t.privateModeBannerTitle}
              </Text>
            </View>
          ) : null}

          {/* Quick Actions */}
          <View style={styles.actionsRow}>
            <Pressable
              onPress={() => {
                onClose();
                onShare();
              }}
              style={({ pressed }) => [
                styles.actionBtn,
                {
                  backgroundColor: theme.surfaceSecondary,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <Share2 size={18} color={theme.text} />
              <Text style={[styles.actionLabel, { color: theme.text }]}>
                {t.share}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                onToggleDesktopMode();
                onClose();
              }}
              style={({ pressed }) => [
                styles.actionBtn,
                {
                  backgroundColor: isDesktopMode
                    ? theme.accentSoft
                    : theme.surfaceSecondary,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              {isDesktopMode ? (
                <Smartphone size={18} color={theme.accent} />
              ) : (
                <Monitor size={18} color={theme.text} />
              )}
              <Text
                numberOfLines={1}
                style={[
                  styles.actionLabel,
                  { color: isDesktopMode ? theme.accent : theme.text },
                ]}
              >
                {isDesktopMode ? t.mobileSite : t.desktopSite}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                onReload();
                onClose();
              }}
              style={({ pressed }) => [
                styles.actionBtn,
                {
                  backgroundColor: theme.surfaceSecondary,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <RotateCw size={18} color={theme.text} />
              <Text style={[styles.actionLabel, { color: theme.text }]}>
                {t.reload}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 34,
    gap: 12,
  },
  handleBar: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(148,163,184,0.4)',
    alignSelf: 'center',
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  statusBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    gap: 2,
  },
  statusTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  statusDesc: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  urlCard: {
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  hostText: {
    fontSize: 15,
    fontWeight: '700',
  },
  urlText: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
  },
  metaText: {
    fontSize: 13.5,
    fontWeight: '600',
    flex: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});
