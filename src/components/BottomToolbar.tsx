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

  const iconSize = isCarLayout ? 25 : 21;
  // Labels make the 3–4 buttons self-explanatory; the narrow Split column
  // (compact) keeps icons only so nothing truncates.
  const showLabels = !compact;

  const renderLabel = (text: string, active: boolean) =>
    showLabels ? (
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          isCarLayout && styles.labelCar,
          { color: active ? theme.accent : theme.textSecondary },
        ]}
      >
        {text}
      </Text>
    ) : null;

  const buttonStyle = (active: boolean) =>
    ({ pressed }: { pressed: boolean }) => [
      styles.button,
      isCarLayout && styles.buttonCar,
      compact && styles.buttonCompact,
      active && { backgroundColor: theme.accentSoft },
      pressed && !active && { backgroundColor: theme.surfaceSecondary },
    ];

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
          style={buttonStyle(isSplitView)}
          accessibilityRole="button"
          accessibilityLabel={isSplitView ? t.exitSplitView : t.splitView}
          accessibilityState={{ selected: isSplitView }}
        >
          <Columns2
            size={iconSize}
            color={isSplitView ? theme.accent : theme.text}
          />
          {renderLabel(t.toolbarSplit, isSplitView)}
        </Pressable>

        {isSplitView && onOpenSplitPicker ? (
          <Pressable
            onPress={onOpenSplitPicker}
            style={buttonStyle(false)}
            accessibilityRole="button"
            accessibilityLabel={t.chooseSplitApp}
          >
            <LayoutGrid size={iconSize} color={theme.text} />
            {renderLabel(t.toolbarApps, false)}
          </Pressable>
        ) : null}

        <Pressable
          onPress={onOpenTabs}
          style={buttonStyle(false)}
          accessibilityRole="button"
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
          {renderLabel(t.toolbarTabs, false)}
        </Pressable>

        <Pressable
          onPress={onOpenMenu}
          style={buttonStyle(false)}
          accessibilityRole="button"
          accessibilityLabel={t.menu}
        >
          <Menu size={iconSize} color={theme.text} />
          {renderLabel(t.menu, false)}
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
    minWidth: 64,
    height: 46,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: 14,
  },
  buttonCar: {
    minWidth: 88,
    height: 58,
    borderRadius: 16,
  },
  label: {
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  labelCar: {
    fontSize: 13,
  },
  buttonCompact: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 0,
  },
  tabBadge: {
    minWidth: 22,
    height: 22,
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
