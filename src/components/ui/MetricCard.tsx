import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { radius } from '../../theme';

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
    trend === 'up' ? colors.danger : trend === 'down' ? colors.success : colors.textMuted;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surfaceElevated, borderColor: colors.cardBorder },
      ]}
    >
      <Text variant="caption" color={colors.textMuted}>
        {label}
      </Text>
      <View style={styles.valueRow}>
        <Text variant="mono" color={colors.textPrimary} style={{ fontSize: 20, lineHeight: 24 }}>
          {value}
        </Text>
        {unit ? (
          <Text variant="bodySmall" color={colors.textMuted} style={{ marginLeft: 2 }}>
            {unit}
          </Text>
        ) : null}
      </View>
      {change ? (
        <Text variant="caption" color={trendColor} style={{ marginTop: 6 }}>
          {change}
        </Text>
      ) : badge ? (
        <View style={{ marginTop: 8, alignSelf: 'flex-start' }}>{badge}</View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: 16,
    gap: 2,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
});
