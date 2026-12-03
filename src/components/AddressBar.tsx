import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import {
  AlertTriangle,
  Lock,
  Monitor,
  RotateCw,
  Search,
  Shield,
  Smartphone,
  X,
} from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';
import { getDisplayHost, isSecureUrl } from '../utils/urlHelper';

export const ADDRESS_BAR_HEIGHT = 56;

/**
 * Android moves focus to the first focusable view (this EditText) when the
 * focused view is removed — e.g. when the WebView swaps with the error view
 * after a submit. Only accept a focus that follows a real touch on the field
 * within this window (BUG-034).
 */
const USER_FOCUS_WINDOW_MS = 1500;
export const ADDRESS_BAR_CAR_HEIGHT = 68;

interface AddressBarProps {
  url: string;
  isLoading: boolean;
  progress: number;
  isPrivate: boolean;
  isDesktopMode: boolean;
  isCarLayout?: boolean;
  visible: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onSubmit: (input: string) => void;
  onReload: () => void;
  onStopLoading: () => void;
  onToggleDesktopMode: () => void;
  onPressSiteInfo?: () => void;
}

export const AddressBar: React.FC<AddressBarProps> = ({
  url,
  isLoading,
  progress,
  isPrivate,
  isDesktopMode,
  isCarLayout = false,
  visible,
  theme,
  t,
  onSubmit,
  onReload,
  onStopLoading,
  onToggleDesktopMode,
  onPressSiteInfo,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [inputValue, setInputValue] = useState(url);
  const inputRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const lastTouchAtRef = useRef(0);
  const barHeight = isCarLayout ? ADDRESS_BAR_CAR_HEIGHT : ADDRESS_BAR_HEIGHT;

  useEffect(() => {
    if (!isFocused) {
      setInputValue(url ? getDisplayHost(url) : '');
    }
  }, [url, isFocused]);

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    height: withTiming(visible || isFocused ? barHeight : 0, {
      duration: 220,
    }),
    opacity: withTiming(visible || isFocused ? 1 : 0, { duration: 180 }),
  }));

  const progressAnimatedStyle = useAnimatedStyle(() => ({
    width: `${Math.min(100, Math.max(0, progress * 100))}%`,
    opacity: withTiming(isLoading ? 1 : 0, { duration: 180 }),
  }));

  const handleFocus = () => {
    if (
      Platform.OS === 'android' &&
      Date.now() - lastTouchAtRef.current > USER_FOCUS_WINDOW_MS
    ) {
      // Focus restored by Android, not by the user: drop it so the field
      // does not sit highlighted and mix stale text with new input.
      inputRef.current?.blur();
      return;
    }
    setIsFocused(true);
    setInputValue(url);
  };

  const handleBlur = () => {
    setIsFocused(false);
    setInputValue(url ? getDisplayHost(url) : '');
  };

  const handleSubmit = () => {
    const trimmed = inputValue.trim();
    if (trimmed) {
      onSubmit(trimmed);
    }
    setIsFocused(false);
    lastTouchAtRef.current = 0;
    inputRef.current?.blur();
    Keyboard.dismiss();
  };

  const secure = isSecureUrl(url);

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.surface,
          borderBottomColor: theme.border,
        },
        containerAnimatedStyle,
      ]}
    >
      <View style={[styles.innerRow, { height: barHeight - 3 }, isCarLayout && styles.innerRowCar]}>
        <View
          style={[
            styles.inputContainer,
            isCarLayout && styles.inputContainerCar,
            {
              backgroundColor: theme.surfaceSecondary,
              borderColor: isFocused ? theme.accent : 'transparent',
            },
          ]}
        >
          <Pressable
            disabled={!url || isFocused || !onPressSiteInfo}
            onPress={onPressSiteInfo}
            hitSlop={8}
            style={styles.leadingIcon}
            accessibilityRole={url && !isFocused && onPressSiteInfo ? 'button' : 'none'}
            accessibilityLabel={t.siteInfoTitle}
          >
            {isPrivate ? (
              <Shield size={16} color={theme.accent} />
            ) : url && secure ? (
              <Lock size={15} color={theme.accent} />
            ) : url ? (
              <AlertTriangle size={15} color="#F59E0B" />
            ) : (
              <Search size={16} color={theme.textSecondary} />
            )}
          </Pressable>

          <TextInput
            ref={inputRef}
            onTouchStart={() => {
              lastTouchAtRef.current = Date.now();
            }}
            value={inputValue}
            onChangeText={setInputValue}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onSubmitEditing={handleSubmit}
            placeholder={t.searchOrEnterUrl}
            placeholderTextColor={theme.textSecondary}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            returnKeyType="go"
            selectTextOnFocus
            style={[
              styles.input,
              isCarLayout && styles.inputCar,
              { color: theme.text },
            ]}
            accessibilityLabel={t.searchOrEnterUrl}
          />

          {isFocused && inputValue.length > 0 ? (
            <Pressable
              onPress={() => setInputValue('')}
              hitSlop={8}
              style={styles.iconButton}
              accessibilityLabel={t.close}
            >
              <X size={16} color={theme.textSecondary} />
            </Pressable>
          ) : null}
        </View>

        {!isFocused && url ? (
          <View style={styles.actionsRow}>
            <Pressable
              onPress={onToggleDesktopMode}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.actionButton,
                isCarLayout && styles.actionButtonCar,
                isDesktopMode && { backgroundColor: theme.accentSoft },
                pressed && !isDesktopMode && { backgroundColor: theme.surfaceSecondary },
              ]}
              accessibilityLabel={isDesktopMode ? t.mobileSite : t.desktopSite}
            >
              {isDesktopMode ? (
                <Monitor size={isCarLayout ? 22 : 18} color={theme.accent} />
              ) : (
                <Smartphone size={isCarLayout ? 22 : 18} color={theme.textSecondary} />
              )}
            </Pressable>

            <Pressable
              onPress={isLoading ? onStopLoading : onReload}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.actionButton,
                isCarLayout && styles.actionButtonCar,
                pressed && { backgroundColor: theme.surfaceSecondary },
              ]}
              accessibilityLabel={t.reload}
            >
              {isLoading ? (
                <X size={isCarLayout ? 22 : 18} color={theme.text} />
              ) : (
                <RotateCw size={isCarLayout ? 22 : 18} color={theme.text} />
              )}
            </Pressable>
          </View>
        ) : null}
      </View>

      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressFill,
            { backgroundColor: theme.accent },
            progressAnimatedStyle,
          ]}
        />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    borderBottomWidth: StyleSheet.hairlineWidth,
    justifyContent: 'center',
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: ADDRESS_BAR_HEIGHT - 3,
    gap: 8,
  },
  innerRowCar: {
    paddingHorizontal: 20,
    gap: 12,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    borderRadius: 14,
    paddingHorizontal: 12,
    borderWidth: 1.5,
  },
  inputContainerCar: {
    height: 50,
    borderRadius: 16,
    paddingHorizontal: 14,
  },
  leadingIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
  },
  inputCar: {
    fontSize: 17,
  },
  iconButton: {
    padding: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonCar: {
    width: 48,
    height: 48,
    borderRadius: 12,
  },
  progressTrack: {
    height: 2,
    width: '100%',
    backgroundColor: 'transparent',
  },
  progressFill: {
    height: '100%',
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
});
