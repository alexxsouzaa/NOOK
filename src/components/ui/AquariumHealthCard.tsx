import React, { useMemo } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { RadialChart } from '../charts/radial-chart';
import { AquariumStatusCard } from './AquariumStatusCard';
import { useTheme } from '../../theme/ThemeContext';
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

const CHART_SIZE = 116;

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

  const stabilityLevel: StabilityLevel = stability?.level ?? 'empty';
  const hasRecent = recentCount != null;

  // As três medidas alimentam tanto as linhas da lista quanto os três anéis
  // do gráfico — "saúde" volta a fazer parte da lista, sem duplicar o valor
  // como texto central do anel. Tons neutros fixos por métrica (branco/cinza),
  // que não mudam conforme o estado.
  const rows = useMemo<MetricRow[]>(
    () => [
      {
        key: 'saude',
        value: noData ? '—' : `${displayScore}%`,
        label: 'de saúde',
        color: colors.textPrimary,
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
        color: colors.textSecondary,
        chartValue: hasRecent ? recentCount! : 0,
        max: RECENT_MAX,
      },
      {
        key: 'estabilidade',
        value: stabilityLevel === 'empty' ? '—' : `${stability?.score ?? 0}%`,
        label: stability?.label ?? 'Sem histórico de estabilidade',
        color: colors.neutral,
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

  const visual = (
    <RadialChart
      data={chartData}
      maxValue={100}
      radius={CHART_SIZE / 2 - 8}
      barWidth={8}
      gap={6}
      enableGesture={false}
      animate={!reduced}
      style={{ width: CHART_SIZE, height: CHART_SIZE }}
    >
      <RadialChart.Tracks color={colors.border} opacity={1} />
      <RadialChart.Bars cap="round" />
    </RadialChart>
  );

  return (
    <AquariumStatusCard
      title="Saúde do Aquário"
      metrics={rows}
      visual={visual}
      visualSize={CHART_SIZE}
      detail={detail}
      isLoading={isLoading}
      isError={isError}
      errorMessage="Não foi possível carregar os dados de saúde."
      onPress={onPress}
      accessibilityLabel={a11yLabel}
      style={style}
    />
  );
}
