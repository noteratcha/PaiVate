import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { House, Menu } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';

export const BOTTOM_TOOLBAR_HEIGHT = 54;
export const BOTTOM_TOOLBAR_CAR_HEIGHT = 66;

interface BottomToolbarProps {
  /** True while the Speed Dial (video apps) is on screen. */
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
  const toolbarHeight = isCarLayout
    ? BOTTOM_TOOLBAR_CAR_HEIGHT
    : BOTTOM_TOOLBAR_HEIGHT;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: withTiming(visible ? 0 : toolbarHeight, { duration: 220 }) },
    ],
    opacity: withTiming(visible ? 1 : 0, { duration: 180 }),
  }));

  const iconSize = isCarLayout ? 25 : 21;
  const renderLabel = (text: string, active: boolean) => (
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
    );

  const buttonStyle = (active: boolean) =>
    ({ pressed }: { pressed: boolean }) => [
      styles.button,
      isCarLayout && styles.buttonCar,
      active && { backgroundColor: theme.accentSoft },
      pressed && !active && { backgroundColor: theme.surfaceSecondary },
    ];

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
      style={[
        styles.container,
        {
          height: toolbarHeight,
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
        },
        animatedStyle,
      ]}
    >
      <View style={[styles.row, { height: toolbarHeight }]}>
        <Pressable
          onPress={onGoHome}
          style={buttonStyle(isHome)}
          accessibilityRole="button"
          accessibilityLabel={t.toolbarHome}
          accessibilityState={{ selected: isHome }}
        >
          <House size={iconSize} color={isHome ? theme.accent : theme.text} />
          {renderLabel(t.toolbarHome, isHome)}
        </Pressable>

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
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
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
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  labelCar: {
    fontSize: 14.5,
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
