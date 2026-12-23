import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Cast, Pause, Play, RotateCcw, RotateCw, X } from 'lucide-react-native';
import { CastSessionInfo } from '../hooks/useCast';
import { TranslationStrings } from '../i18n/translations';
import { CastCommand } from '../services/castBridge';
import { ThemePalette } from '../types';

interface CastBarProps {
  session: CastSessionInfo;
  theme: ThemePalette;
  t: TranslationStrings;
  onCommand: (command: CastCommand) => void;
}

/** Remote control for the video playing on the TV. */
export const CastBar: React.FC<CastBarProps> = ({ session, theme, t, onCommand }) => {
  const connected = session.status === 'connected';

  const button = (
    Icon: React.ComponentType<{ size?: number; color?: string }>,
    label: string,
    command: CastCommand,
    disabled = false
  ) => (
    <Pressable
      onPress={() => onCommand(command)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.button,
        { opacity: disabled ? 0.35 : pressed ? 0.6 : 1 },
      ]}
    >
      <Icon size={21} color={theme.text} />
    </Pressable>
  );

  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: theme.surface, borderTopColor: theme.border },
      ]}
    >
      <Cast size={20} color={theme.accent} />
      <View style={styles.texts}>
        <Text numberOfLines={1} style={[styles.device, { color: theme.text }]}>
          {connected ? session.deviceName || t.castToTv : t.castConnecting}
        </Text>
        {session.title ? (
          <Text
            numberOfLines={1}
            style={[styles.title, { color: theme.textSecondary }]}
          >
            {session.title}
          </Text>
        ) : null}
      </View>
      {button(RotateCcw, t.castBack10, 'back', !connected)}
      {session.isPlaying
        ? button(Pause, t.castPause, 'pause', !connected)
        : button(Play, t.castPlay, 'play', !connected)}
      {button(RotateCw, t.castForward10, 'forward', !connected)}
      {button(X, t.castStop, 'stop')}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 6,
    minHeight: 62,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  texts: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 12,
  },
  device: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
  },
  title: {
    fontSize: 14,
    lineHeight: 21,
  },
  button: {
    width: 44,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
