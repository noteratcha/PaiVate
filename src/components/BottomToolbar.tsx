import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { Columns2, LayoutGrid, Menu } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';

export const BOTTOM_TOOLBAR_HEIGHT = 54;
export const BOTTOM_TOOLBAR_CAR_HEIGHT = 66;

interface BottomToolbarProps {
  isSplitView: boolean;
  tabCount: number;
  isPrivate: boolean;
  isCarLayout?: boolean;
  /** Narrow column (Split Screen): buttons share the width evenly. */
  compact?: boolean;
  visible: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onToggleSplitView: () => void;
  onOpenSplitPicker?: () => void;
  onOpenTabs: () => void;
  onOpenMenu: () => void;
}

export const BottomToolbar: React.FC<BottomToolbarProps> = ({
  isSplitView,
  tabCount,
  isPrivate,
  isCarLayout = false,
  compact = false,
  visible,
  theme,
  t,
  onToggleSplitView,
  onOpenSplitPicker,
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
      <View
        style={[
          styles.row,
          compact && styles.rowCompact,
          { height: toolbarHeight },
        ]}
      >
        <Pressable
          onPress={onToggleSplitView}
          style={[
            styles.button,
            isCarLayout && styles.buttonCar,
            compact && styles.buttonCompact,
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

        {isSplitView && onOpenSplitPicker ? (
          <Pressable
            onPress={onOpenSplitPicker}
            style={[
              styles.button,
              isCarLayout && styles.buttonCar,
              compact && styles.buttonCompact,
            ]}
            accessibilityLabel={t.chooseSplitApp}
          >
            <LayoutGrid size={isCarLayout ? 26 : 21} color={theme.accent} />
          </Pressable>
        ) : null}

        <Pressable
          onPress={onOpenTabs}
          style={[
            styles.button,
            isCarLayout && styles.buttonCar,
            compact && styles.buttonCompact,
          ]}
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
          style={[
            styles.button,
            isCarLayout && styles.buttonCar,
            compact && styles.buttonCompact,
          ]}
          accessibilityLabel={t.menu}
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
  rowCompact: {
    paddingHorizontal: 4,
    gap: 2,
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
  buttonCompact: {
    width: undefined,
    flex: 1,
    minWidth: 0,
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
