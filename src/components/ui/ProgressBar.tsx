import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface ProgressBarProps {
  value: number; // 0..1
  height?: number;
  color?: string;
  /** Estilo aplicado ao trilho (container externo). */
  style?: StyleProp<ViewStyle>;
}

export function ProgressBar({ value, height = 8, color, style }: ProgressBarProps) {
  const { colors } = useTheme();
  const clamp = Math.max(0, Math.min(1, value));
  return (
    <View
      style={[
        styles.track,
        { height, borderRadius: height / 2, backgroundColor: colors.surfaceSecondary },
        style,
      ]}
    >
      <View
        style={{
          width: `${clamp * 100}%`,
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
    overflow: 'hidden',
    width: '100%',
  },
});
