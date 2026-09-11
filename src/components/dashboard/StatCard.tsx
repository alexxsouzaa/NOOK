import { View, Pressable, Text as RNText, ViewStyle, StyleSheet } from 'react-native';
import { Text } from '../ui/Text';
import { CardContent, CardDescription, CardFooter, CardHeader } from '../ui/Card';
import { ChevronRight, ArrowUp, ArrowDown } from 'reicon-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';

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
    <Pressable
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
        },
        style,
      ]}
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${title}: ${value}${valueSuffix ? ` ${valueSuffix}` : ''}${footnote ? `. ${footnote}` : ''}`}
    >
      <CardHeader style={[styles.header, { gap: spacing[3] }]}>
        <CardDescription style={styles.cardLabel}>{title}</CardDescription>
        {onPress ? <ChevronRight size={16} color={colors.textMuted} /> : null}
      </CardHeader>

      <CardContent style={styles.valueRow}>
        <RNText style={[styles.value, { color: colors.textPrimary, fontFamily: 'GeistMono' }]}>
          {value}
        </RNText>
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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing[1],
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing[4],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing[1],
    marginTop: spacing[0.5],
  },
  value: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 36,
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
