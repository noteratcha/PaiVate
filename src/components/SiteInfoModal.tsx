import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  AlertTriangle,
  Lock,
  Monitor,
  RotateCw,
  Share2,
  Shield,
  ShieldCheck,
} from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';
import { getDisplayHost, isSecureUrl } from '../utils/urlHelper';
import { Divider, Row, Sheet, SwitchRow } from './ui';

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
    <Sheet
      visible={visible}
      theme={theme}
      closeLabel={t.close}
      onClose={onClose}
    >
      <View style={styles.address}>
        <Text
          numberOfLines={1}
          accessibilityRole="header"
          style={[styles.host, { color: theme.text }]}
        >
          {host || title}
        </Text>
        <Text
          selectable
          numberOfLines={3}
          style={[styles.url, { color: theme.textSecondary }]}
        >
          {url}
        </Text>
      </View>

      <Row
        icon={secure ? Lock : AlertTriangle}
        title={secure ? t.connectionSecure : t.connectionNotSecure}
        description={
          secure ? t.connectionSecureDesc : t.connectionNotSecureDesc
        }
        active={secure}
        theme={theme}
      />
      <Row
        icon={ShieldCheck}
        title={t.adBlocker}
        description={
          adBlockerEnabled
            ? `${t.enabledLabel} (${t.blockedCount} ${blockedAdsCount})`
            : t.disabledLabel
        }
        active={adBlockerEnabled}
        theme={theme}
      />
      {isPrivate ? (
        <Row
          icon={Shield}
          title={t.privateModeBannerTitle}
          active
          theme={theme}
        />
      ) : null}

      <Divider theme={theme} />

      <Row
        icon={RotateCw}
        title={t.reload}
        theme={theme}
        onPress={() => {
          onReload();
          onClose();
        }}
      />
      <Row
        icon={Share2}
        title={t.share}
        theme={theme}
        onPress={() => {
          onClose();
          onShare();
        }}
      />
      <SwitchRow
        icon={Monitor}
        title={t.desktopSite}
        theme={theme}
        value={isDesktopMode}
        onChange={() => {
          onToggleDesktopMode();
          onClose();
        }}
      />
    </Sheet>
  );
};

const styles = StyleSheet.create({
  address: { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 10 },
  host: { fontSize: 20, lineHeight: 30, fontWeight: '600' },
  url: { fontSize: 14, lineHeight: 21 },
});
