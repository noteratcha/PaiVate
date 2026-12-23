import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import {
  AlertTriangle,
  ArrowLeft,
  House,
  Lock,
  Maximize2,
  Menu,
  Minimize2,
  Monitor,
  Play,
  RotateCw,
  Search,
  Shield,
  Star,
  X,
} from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';
import { getDisplayHost, isSecureUrl } from '../utils/urlHelper';
import { TabCount } from './BottomToolbar';
import { IconButton } from './ui';

export const ADDRESS_BAR_HEIGHT = 60;

/**
 * Android moves focus to the first focusable view (this EditText) when the
 * focused view is removed — e.g. when the WebView swaps with the error view
 * after a submit. Only accept a focus that follows a real touch on the field
 * within this window (BUG-034).
 */
const USER_FOCUS_WINDOW_MS = 1500;
export const ADDRESS_BAR_CAR_HEIGHT = 72;

interface AddressBarProps {
  url: string;
  isLoading: boolean;
  progress: number;
  isPrivate: boolean;
  isDesktopMode: boolean;
  isCarLayout?: boolean;
  /** True on wide landscape / Car AI Box: renders unified single-row top bar. */
  isCarLandscape?: boolean;
  canGoBack?: boolean;
  isBookmarked?: boolean;
  isFullscreen?: boolean;
  tabCount?: number;
  pageTextZoom?: number;
  visible: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onSubmit: (input: string) => void;
  onReload: () => void;
  onStopLoading: () => void;
  onToggleDesktopMode: () => void;
  onPressSiteInfo?: () => void;
  onGoBack?: () => void;
  onGoHome?: () => void;
  onOpenBookmarks?: () => void;
  onToggleBookmark?: () => void;
  onToggleFullscreen?: () => void;
  onTriggerVideoMode?: () => void;
  onCycleTextZoom?: () => void;
  onResetTextZoom?: () => void;
  onOpenTabs?: () => void;
  onOpenMenu?: () => void;
}

export const AddressBar: React.FC<AddressBarProps> = ({
  url,
  isLoading,
  progress,
  isPrivate,
  isDesktopMode,
  isCarLayout = false,
  isCarLandscape = false,
  canGoBack = false,
  isBookmarked = false,
  isFullscreen = false,
  tabCount = 1,
  pageTextZoom = 100,
  visible,
  theme,
  t,
  onSubmit,
  onReload,
  onStopLoading,
  onToggleDesktopMode,
  onPressSiteInfo,
  onGoBack,
  onGoHome,
  onOpenBookmarks,
  onToggleBookmark,
  onToggleFullscreen,
  onTriggerVideoMode,
  onCycleTextZoom,
  onResetTextZoom,
  onOpenTabs,
  onOpenMenu,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [inputValue, setInputValue] = useState(url);
  const inputRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const lastTouchAtRef = useRef(0);
  const barHeight =
    isCarLayout || isCarLandscape ? ADDRESS_BAR_CAR_HEIGHT : ADDRESS_BAR_HEIGHT;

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
  const isHome = !url;
  const backEnabled = Boolean(canGoBack || url);
  const isZoomed = pageTextZoom !== 100;
  const isWide = isCarLayout || isCarLandscape;


  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.surface,
        },
        containerAnimatedStyle,
      ]}
    >
      <View
        style={[
          styles.innerRow,
          { height: barHeight - 3 },
          !isCarLandscape && !isFocused && url ? styles.innerRowTight : null,
        ]}
      >
        {isCarLandscape ? (
          <>
            <IconButton
              icon={ArrowLeft}
              label={t.carGoBack}
              theme={theme}
              size={24}
              disabled={!backEnabled}
              onPress={() => onGoBack?.()}
            />
            <IconButton
              icon={House}
              label={t.toolbarHome}
              theme={theme}
              size={24}
              color={isHome ? theme.accent : theme.text}
              onPress={() => onGoHome?.()}
            />
          </>
        ) : null}

        <View
          style={[
            styles.field,
            isWide && styles.fieldWide,
            {
              backgroundColor: theme.surfaceSecondary,
              borderColor: isFocused ? theme.accent : theme.surfaceSecondary,
            },
          ]}
        >
          <Pressable
            disabled={!url || isFocused || !onPressSiteInfo}
            onPress={onPressSiteInfo}
            hitSlop={12}
            style={styles.leadingIcon}
            accessibilityRole={
              url && !isFocused && onPressSiteInfo ? 'button' : 'none'
            }
            accessibilityLabel={t.siteInfoTitle}
          >
            {isPrivate ? (
              <Shield size={18} color={theme.accent} />
            ) : url && secure ? (
              <Lock size={17} color={theme.textSecondary} />
            ) : url ? (
              <AlertTriangle size={17} color={theme.warning} />
            ) : (
              <Search size={18} color={theme.textSecondary} />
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
            selectionColor={theme.accent}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            returnKeyType="go"
            selectTextOnFocus
            style={[
              styles.input,
              isWide && styles.inputWide,
              { color: theme.text },
            ]}
            accessibilityLabel={t.searchOrEnterUrl}
          />

          {isFocused && inputValue.length > 0 ? (
            <Pressable
              onPress={() => setInputValue('')}
              hitSlop={12}
              style={styles.clearButton}
              accessibilityRole="button"
              accessibilityLabel={t.close}
            >
              <X size={18} color={theme.textSecondary} />
            </Pressable>
          ) : null}
        </View>

        {!isFocused && url ? (
          <>
            {isDesktopMode ? (
              <IconButton
                icon={Monitor}
                label={t.mobileSite}
                theme={theme}
                color={theme.accent}
                onPress={onToggleDesktopMode}
              />
            ) : null}
            <IconButton
              icon={isLoading ? X : RotateCw}
              label={isLoading ? t.stopLoading : t.reload}
              theme={theme}
              onPress={isLoading ? onStopLoading : onReload}
            />
          </>
        ) : null}

        {isCarLandscape ? (
          <>
            {url ? (
              <>
                <IconButton
                  icon={isFullscreen ? Minimize2 : Maximize2}
                  label={
                    isFullscreen ? t.carFullscreenExit : t.carFullscreenEnter
                  }
                  theme={theme}
                  onPress={() => onToggleFullscreen?.()}
                />
                <IconButton
                  icon={Play}
                  label={t.carVideoMode}
                  theme={theme}
                  onPress={() => onTriggerVideoMode?.()}
                />
                <Pressable
                  onPress={onCycleTextZoom}
                  onLongPress={onResetTextZoom}
                  accessibilityRole="button"
                  accessibilityLabel={`${t.pageTextZoom} ${pageTextZoom}%`}
                  style={({ pressed }) => [
                    styles.zoomButton,
                    pressed && { backgroundColor: theme.surfaceSecondary },
                  ]}
                >
                  <Text
                    style={[
                      styles.zoomText,
                      isZoomed && styles.zoomPercent,
                      { color: isZoomed ? theme.accent : theme.text },
                    ]}
                  >
                    {isZoomed ? `${pageTextZoom}%` : t.pageTextZoomButton}
                  </Text>
                </Pressable>
              </>
            ) : null}
            <IconButton
              icon={url && isBookmarked ? StarFilled : Star}
              label={
                url
                  ? isBookmarked
                    ? t.removeBookmark
                    : t.addBookmark
                  : t.bookmarks
              }
              theme={theme}
              size={23}
              color={url && isBookmarked ? theme.accent : theme.text}
              onPress={() => (url ? onToggleBookmark?.() : onOpenBookmarks?.())}
            />
            <Pressable
              onPress={onOpenTabs}
              accessibilityRole="button"
              accessibilityLabel={`${isPrivate ? t.privateTabs : t.normalTabs} ${tabCount}`}
              style={({ pressed }) => [
                styles.zoomButton,
                pressed && { backgroundColor: theme.surfaceSecondary },
              ]}
            >
              <TabCount
                count={tabCount}
                color={isPrivate ? theme.accent : theme.text}
              />
            </Pressable>
            <IconButton
              icon={Menu}
              label={t.menu}
              theme={theme}
              size={24}
              onPress={() => onOpenMenu?.()}
            />
          </>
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

const StarFilled: React.FC<{ size?: number; color?: string }> = ({
  size,
  color,
}) => <Star size={size} color={color} fill={color} />;

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    justifyContent: 'center',
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 2,
  },
  innerRowTight: { paddingRight: 6 },
  field: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    paddingHorizontal: 14,
  },
  fieldWide: {
    height: 52,
    borderRadius: 26,
    paddingHorizontal: 18,
    marginHorizontal: 4,
  },
  leadingIcon: { marginRight: 10 },
  input: { flex: 1, minWidth: 0, fontSize: 16, paddingVertical: 0 },
  inputWide: { fontSize: 18 },
  clearButton: { padding: 4, marginRight: -4 },
  zoomButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomText: { fontSize: 18, lineHeight: 27, fontWeight: '600' },
  zoomPercent: { fontSize: 13, lineHeight: 20 },
  progressTrack: { height: 3, width: '100%' },
  progressFill: { height: '100%' },
});
