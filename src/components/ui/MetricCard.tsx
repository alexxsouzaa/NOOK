import React from 'react';
import { View, StyleSheet, Text as RNText } from 'react-native';
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from './Card';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';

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
    <Card gap={spacing[0.5]}>
      <CardHeader>
        <CardDescription style={styles.label}>{label}</CardDescription>
      </CardHeader>

      <CardContent style={styles.valueRow}>
        <RNText style={[styles.value, { color: colors.textPrimary, fontFamily: monoFont }]}>
          {value}
        </RNText>
        {unit ? <RNText style={[styles.unit, { color: colors.textMuted }]}>{unit}</RNText> : null}
      </CardContent>

      <CardFooter style={styles.footer}>
        {change ? (
          <RNText style={[styles.change, { color: trendColor }]}>{change}</RNText>
        ) : badge ? (
          <View style={styles.badgeWrap}>{badge}</View>
        ) : null}
      </CardFooter>
    </Card>
  );
}

const monoFont = 'GeistMono';

const styles = StyleSheet.create({
  label: {
    fontSize: 12,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing[1],
  },
  value: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '500',
  },
  unit: {
    fontSize: 13,
    marginLeft: spacing[0.5],
  },
  footer: {
    marginTop: spacing[1.5],
  },
  change: {
    fontSize: 12,
  },
  badgeWrap: {
    alignSelf: 'flex-start',
  },
});
