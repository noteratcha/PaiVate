import React, { useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { ThemePalette } from '../types';
import { clampSplitRatio } from '../utils/splitRatio';

interface SplitDividerProps {
  /** true = panes side by side (vertical bar, drag left/right). */
  isHorizontal: boolean;
  /** Width (side by side) or height (stacked) of the split container. */
  containerSize: number;
  /** Fraction of the container given to the primary pane. */
  ratio: number;
  /** true when the primary pane sits after the divider (swapped sides). */
  inverted: boolean;
  isCarLayout: boolean;
  theme: ThemePalette;
  accessibilityLabel: string;
  /** Called continuously while dragging. */
  onRatioChange: (ratio: number) => void;
  /** Called once when the drag ends (persist here). */
  onRatioCommit: (ratio: number) => void;
}

export const SplitDivider: React.FC<SplitDividerProps> = (props) => {
  const { isHorizontal, isCarLayout, theme, accessibilityLabel } = props;
  const [isDragging, setIsDragging] = useState(false);

  // PanResponder is created once; read the latest props through a ref.
  const propsRef = useRef(props);
  propsRef.current = props;
  const startRatioRef = useRef(props.ratio);
  const latestRatioRef = useRef(props.ratio);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        startRatioRef.current = propsRef.current.ratio;
        latestRatioRef.current = propsRef.current.ratio;
        setIsDragging(true);
        void Haptics.selectionAsync();
      },
      onPanResponderMove: (_event, gesture) => {
        const p = propsRef.current;
        if (p.containerSize <= 0) return;
        const delta =
          ((p.isHorizontal ? gesture.dx : gesture.dy) / p.containerSize) *
          (p.inverted ? -1 : 1);
        const next = clampSplitRatio(startRatioRef.current + delta);
        if (next === latestRatioRef.current) return;
        latestRatioRef.current = next;
        p.onRatioChange(next);
      },
      onPanResponderRelease: () => {
        setIsDragging(false);
        propsRef.current.onRatioCommit(latestRatioRef.current);
      },
      onPanResponderTerminate: () => {
        setIsDragging(false);
        propsRef.current.onRatioCommit(latestRatioRef.current);
      },
    })
  ).current;

  const thickness = isCarLayout ? 22 : 14;
  const gripLong = isCarLayout ? 60 : 44;
  const gripShort = isCarLayout ? 6 : 5;

  return (
    <View
      {...panResponder.panHandlers}
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      hitSlop={isHorizontal ? { left: 8, right: 8 } : { top: 8, bottom: 8 }}
      style={[
        styles.bar,
        isHorizontal
          ? { width: thickness, borderLeftWidth: 1, borderRightWidth: 1 }
          : { height: thickness, borderTopWidth: 1, borderBottomWidth: 1 },
        {
          backgroundColor: isDragging ? theme.accentSoft : theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View
        style={[
          styles.grip,
          isHorizontal
            ? { width: gripShort, height: gripLong }
            : { width: gripLong, height: gripShort },
          {
            backgroundColor: isDragging ? theme.accent : theme.textSecondary,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  grip: {
    borderRadius: 999,
    opacity: 0.9,
  },
});
