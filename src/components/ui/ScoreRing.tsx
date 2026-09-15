import React, { useEffect, useMemo } from 'react';
import { View, StyleProp, ViewStyle, Animated as RNAnimated } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';
import { motion } from '../../theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface ScoreRingProps {
  size?: number;
  strokeWidth?: number;
  value: number;
  color?: string;
  /** Cor do anel de fundo (padrão: surfaceSecondary). */
  trackColor?: string;
  /** Rotação (graus) do ponto de início da barra em torno do centro.
   *  0 = 3h (padrão), -90 = topo/12h, 90 = 6h. */
  rotation?: number;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const AnimatedCircle = RNAnimated.createAnimatedComponent(Circle);

export function ScoreRing({
  size = 72,
  strokeWidth = 8,
  value,
  color,
  trackColor,
  rotation = -90,
  children,
  style,
  accessibilityLabel,
}: ScoreRingProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = useMemo(() => new RNAnimated.Value(0), []);
  const chartColor = color || colors.primary;
  const bgTrackColor = trackColor || colors.borderStrong;

  useEffect(() => {
    progress.setValue(0);
    if (reduced) {
      progress.setValue(Math.min(Math.max(value, 0), 100));
      return;
    }
    RNAnimated.timing(progress, {
      toValue: Math.min(Math.max(value, 0), 100),
      duration: motion.duration.slower,
      easing: motion.easing.standard,
      useNativeDriver: false,
    }).start();
  }, [value, progress, reduced]);

  const dashOffset = progress.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  return (
    <View
      style={[{ width: size, height: size }, style]}
      accessible={!!accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'progressbar' : undefined}
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={
        accessibilityLabel ? { min: 0, max: 100, now: Math.round(value) } : undefined
      }
    >
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={bgTrackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={chartColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={`rotate(${rotation} ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View
        style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}
      >
        {children}
      </View>
    </View>
  );
}
