import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { House, Menu } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';

export const BOTTOM_TOOLBAR_HEIGHT = 68;
export const BOTTOM_TOOLBAR_CAR_HEIGHT = 80;

interface BottomToolbarProps {
  /** True while the home page is on screen. */
  isHome: boolean;
  tabCount: number;
  isPrivate: boolean;
  isCarLayout?: boolean;
  /** Slides out below the page when false. Floats over the page, so showing
   *  it never moves the content under the user's finger. */
  visible: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onGoHome: () => void;
  onOpenTabs: () => void;
  onOpenMenu: () => void;
}

export const BottomToolbar: React.FC<BottomToolbarProps> = ({
  isHome,
  tabCount,
  isPrivate,
  isCarLayout = false,
  visible,
  theme,
  t,
  onGoHome,
  onOpenTabs,
  onOpenMenu,
}) => {
  const height = isCarLayout
    ? BOTTOM_TOOLBAR_CAR_HEIGHT
    : BOTTOM_TOOLBAR_HEIGHT;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: withTiming(visible ? 0 : height, { duration: 220 }) },
    ],
    opacity: withTiming(visible ? 1 : 0, { duration: 180 }),
  }));

  const iconSize = isCarLayout ? 26 : 23;

  const renderItem = (
    label: string,
    a11yLabel: string,
    active: boolean,
    icon: React.ReactNode,
    onPress: () => void
  ) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      accessibilityState={{ selected: active }}
      style={styles.item}
    >
      {({ pressed }) => (
        <>
          <View
            // New view per state: Android drops the rounded corners when a
            // background is added to a view that had none.
            key={active ? 'active' : pressed ? 'pressed' : 'idle'}
            style={[
              styles.pill,
              isCarLayout && styles.pillCar,
              {
                backgroundColor: active
                  ? theme.accentSoft
                  : pressed
                    ? theme.surfaceSecondary
                    : 'transparent',
              },
            ]}
          >
            {icon}
          </View>
          <Text
            numberOfLines={1}
            style={[
              styles.label,
              isCarLayout && styles.labelCar,
              { color: active ? theme.text : theme.textSecondary },
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
      style={[
        styles.container,
        {
          height,
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
        },
        animatedStyle,
      ]}
    >
      {renderItem(
        t.toolbarHome,
        t.toolbarHome,
        isHome,
        <House size={iconSize} color={isHome ? theme.accent : theme.text} />,
        onGoHome
      )}
      {renderItem(
        t.toolbarTabs,
        `${isPrivate ? t.privateTabs : t.normalTabs} ${tabCount}`,
        false,
        <TabCount count={tabCount} color={isPrivate ? theme.accent : theme.text} />,
        onOpenTabs
      )}
      {renderItem(
        t.menu,
        t.menu,
        false,
        <Menu size={iconSize} color={theme.text} />,
        onOpenMenu
      )}
    </Animated.View>
  );
};

/** Outlined square with the number of open tabs. */
export const TabCount: React.FC<{ count: number; color: string }> = ({
  count,
  color,
}) => (
  <View style={[styles.count, { borderColor: color }]}>
    <Text style={[styles.countText, { color }]} allowFontScaling={false}>
      {count > 99 ? '99+' : String(count)}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  pill: {
    width: 60,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillCar: { width: 72, height: 38, borderRadius: 19 },
  label: { fontSize: 13, lineHeight: 20, fontWeight: '500' },
  labelCar: { fontSize: 15, lineHeight: 23 },
  count: {
    minWidth: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { fontSize: 12, fontWeight: '700' },
});
