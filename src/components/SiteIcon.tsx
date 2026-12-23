import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Globe, Shield } from 'lucide-react-native';
import { SvgXml } from 'react-native-svg';
import { getSiteIconMeta } from '../utils/siteIcon';

interface SiteIconProps {
  url: string;
  title?: string;
  size?: number;
  /** Circle instead of a rounded square. */
  round?: boolean;
  isPrivate?: boolean;
  privateAccentColor?: string;
  privateBackgroundColor?: string;
  emptyIconColor?: string;
}

/**
 * Offline site icon: renders a crisp vector icon referencing the real site's
 * visual identity when available, or a clean monogram badge for custom URLs.
 * Zero network requests (BUG-022).
 */
export const SiteIcon: React.FC<SiteIconProps> = ({
  url,
  title,
  size = 24,
  round = false,
  isPrivate = false,
  privateAccentColor = '#8B5CF6',
  privateBackgroundColor = 'rgba(139, 92, 246, 0.18)',
  emptyIconColor = '#64748B',
}) => {
  const radius = round ? size / 2 : Math.max(4, Math.round(size * 0.24));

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
      <View
        style={[
          styles.badge,
          styles.svgFrame,
          {
            width: size,
            height: size,
            borderRadius: radius,
            backgroundColor: meta.bgColor,
          },
        ]}
      >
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
  svgFrame: {
    overflow: 'hidden',
  },
  label: {
    fontWeight: '800',
    letterSpacing: -0.3,
  },
});
