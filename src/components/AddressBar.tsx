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
  ChevronLeft,
  History,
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
  Smartphone,
  Star,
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
  onOpenHistory?: () => void;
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
  onOpenHistory,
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

  // Frosted Glass palette for Car Landscape Top Bar (CBrowser aesthetic)
  const glassBg = theme.isDark
    ? 'rgba(255, 255, 255, 0.13)'
    : 'rgba(255, 255, 255, 0.84)';
  const glassBorder = theme.isDark
    ? 'rgba(255, 255, 255, 0.24)'
    : 'rgba(15, 23, 42, 0.12)';

  const carPillStyle = (active: boolean, disabled = false) =>
    ({ pressed }: { pressed: boolean }) => [
      styles.carPillButton,
      {
        backgroundColor: active ? theme.accentSoft : glassBg,
        borderColor: active ? theme.accent : glassBorder,
        opacity: disabled ? 0.38 : pressed ? 0.72 : 1,
      },
    ];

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
      <View
        style={[
          styles.innerRow,
          { height: barHeight - 3 },
          (isCarLayout || isCarLandscape) && styles.innerRowCar,
        ]}
      >
        {/* Car Landscape Left Cluster: Back · History · Home */}
        {isCarLandscape ? (
          <View style={styles.carCluster}>
            <Pressable
              onPress={onGoBack}
              disabled={!backEnabled}
              accessibilityRole="button"
              accessibilityLabel={t.carGoBack}
              style={carPillStyle(false, !backEnabled)}
            >
              <ChevronLeft size={23} color={theme.text} />
            </Pressable>

            <Pressable
              onPress={onOpenHistory}
              accessibilityRole="button"
              accessibilityLabel={t.history}
              style={carPillStyle(false)}
            >
              <History size={21} color={theme.text} />
            </Pressable>

            <Pressable
              onPress={onGoHome}
              accessibilityRole="button"
              accessibilityLabel={t.toolbarHome}
              accessibilityState={{ selected: isHome }}
              style={carPillStyle(isHome)}
            >
              <House size={21} color={isHome ? theme.accent : theme.text} />
            </Pressable>
          </View>
        ) : null}

        {/* Center Search / URL Pill */}
        <View
          style={[
            styles.inputContainer,
            (isCarLayout || isCarLandscape) && styles.inputContainerCar,
            isCarLandscape && styles.inputContainerCarPill,
            {
              backgroundColor: isCarLandscape ? glassBg : theme.surfaceSecondary,
              borderColor: isFocused
                ? theme.accent
                : isCarLandscape
                  ? glassBorder
                  : 'transparent',
            },
          ]}
        >
          <Pressable
            disabled={!url || isFocused || !onPressSiteInfo}
            onPress={onPressSiteInfo}
            hitSlop={8}
            style={styles.leadingIcon}
            accessibilityRole={
              url && !isFocused && onPressSiteInfo ? 'button' : 'none'
            }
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
              (isCarLayout || isCarLandscape) && styles.inputCar,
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
          ) : isCarLandscape && url ? (
            <Pressable
              onPress={isLoading ? onStopLoading : onReload}
              hitSlop={8}
              style={styles.iconButton}
              accessibilityLabel={t.reload}
            >
              {isLoading ? (
                <X size={18} color={theme.text} />
              ) : (
                <RotateCw size={17} color={theme.textSecondary} />
              )}
            </Pressable>
          ) : null}
        </View>

        {/* Car Landscape Right Cluster: Bookmark · Fullscreen · Tabs · Desktop · Menu */}
        {isCarLandscape ? (
          <View style={styles.carCluster}>
            <Pressable
              onPress={url ? onToggleBookmark : onOpenBookmarks}
              accessibilityRole="button"
              accessibilityLabel={
                url
                  ? isBookmarked
                    ? t.removeBookmark
                    : t.addBookmark
                  : t.bookmarks
              }
              style={carPillStyle(Boolean(url && isBookmarked))}
            >
              <Star
                size={20}
                color={url && isBookmarked ? theme.accent : theme.text}
                fill={url && isBookmarked ? theme.accent : 'none'}
              />
            </Pressable>

            <Pressable
              onPress={onToggleFullscreen}
              disabled={!url}
              accessibilityRole="button"
              accessibilityLabel={
                isFullscreen ? t.carFullscreenExit : t.carFullscreenEnter
              }
              style={carPillStyle(isFullscreen, !url)}
            >
              {isFullscreen ? (
                <Minimize2 size={20} color={theme.accent} />
              ) : (
                <Maximize2 size={20} color={theme.text} />
              )}
            </Pressable>

            <Pressable
              onPress={onTriggerVideoMode}
              disabled={!url}
              accessibilityRole="button"
              accessibilityLabel={t.carVideoMode}
              style={carPillStyle(false, !url)}
            >
              <Play size={19} color={theme.text} />
            </Pressable>

            <Pressable
              onPress={onOpenTabs}
              accessibilityRole="button"
              accessibilityLabel={isPrivate ? t.privateTabs : t.normalTabs}
              style={carPillStyle(isPrivate)}
            >
              <View
                style={[
                  styles.carTabBadge,
                  { borderColor: isPrivate ? theme.accent : theme.text },
                ]}
              >
                <Text
                  style={[
                    styles.carTabBadgeText,
                    { color: isPrivate ? theme.accent : theme.text },
                  ]}
                >
                  {tabCount > 99 ? '99+' : String(tabCount)}
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={onCycleTextZoom}
              onLongPress={onResetTextZoom}
              accessibilityRole="button"
              accessibilityLabel={`${t.pageTextZoom} ${pageTextZoom}%`}
              style={carPillStyle(isZoomed)}
            >
              <Text
                style={[
                  styles.carZoomText,
                  isZoomed && styles.carZoomTextPercent,
                  { color: isZoomed ? theme.accent : theme.text },
                ]}
              >
                {isZoomed ? `${pageTextZoom}%` : t.pageTextZoomButton}
              </Text>
            </Pressable>

            <Pressable
              onPress={onOpenMenu}
              accessibilityRole="button"
              accessibilityLabel={t.menu}
              style={carPillStyle(false)}
            >
              <Menu size={21} color={theme.text} />
            </Pressable>
          </View>
        ) : !isFocused && url ? (
          /* Standard Portrait Mobile Actions */
          <View style={styles.actionsRow}>
            <Pressable
              onPress={onToggleDesktopMode}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.actionButton,
                isCarLayout && styles.actionButtonCar,
                isDesktopMode && { backgroundColor: theme.accentSoft },
                pressed &&
                  !isDesktopMode && { backgroundColor: theme.surfaceSecondary },
              ]}
              accessibilityLabel={isDesktopMode ? t.mobileSite : t.desktopSite}
            >
              {isDesktopMode ? (
                <Monitor
                  size={isCarLayout ? 22 : 18}
                  color={theme.accent}
                />
              ) : (
                <Smartphone
                  size={isCarLayout ? 22 : 18}
                  color={theme.textSecondary}
                />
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
    paddingHorizontal: 14,
    gap: 8,
  },
  carCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  carPillButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  carTabBadge: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 4,
    borderRadius: 6,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  carTabBadgeText: {
    fontSize: 12,
    fontWeight: '800',
  },
  carZoomText: {
    fontSize: 15,
    fontWeight: '800',
  },
  carZoomTextPercent: {
    fontSize: 11,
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
    height: 46,
    borderRadius: 16,
    paddingHorizontal: 14,
  },
  inputContainerCarPill: {
    borderRadius: 23,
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
