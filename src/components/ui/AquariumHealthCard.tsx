import { View, StyleProp, ViewStyle, StyleSheet } from 'react-native';
import { Card, CardContent, CardDescription, CardHeader } from './Card';
import { Text } from './Text';
import { RadialChart } from '../charts/radial-chart';
import { useTheme } from '../../theme/ThemeContext';
import type { ColorTheme } from '../../theme';
import { spacing } from '../../theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { StabilityLevel, StabilitySummary } from '../../utils/aquariumTrends';

export interface AquariumHealthCardProps {
  /** 0–100; null = sem medições. */
  score: number | null;
  /** Estado do card: dirige a cor do anel, do percentual e do status. */
  status?: 'ok' | 'attention' | 'empty';
  /** Linha de contexto (ex.: "Tudo sob controle — siga monitorando"). */
  detail?: string;
  /** Número de medições registradas nas últimas 2 semanas; null = sem dados. */
  recentCount?: number | null;
  /** Resumo de estabilidade derivado do histórico de medições. */
  stability?: StabilitySummary;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

type HealthStatus = NonNullable<AquariumHealthCardProps['status']>;

const STATUS_META: Record<
  HealthStatus,
  {
    numberColor: (colors: ColorTheme) => string;
    indicatorColor: (colors: ColorTheme) => string;
    label: string;
  }
> = {
  ok: {
    numberColor: (colors) => colors.textPrimary,
    indicatorColor: (colors) => colors.success,
    label: 'Estável',
  },
  attention: {
    numberColor: (colors) => colors.danger,
    indicatorColor: (colors) => colors.danger,
    label: 'Requer atenção',
  },
  empty: {
    numberColor: (colors) => colors.textMuted,
    indicatorColor: (colors) => colors.textMuted,
    label: 'Sem medições',
  },
};

const STABILITY_META: Record<
  StabilityLevel,
  { color: (colors: ColorTheme) => string; label: string }
> = {
  stable: { color: (colors) => colors.success, label: 'Estável' },
  variation: { color: (colors) => colors.warning, label: 'Variação leve' },
  unstable: { color: (colors) => colors.danger, label: 'Instável' },
  empty: { color: (colors) => colors.textMuted, label: 'Sem histórico' },
};

const CHART_SIZE = 120;

/** Máximo do anel "Novos dados": 1 medição por dia na janela de 2 semanas. */
const RECENT_MAX = 14;

export function AquariumHealthCard({
  score,
  status = 'empty',
  detail,
  recentCount,
  stability,
  onPress,
  style,
}: AquariumHealthCardProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const meta = STATUS_META[status];
  const noData = score === null;
  const displayScore = noData ? 0 : score;

  const stabilityLevel: StabilityLevel = stability?.level ?? 'empty';
  const stabilityMeta = STABILITY_META[stabilityLevel];
  const stabilityLabel = stability?.label ?? stabilityMeta.label;
  const hasRecent = recentCount != null;
  const recentLabel = hasRecent ? `${recentCount} mediç${recentCount === 1 ? 'ão' : 'ões'}` : '—';

  const chartData = [
    {
      label: 'Saúde',
      value: displayScore,
      max: 100,
      color: meta.indicatorColor(colors),
    },
    {
      label: 'Novos dados',
      value: hasRecent ? recentCount : 0,
      max: RECENT_MAX,
      color: colors.info,
    },
    {
      label: 'Estabilidade',
      value: stability?.score ?? 0,
      max: 100,
      color: stabilityMeta.color(colors),
    },
  ];

  const a11yLabel = noData
    ? `Saúde do aquário: sem medições. Novos dados: ${recentLabel}. Estabilidade: ${stabilityLabel}. ${detail ?? ''}`
    : `Saúde do aquário: ${displayScore} de 100. Novos dados: ${recentLabel}. Estabilidade: ${stabilityLabel}. ${detail ?? ''}`;

  const content = (
    <>
      <CardHeader>
        <CardDescription style={styles.cardLabel}>Saúde do Aquário</CardDescription>
      </CardHeader>
      <CardContent style={styles.heroRow}>
        <View style={styles.infoColumn}>
          <View style={styles.paramRow}>
            <Text variant="caption" color={colors.textMuted}>
              Saúde
            </Text>
            <Text style={[styles.paramValue, { color: meta.numberColor(colors) }]}>
              {noData ? '--' : `${displayScore}`}
              {noData ? null : (
                <Text style={[styles.paramSuffix, { color: colors.textMuted }]}>%</Text>
              )}
            </Text>
          </View>

          <View style={styles.paramRow}>
            <Text variant="caption" color={colors.textMuted}>
              Novos dados
            </Text>
            <Text style={[styles.paramValue, { color: colors.textPrimary }]}>
              {hasRecent ? `${recentCount}` : '—'}
              {hasRecent ? (
                <Text style={[styles.paramSuffix, { color: colors.textMuted }]}>
                  {' '}
                  {recentCount === 1 ? 'medição' : 'medições'}
                </Text>
              ) : null}
            </Text>
          </View>

          <View style={styles.paramRow}>
            <Text variant="caption" color={colors.textMuted}>
              Estabilidade
            </Text>
            <Text style={[styles.paramValue, { color: stabilityMeta.color(colors) }]}>
              {stabilityLabel}
            </Text>
          </View>

          {detail ? <CardDescription style={styles.detail}>{detail}</CardDescription> : null}
        </View>

        <RadialChart
          data={chartData}
          maxValue={100}
          radius={CHART_SIZE / 2 - 6}
          barWidth={8}
          gap={6}
          enableGesture={false}
          animate={!reduced}
          style={styles.chart}
        >
          <RadialChart.Tracks color={colors.borderStrong} opacity={1} />
          <RadialChart.Bars cap="round" />
        </RadialChart>
      </CardContent>
    </>
  );

  return (
    <Card
      onPress={onPress}
      gap={spacing[3]}
      style={[styles.hero, { borderColor: colors.borderStrong }, style]}
      accessibilityLabel={onPress ? a11yLabel : undefined}
    >
      {content}
    </Card>
  );
}

const styles = StyleSheet.create({
  hero: {
    padding: spacing[5],
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    paddingBottom: 6,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  infoColumn: {
    flex: 1,
    gap: spacing[3],
  },
  paramRow: {
    gap: spacing[0.5],
  },
  paramValue: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 22,
    letterSpacing: -0.3,
  },
  paramSuffix: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  detail: {
    marginTop: spacing[1],
  },
  chart: {
    width: CHART_SIZE,
    height: CHART_SIZE,
  },
});
