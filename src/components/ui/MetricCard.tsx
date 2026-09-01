import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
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
          <Text variant="bodySmall" color={colors.textMuted} style={{ marginLeft: spacing[0.5] }}>
            {unit}
          </Text>
        ) : null}
      </View>
      {change ? (
        <Text variant="caption" color={trendColor} style={{ marginTop: spacing[1.5] }}>
          {change}
        </Text>
      ) : badge ? (
        <View style={{ marginTop: spacing[2], alignSelf: 'flex-start' }}>{badge}</View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing[4],
    gap: spacing[0.5],
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing[1],
  },
});
