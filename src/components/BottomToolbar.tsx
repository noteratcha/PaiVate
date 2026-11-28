import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import {
  ChevronLeft,
  ChevronRight,
  Columns2,
  Menu,
  Share2,
} from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';

export const BOTTOM_TOOLBAR_HEIGHT = 54;
export const BOTTOM_TOOLBAR_CAR_HEIGHT = 66;

interface BottomToolbarProps {
  canGoBack: boolean;
  canGoForward: boolean;
  canShare: boolean;
  isSplitView: boolean;
  tabCount: number;
  isPrivate: boolean;
  isCarLayout?: boolean;
  visible: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onGoBack: () => void;
  onGoForward: () => void;
  onShare: () => void;
  onToggleSplitView: () => void;
  onOpenTabs: () => void;
  onOpenMenu: () => void;
}

export const BottomToolbar: React.FC<BottomToolbarProps> = ({
  canGoBack,
  canGoForward,
  canShare,
  isSplitView,
  tabCount,
  isPrivate,
  isCarLayout = false,
  visible,
  theme,
  t,
  onGoBack,
  onGoForward,
  onShare,
  onToggleSplitView,
  onOpenTabs,
  onOpenMenu,
}) => {
  const toolbarHeight = isCarLayout
    ? BOTTOM_TOOLBAR_CAR_HEIGHT
    : BOTTOM_TOOLBAR_HEIGHT;

  const animatedStyle = useAnimatedStyle(() => ({
    height: withTiming(visible ? toolbarHeight : 0, { duration: 220 }),
    opacity: withTiming(visible ? 1 : 0, { duration: 180 }),
  }));

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
        },
        animatedStyle,
      ]}
    >
      <View style={[styles.row, { height: toolbarHeight }]}>
        <Pressable
          onPress={onGoBack}
          disabled={!canGoBack}
          style={[styles.button, isCarLayout && styles.buttonCar]}
          accessibilityLabel="Back"
        >
          <ChevronLeft
            size={isCarLayout ? 30 : 24}
            color={canGoBack ? theme.text : theme.textSecondary}
            style={{ opacity: canGoBack ? 1 : 0.35 }}
          />
        </Pressable>

        <Pressable
          onPress={onGoForward}
          disabled={!canGoForward}
          style={[styles.button, isCarLayout && styles.buttonCar]}
          accessibilityLabel="Forward"
        >
          <ChevronRight
            size={isCarLayout ? 30 : 24}
            color={canGoForward ? theme.text : theme.textSecondary}
            style={{ opacity: canGoForward ? 1 : 0.35 }}
          />
        </Pressable>

        <Pressable
          onPress={onShare}
          disabled={!canShare}
          style={[styles.button, isCarLayout && styles.buttonCar]}
          accessibilityLabel={t.share}
        >
          <Share2
            size={isCarLayout ? 24 : 20}
            color={canShare ? theme.text : theme.textSecondary}
            style={{ opacity: canShare ? 1 : 0.35 }}
          />
        </Pressable>

        <Pressable
          onPress={onToggleSplitView}
          style={[
            styles.button,
            isCarLayout && styles.buttonCar,
            isSplitView && { backgroundColor: theme.accentSoft },
          ]}
          accessibilityLabel={isSplitView ? t.exitSplitView : t.splitView}
          accessibilityState={{ selected: isSplitView }}
        >
          <Columns2
            size={isCarLayout ? 26 : 22}
            color={isSplitView ? theme.accent : theme.text}
          />
        </Pressable>

        <Pressable
          onPress={onOpenTabs}
          style={[styles.button, isCarLayout && styles.buttonCar]}
          accessibilityLabel={isPrivate ? t.privateTabs : t.normalTabs}
        >
          <View
            style={[
              styles.tabBadge,
              isCarLayout && styles.tabBadgeCar,
              {
                borderColor: isPrivate ? theme.accent : theme.text,
                backgroundColor: isPrivate ? theme.accentSoft : 'transparent',
              },
            ]}
          >
            <Text
              style={[
                styles.tabBadgeText,
                isCarLayout && styles.tabBadgeTextCar,
                { color: isPrivate ? theme.accent : theme.text },
              ]}
            >
              {tabCount > 99 ? '99+' : String(tabCount)}
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={onOpenMenu}
          style={[styles.button, isCarLayout && styles.buttonCar]}
          accessibilityLabel={t.bookmarks}
        >
          <Menu size={isCarLayout ? 26 : 22} color={theme.text} />
        </Pressable>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderTopWidth: StyleSheet.hairlineWidth,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: BOTTOM_TOOLBAR_HEIGHT,
    paddingHorizontal: 8,
  },
  button: {
    width: 48,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  buttonCar: {
    width: 68,
    height: 54,
    borderRadius: 14,
  },
  tabBadge: {
    minWidth: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.8,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadgeCar: {
    minWidth: 30,
    height: 30,
    borderRadius: 9,
    borderWidth: 2,
    paddingHorizontal: 7,
  },
  tabBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  tabBadgeTextCar: {
    fontSize: 14,
  },
});
