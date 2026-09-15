import React, { useMemo } from 'react';
import { View, StyleProp, ViewStyle, StyleSheet } from 'react-native';
import { Card, CardContent, CardDescription, CardHeader } from './Card';
import { Text } from './Text';
import { Skeleton } from './Skeleton';
import { RadialChart } from '../charts/radial-chart';
import { useTheme } from '../../theme/ThemeContext';
import type { ColorTheme } from '../../theme';
import { spacing } from '../../theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { StabilityLevel, StabilitySummary } from '../../utils/aquariumTrends';

export interface AquariumHealthCardProps {
  /** 0–100; null = sem medições. */
  score: number | null;
  /** Estado do card: dirige a cor da barra e do valor de saúde. */
  status?: 'ok' | 'attention' | 'empty';
  /** Linha de contexto (ex.: "Tudo sob controle — siga monitorando"). */
  detail?: string;
  /** Número de medições registradas nas últimas 2 semanas; null = sem dados. */
  recentCount?: number | null;
  /** Resumo de estabilidade derivado do histórico de medições. */
  stability?: StabilitySummary;
  /** Exibe skeletons enquanto os dados de medições carregam. */
  isLoading?: boolean;
  /** Exibe mensagem de erro quando a consulta de medições falha. */
  isError?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

type HealthStatus = NonNullable<AquariumHealthCardProps['status']>;

const STATUS_META: Record<
  HealthStatus,
  {
    label: string;
    indicatorColor: (colors: ColorTheme) => string;
  }
> = {
  ok: {
    label: 'No ideal',
    indicatorColor: (colors) => colors.success,
  },
  attention: {
    label: 'Requer atenção',
    indicatorColor: (colors) => colors.danger,
  },
  empty: {
    label: 'Sem medições',
    indicatorColor: (colors) => colors.textMuted,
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

interface MetricRow {
  key: string;
  value: string;
  label: string;
  color: string;
  /** Valor numérico usado na barra do gráfico (0–max). */
  chartValue: number;
  max: number;
}

export function AquariumHealthCard({
  score,
  status = 'empty',
  detail,
  recentCount,
  stability,
  isLoading = false,
  isError = false,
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
  const hasRecent = recentCount != null;

  const rows = useMemo<MetricRow[]>(() => {
    const healthColor = meta.indicatorColor(colors);
    return [
      {
        key: 'saude',
        value: noData ? '--' : `${displayScore}%`,
        label: 'de saúde',
        color: healthColor,
        chartValue: displayScore,
        max: 100,
      },
      {
        key: 'novos-dados',
        value: hasRecent ? `${recentCount}` : '—',
        label: hasRecent ? (recentCount === 1 ? 'medição' : 'medições') : 'medições',
        color: colors.info,
        chartValue: hasRecent ? recentCount : 0,
        max: RECENT_MAX,
      },
      {
        key: 'estabilidade',
        value: stabilityLevel === 'empty' ? '—' : `${stability?.score ?? 0}%`,
        label: 'de estabilidade',
        color: stabilityMeta.color(colors),
        chartValue: stability?.score ?? 0,
        max: 100,
      },
    ];
  }, [
    colors,
    displayScore,
    hasRecent,
    meta,
    noData,
    recentCount,
    stability?.score,
    stabilityLevel,
    stabilityMeta,
  ]);

  const chartData = useMemo(
    () =>
      rows.map((row) => ({
        label: row.key,
        value: row.chartValue,
        max: row.max,
        color: row.color,
      })),
    [rows]
  );

  const a11yLabel = [
    `Saúde do aquário: ${meta.label}`,
    noData ? 'sem medições' : `${displayScore} de 100`,
    `Novos dados: ${hasRecent ? `${recentCount} ${recentCount === 1 ? 'medição' : 'medições'}` : 'sem medições'}`,
    `Estabilidade: ${stability?.label ?? 'Sem histórico'}`,
    detail ?? '',
  ]
    .filter(Boolean)
    .join('. ');

  if (isLoading) {
    return (
      <Card gap={spacing[3]} style={[styles.hero, { borderColor: colors.borderStrong }, style]}>
        <CardHeader>
          <Skeleton width="45%" height={11} borderRadius={4} />
        </CardHeader>
        <CardContent style={styles.heroRow}>
          <View style={styles.infoColumn}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={styles.paramRow}>
                <Skeleton width={8} height={8} borderRadius={4} />
                <Skeleton width="70%" height={16} borderRadius={4} />
              </View>
            ))}
          </View>
          <Skeleton width={CHART_SIZE} height={CHART_SIZE} borderRadius={CHART_SIZE / 2} />
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card gap={spacing[3]} style={[styles.hero, { borderColor: colors.borderStrong }, style]}>
        <CardHeader>
          <CardDescription style={styles.cardLabel}>Saúde do Aquário</CardDescription>
        </CardHeader>
        <CardDescription>Não foi possível carregar os dados de saúde.</CardDescription>
      </Card>
    );
  }

  return (
    <Card
      onPress={onPress}
      gap={spacing[3]}
      style={[styles.hero, { borderColor: colors.borderStrong }, style]}
      accessibilityLabel={onPress ? a11yLabel : undefined}
    >
      <CardHeader>
        <CardDescription style={styles.cardLabel}>Saúde do Aquário</CardDescription>
      </CardHeader>
      <CardContent style={styles.heroRow}>
        <View style={styles.infoColumn}>
          {rows.map((row) => (
            <View key={row.key} style={styles.paramRow}>
              <View style={[styles.dot, { backgroundColor: row.color }]} />
              <Text style={[styles.paramValue, { color: row.color }]}>{row.value}</Text>
              <Text
                variant="caption"
                color={colors.textMuted}
                numberOfLines={1}
                style={styles.paramLabel}
              >
                {row.label}
              </Text>
            </View>
          ))}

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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  paramValue: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 20,
    letterSpacing: -0.3,
  },
  paramLabel: {
    flexShrink: 1,
  },
  detail: {
    marginTop: spacing[1],
  },
  chart: {
    width: CHART_SIZE,
    height: CHART_SIZE,
  },
});
