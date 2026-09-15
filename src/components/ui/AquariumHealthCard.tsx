import React, { useMemo } from 'react';
import { View, StyleProp, ViewStyle, StyleSheet } from 'react-native';
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from './Card';
import { Text } from './Text';
import { Skeleton } from './Skeleton';
import { RadialChart } from '../charts/radial-chart';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { StabilityLevel, StabilitySummary } from '../../utils/aquariumTrends';

export interface AquariumHealthCardProps {
  /** 0–100; null = sem medições. */
  score: number | null;
  /** Estado do card: usado na descrição de acessibilidade. */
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

const STATUS_META: Record<HealthStatus, { label: string }> = {
  ok: { label: 'No ideal' },
  attention: { label: 'Requer atenção' },
  empty: { label: 'Sem medições' },
};

const CHART_SIZE = 148;

/** Máximo do anel "Novos dados": 1 medição por dia na janela de 2 semanas. */
const RECENT_MAX = 14;

interface MetricRow {
  key: string;
  value: string;
  label: string;
  color: string;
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

  // Cor do anel/ponto de "saúde": segue o status real do card.
  const statusColor =
    status === 'ok' ? colors.success : status === 'attention' ? colors.warning : colors.neutral;

  const stabilityLevel: StabilityLevel = stability?.level ?? 'empty';
  const hasRecent = recentCount != null;

  // As três medidas alimentam tanto as linhas da lista quanto os três anéis
  // do gráfico — "saúde" volta a fazer parte da lista, sem duplicar o valor
  // como texto central do anel.
  const rows = useMemo<MetricRow[]>(
    () => [
      {
        key: 'saude',
        value: noData ? '—' : `${displayScore}%`,
        label: 'de saúde',
        color: statusColor,
        chartValue: displayScore,
        max: 100,
      },
      {
        key: 'novos-dados',
        value: hasRecent ? `${recentCount}` : '—',
        label: hasRecent
          ? recentCount === 1
            ? 'medição recente'
            : 'medições recentes'
          : 'sem medições recentes',
        color: colors.info,
        chartValue: hasRecent ? recentCount! : 0,
        max: RECENT_MAX,
      },
      {
        key: 'estabilidade',
        value: stabilityLevel === 'empty' ? '—' : `${stability?.score ?? 0}%`,
        label: stability?.label ?? 'Sem histórico de estabilidade',
        color: colors.warning,
        chartValue: stability?.score ?? 0,
        max: 100,
      },
    ],
    [
      colors,
      displayScore,
      hasRecent,
      noData,
      recentCount,
      stability?.label,
      stability?.score,
      stabilityLevel,
      statusColor,
    ]
  );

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
      <Card style={[styles.hero, { borderColor: colors.border }, style]}>
        <CardHeader>
          <Skeleton width="40%" height={11} borderRadius={4} />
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
      <Card style={[styles.hero, { borderColor: colors.border }, style]}>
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
      style={[styles.hero, { borderColor: colors.border }, style]}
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
              <Text style={[styles.paramValue, { color: colors.textPrimary }]}>{row.value}</Text>
              <Text
                variant="caption"
                color={colors.textMuted}
                numberOfLines={2}
                style={styles.paramLabel}
              >
                {row.label}
              </Text>
            </View>
          ))}
        </View>

        <RadialChart
          data={chartData}
          maxValue={100}
          radius={CHART_SIZE / 2 - 8}
          barWidth={8}
          gap={4}
          enableGesture={false}
          animate={!reduced}
          style={styles.chart}
        >
          <RadialChart.Tracks color={colors.border} opacity={1} />
          <RadialChart.Bars cap="round" />
        </RadialChart>
      </CardContent>

      {detail ? (
        <CardFooter>
          <CardDescription style={styles.detail}>{detail}</CardDescription>
        </CardFooter>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  hero: {
    padding: spacing[4],
    borderRadius: 32,
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    marginTop: 8,
  },
  chart: {
    width: CHART_SIZE,
    height: CHART_SIZE,
  },
  infoColumn: {
    flex: 1,
    gap: spacing[2.5],
  },
  paramRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1.5],
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  paramValue: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 20,
    letterSpacing: -0.3,
  },
  paramLabel: {
    flexShrink: 1,
  },
  detail: {
    marginTop: spacing[2],
  },
});
