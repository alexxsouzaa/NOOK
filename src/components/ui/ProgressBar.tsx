import React, { useEffect } from 'react';
import { View, StyleProp, ViewStyle, StyleSheet, Animated as RNAnimated } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { motion } from '../../theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface ProgressBarProps {
  value: number; // 0..1
  height?: number;
  color?: string;
  /** Anima o preenchimento de 0 → value na montagem / quando value muda. */
  animated?: boolean;
  /** Estilo aplicado ao trilho (container externo). */
  style?: StyleProp<ViewStyle>;
}

export function ProgressBar({
  value,
  height = 8,
  color,
  animated = false,
  style,
}: ProgressBarProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const clamp = Math.max(0, Math.min(1, value));

  const [progress] = React.useState(() => new RNAnimated.Value(animated ? 0 : clamp));

  useEffect(() => {
    if (!animated) return;
    progress.setValue(0);
    if (reduced) {
      progress.setValue(clamp);
      return;
    }
    RNAnimated.timing(progress, {
      toValue: clamp,
      duration: motion.duration.slower,
      easing: motion.easing.standard,
      useNativeDriver: false,
    }).start();
  }, [animated, clamp, progress, reduced]);

  const fillWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', `${clamp * 100}%`],
  });

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamp * 100) }}
      style={[
        styles.track,
        { height, borderRadius: height / 2, backgroundColor: colors.border },
        style,
      ]}
    >
      <RNAnimated.View
        style={{
          width: fillWidth,
          height,
          borderRadius: height / 2,
          backgroundColor: color || colors.primary,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
});
