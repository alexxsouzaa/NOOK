import React, { useEffect, useMemo } from 'react';
import { View, StyleProp, ViewStyle, Animated as RNAnimated, Easing } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';

interface ScoreRingProps {
  size?: number;
  strokeWidth?: number;
  value: number;
  color?: string;
  /** Cor do anel de fundo (padrão: surfaceSecondary). */
  trackColor?: string;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const AnimatedCircle = RNAnimated.createAnimatedComponent(Circle);

export function ScoreRing({
  size = 72,
  strokeWidth = 4,
  value,
  color,
  trackColor,
  children,
  style,
  accessibilityLabel,
}: ScoreRingProps) {
  const { colors } = useTheme();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = useMemo(() => new RNAnimated.Value(0), []);
  const chartColor = color || colors.primary;
  const bgTrackColor = trackColor || colors.surfaceSecondary;

  useEffect(() => {
    progress.setValue(0);
    RNAnimated.timing(progress, {
      toValue: Math.min(Math.max(value, 0), 100),
      duration: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [value, progress]);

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
