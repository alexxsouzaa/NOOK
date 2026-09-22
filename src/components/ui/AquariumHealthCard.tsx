import React, { useMemo } from 'react';
import { View, StyleProp, ViewStyle, StyleSheet } from 'react-native';
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from './Card';
import { Text } from './Text';
import { Skeleton } from './Skeleton';
import { Button } from './Button';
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
  /** Ação ao tocar no card (detalhes do aquário ou nova medição quando vazio). */
  onPress?: () => void;
  /** Ação de "Tentar novamente" no estado de erro. */
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
}

type HealthStatus = NonNullable<AquariumHealthCardProps['status']>;

const STATUS_META: Record<HealthStatus, { label: string }> = {
  ok: { label: 'No ideal' },
  attention: { label: 'Requer atenção' },
  empty: { label: 'Sem medições' },
};

const CHART_SIZE = 116;

/** Máximo do anel "Novos dados": 1 medição por dia na janela de 2 semanas. */
const RECENT_MAX = 14;

export function AquariumHealthCard({
  score,
  status = 'empty',
  detail,
  recentCount,
  stability,
  isLoading = false,
  isError = false,
  onPress,
  onRetry,
  style,
}: AquariumHealthCardProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const meta = STATUS_META[status];
  const noData = score === null;
  const displayScore = noData ? 0 : score;

  const stabilityLevel: StabilityLevel = stability?.level ?? 'empty';
  const hasRecent = recentCount != null;

  const recentText = hasRecent
    ? `${recentCount} ${recentCount === 1 ? 'medição recente' : 'medições recentes'}`
    : 'sem medições recentes';
  const stabilityText =
    stabilityLevel === 'empty' ? '— estabilidade' : `${stability?.score ?? 0}% estabilidade`;
  const secondaryLine = `${recentText} · ${stabilityText}`;

  // As três medidas alimentam os três anéis do gráfico. Tons neutros fixos
  // por métrica (branco/cinza) fazem o gráfico ler como um único conjunto
  // complementar — a hierarquia textual mantém a saúde como protagonista.
  const chartData = useMemo(
    () => [
      {
        label: 'saúde',
        value: displayScore,
        max: 100,
        color: colors.textPrimary,
      },
      {
        label: 'novos-dados',
        value: recentCount ?? 0,
        max: RECENT_MAX,
        color: colors.textSecondary,
      },
      {
        label: 'estabilidade',
        value: stability?.score ?? 0,
        max: 100,
        color: colors.neutral,
      },
    ],
    [colors, displayScore, recentCount, stability?.score]
  );

  const a11yLabel = [
    `Saúde do aquário: ${meta.label}`,
    noData ? 'ainda não avaliado' : `${displayScore}% de saúde geral`,
    recentText,
    stabilityLevel === 'empty' ? 'Sem histórico de estabilidade' : stabilityText,
    detail ?? '',
  ]
    .filter(Boolean)
    .join('. ');

  if (isLoading) {
    return (
      <Card gap={spacing[2]} style={style}>
        <CardHeader>
          <Skeleton width="40%" height={11} borderRadius={4} />
        </CardHeader>
        <CardContent style={styles.heroRow}>
          <View style={styles.infoColumn}>
            <Skeleton width={96} height={44} borderRadius={8} />
            <Skeleton width="55%" height={12} borderRadius={4} />
          </View>
          <Skeleton width={CHART_SIZE} height={CHART_SIZE} borderRadius={CHART_SIZE / 2} />
        </CardContent>
        <Skeleton width="75%" height={12} borderRadius={4} />
      </Card>
    );
  }

  if (isError) {
    return (
      <Card gap={spacing[2]} style={style}>
        <CardHeader>
          <CardDescription style={styles.cardLabel}>Saúde do Aquário</CardDescription>
        </CardHeader>
        <CardDescription>Não foi possível carregar os dados.</CardDescription>
        {onRetry ? (
          <Button
            title="Tentar novamente"
            variant="outline"
            size="sm"
            onPress={onRetry}
            style={styles.retryButton}
          />
        ) : null}
      </Card>
    );
  }

  return (
    <Card
      onPress={onPress}
      gap={spacing[2]}
      style={[{ padding: spacing[4] }, style]}
      accessibilityLabel={onPress ? a11yLabel : undefined}
    >
      <CardHeader>
        <CardDescription style={styles.cardLabel}>Saúde do Aquário</CardDescription>
      </CardHeader>

      <CardContent style={styles.heroRow}>
        <View style={styles.infoColumn}>
          <Text style={styles.score}>{noData ? '—' : `${displayScore}%`}</Text>
          <Text variant="bodySmall" color={colors.textMuted}>
            {noData ? 'Ainda não avaliado' : 'Saúde geral'}
          </Text>
        </View>

        <RadialChart
          data={chartData}
          maxValue={100}
          radius={CHART_SIZE / 2 - 8}
          barWidth={8}
          gap={6}
          enableGesture={false}
          animate={!reduced}
          style={styles.chart}
        >
          <RadialChart.Tracks color={colors.border} opacity={1} />
          <RadialChart.Bars cap="round" />
        </RadialChart>
      </CardContent>

      <Text variant="caption" color={colors.textMuted}>
        {noData ? 'Registre uma medição para acompanhar a saúde do aquário.' : secondaryLine}
      </Text>

      {detail && !noData ? (
        <CardFooter
          style={{
            backgroundColor: colors.surfaceSecondary,
            paddingHorizontal: spacing[4],
            paddingVertical: spacing[2],
            borderRadius: 8,
          }}
        >
          <CardDescription style={styles.detail}>{detail}</CardDescription>
        </CardFooter>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  cardLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  chart: {
    width: CHART_SIZE,
    height: CHART_SIZE,
  },
  infoColumn: {
    flex: 1,
    gap: spacing[1.5],
  },
  score: {
    fontSize: 44,
    fontWeight: '800',
    lineHeight: 48,
    letterSpacing: -1.2,
    fontVariant: ['tabular-nums'],
  },
  retryButton: {
    alignSelf: 'flex-start',
  },
  detail: {
    marginTop: spacing[0.5],
  },
});
