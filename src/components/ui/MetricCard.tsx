import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';

interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  change?: string;
  trend?: 'up' | 'down' | 'stable';
  badge?: React.ReactNode;
}

export function MetricCard({ label, value, unit, change, trend, badge }: MetricCardProps) {
  const { colors } = useTheme();
  const trendColor =
    trend === 'up' ? colors.success : trend === 'down' ? colors.danger : colors.textMuted;

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text variant="microCaps" color={colors.textFaint}>
        {label}
      </Text>
      <View style={styles.valueRow}>
        <Text variant="h2" color={colors.textPrimary}>
          {value}
        </Text>
        {unit ? (
          <Text variant="caption" color={colors.textFaint}>
            {unit}
          </Text>
        ) : null}
      </View>
      {change ? (
        <Text variant="caption" color={trendColor}>
          {change}
        </Text>
      ) : badge ? (
        <View style={{ marginTop: 8 }}>{badge}</View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
});
