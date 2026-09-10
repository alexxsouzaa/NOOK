import React from 'react';
import { StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

export interface ProgressProps {
  /** Valor atual (0–max). */
  value?: number;
  /** Valor máximo (padrão 100). */
  max?: number;
  /** Cor da barra de preenchimento (token do tema). */
  color?: string;
  /** Estilo aplicado ao trilho. */
  style?: StyleProp<ViewStyle>;
}

export function Progress({ value = 0, max = 100, color, style }: ProgressProps) {
  const { colors } = useTheme();
  const percent = max > 0 ? Math.max(0, Math.min(100, ((value ?? 0) / max) * 100)) : 0;

  return (
    <View style={[styles.track, { backgroundColor: colors.surfaceSecondary }, style]}>
      <View
        style={[styles.fill, { width: `${percent}%`, backgroundColor: color ?? colors.primary }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 16,
    width: '100%',
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
