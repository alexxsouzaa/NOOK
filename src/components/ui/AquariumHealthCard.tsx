import { View, StyleProp, ViewStyle, StyleSheet } from 'react-native';
import { ArrowRightUp } from 'reicon-react-native';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card';
import { Badge, type BadgeVariant } from './Badge';
import { Progress } from './Progress';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import type { ColorTheme } from '../../theme';
import { spacing } from '../../theme';

export interface AquariumHealthCardProps {
  /** 0–100; null = sem medições. */
  score: number | null;
  /** Estado do card: dirige o chip "No ideal/Atenção/Sem dados", a cor do número e da barra. */
  status?: 'ok' | 'attention' | 'empty';
  /** Linha de contexto sob o número (ex.: "2 fora do ideal"). */
  detail?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

type HealthStatus = NonNullable<AquariumHealthCardProps['status']>;

const STATUS_META: Record<
  HealthStatus,
  {
    badge: BadgeVariant;
    numberColor: (colors: ColorTheme) => string;
    indicatorColor: (colors: ColorTheme) => string;
    label: string;
  }
> = {
  ok: {
    badge: 'success',
    numberColor: (colors) => colors.textPrimary,
    indicatorColor: (colors) => colors.success,
    label: 'No ideal',
  },
  attention: {
    badge: 'danger',
    numberColor: (colors) => colors.danger,
    indicatorColor: (colors) => colors.danger,
    label: 'Atenção',
  },
  empty: {
    badge: 'neutral',
    numberColor: (colors) => colors.textMuted,
    indicatorColor: (colors) => colors.textMuted,
    label: 'Sem dados',
  },
};

export function AquariumHealthCard({
  score,
  status = 'empty',
  detail,
  onPress,
  style,
}: AquariumHealthCardProps) {
  const { colors } = useTheme();
  const meta = STATUS_META[status];
  const noData = score === null;
  const displayScore = noData ? 0 : score;
  const a11yLabel = noData
    ? `Saúde do aquário: sem dados. ${detail ?? ''}`
    : `Saúde do aquário: ${displayScore} de 100. ${meta.label}. ${detail ?? ''}`;

  const content = (
    <>
      <CardHeader style={styles.header}>
        <View style={styles.headerLeft}>
          <CardTitle>Saúde do Aquário</CardTitle>
          <Badge variant={meta.badge} size="sm">
            {meta.label}
          </Badge>
        </View>

        {onPress ? (
          <View
            style={[styles.arrowBubble, { backgroundColor: colors.textPrimary }]}
            pointerEvents="none"
          >
            <ArrowRightUp size={16} color={colors.background} />
          </View>
        ) : null}
      </CardHeader>

      <CardContent gap={spacing[1]}>
        <Text variant="mono" style={[styles.score, { color: meta.numberColor(colors) }]}>
          {noData ? '--' : `${displayScore}`}
          <Text variant="mono" style={[styles.percent, { color: colors.textMuted }]}>
            %
          </Text>
        </Text>
        {detail ? <CardDescription>{detail}</CardDescription> : null}
      </CardContent>

      <CardFooter>
        <Progress value={displayScore} max={100} color={meta.indicatorColor(colors)} />
      </CardFooter>
    </>
  );

  return (
    <Card
      onPress={onPress}
      gap={spacing[3]}
      style={style}
      accessibilityLabel={onPress ? a11yLabel : undefined}
    >
      {content}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[4],
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    flexShrink: 1,
  },
  arrowBubble: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999,
  },
  score: {
    fontSize: 40,
    fontWeight: '900',
    lineHeight: 44,
    letterSpacing: -0.75,
  },
  percent: {
    fontSize: 18,
    fontWeight: '500',
    lineHeight: 22,
  },
});
