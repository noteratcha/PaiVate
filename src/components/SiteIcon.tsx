import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Globe, Shield } from 'lucide-react-native';
import { getSiteIconMeta } from '../utils/siteIcon';

interface SiteIconProps {
  url: string;
  title?: string;
  size?: number;
  isPrivate?: boolean;
  privateAccentColor?: string;
  privateBackgroundColor?: string;
  emptyIconColor?: string;
}

/**
 * Authentic offline vector brand icon (`SvgXml` via `react-native-svg`) with
 * clean monogram fallback for unknown custom domains.
 *
 * Zero network requests, zero third-party domain leakage, 100% crisp at all
 * densities on iOS, Android, and Car Screen Mode.
 */
export const SiteIcon: React.FC<SiteIconProps> = ({
  url,
  title,
  size = 24,
  isPrivate = false,
  privateAccentColor = '#8B5CF6',
  privateBackgroundColor = 'rgba(139, 92, 246, 0.18)',
  emptyIconColor = '#64748B',
}) => {
  const radius = Math.max(4, Math.round(size * 0.24));

  if (isPrivate) {
    return (
      <View
        style={[
          styles.badge,
          {
            width: size,
            height: size,
            borderRadius: radius,
            backgroundColor: privateBackgroundColor,
          },
        ]}
      >
        <Shield size={Math.round(size * 0.6)} color={privateAccentColor} />
      </View>
    );
  }

  if (!url.trim()) {
    return <Globe size={Math.round(size * 0.78)} color={emptyIconColor} />;
  }

  const meta = getSiteIconMeta(url, title);

  if (meta.svgXml) {
    return (
      <View style={{ width: size, height: size }}>
        <SvgXml xml={meta.svgXml} width={size} height={size} />
      </View>
    );
  }

  const fontSize =
    meta.label.length >= 3
      ? Math.max(8, Math.round(size * 0.34))
      : meta.label.length === 2
        ? Math.max(9, Math.round(size * 0.42))
        : Math.max(10, Math.round(size * 0.54));

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: meta.bgColor,
        },
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          {
            color: meta.textColor,
            fontSize,
          },
        ]}
      >
        {meta.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontWeight: '800',
    letterSpacing: -0.3,
  },
});
