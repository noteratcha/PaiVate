import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Globe, MapPin, Shield } from 'lucide-react-native';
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
 * Privacy-first local site icon badge.
 *
 * Renders crisp, instant brand/monogram badges purely on-device without issuing
 * any third-party favicon HTTP requests (zero browsing-history leakage in both
 * Normal and Private modes).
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
  const radius = Math.max(4, Math.round(size * 0.28));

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
      {meta.isMaps ? (
        <MapPin size={Math.round(size * 0.6)} color={meta.textColor} />
      ) : (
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
      )}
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
