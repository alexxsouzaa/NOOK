import { View, ViewStyle, StyleSheet } from 'react-native';
import { Text } from '../ui/Text';
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from '../ui/Card';
import { ArrowUp, ArrowDown } from 'reicon-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme';

export interface StatCardProps {
  title: string;
  value: string | number;
  /** Ex.: "de 100%", "de 10". */
  valueSuffix?: string;
  /** Exibe tendência com seta (verde). */
  trend?: { direction: 'up' | 'down'; label: string };
  /** Texto alternativo quando não há trend numérico. */
  footnote?: string;
  footnoteColor?: string;
  onPress?: () => void;
  style?: ViewStyle;
}

export function StatCard({
  title,
  value,
  valueSuffix,
  trend,
  footnote,
  footnoteColor,
  onPress,
  style,
}: StatCardProps) {
  const { colors } = useTheme();
  const TrendIcon = trend?.direction === 'down' ? ArrowDown : ArrowUp;

  return (
    <View style={[styles.container, style]}>
      <Card
        onPress={onPress}
        gap={spacing[1]}
        style={[styles.card, { borderColor: colors.border, borderRadius: radius.card }]}
        accessibilityLabel={`${title}: ${value}${valueSuffix ? ` ${valueSuffix}` : ''}${footnote ? `. ${footnote}` : ''}`}
      >
        <CardHeader style={[styles.header]}>
          <CardDescription style={styles.cardLabel}>{title}</CardDescription>
        </CardHeader>

        <CardContent style={styles.valueRow}>
          <Text variant="mono" style={[styles.value, { color: colors.textPrimary }]}>
            {value}
          </Text>
          {valueSuffix ? (
            <Text variant="caption" color={colors.textMuted}>
              {valueSuffix}
            </Text>
          ) : null}
        </CardContent>

        <CardFooter style={styles.footer}>
          {trend ? (
            <View style={styles.trendRow}>
              <TrendIcon
                size={12}
                color={trend.direction === 'down' ? colors.textSecondary : colors.success}
              />
              <Text
                variant="caption"
                color={trend.direction === 'down' ? colors.textMuted : colors.success}
              >
                {trend.label}
              </Text>
            </View>
          ) : footnote ? (
            <Text
              variant="caption"
              color={colors.textMuted}
              style={footnoteColor ? { color: footnoteColor } : undefined}
            >
              {footnote}
            </Text>
          ) : null}
        </CardFooter>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    paddingBottom: 6,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing[1],
    marginTop: spacing[0.5],
  },
  value: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 28,
  },
  footer: {
    marginTop: spacing[0.5],
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  },
});
