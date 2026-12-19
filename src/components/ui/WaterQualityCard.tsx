import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, CardDescription } from './Card';
import { Text } from './Text';
import { ScoreRing } from './ScoreRing';
import { AquariumStatusCard, type AquariumStatusMetric } from './AquariumStatusCard';
import { useTheme } from '../../theme/ThemeContext';
import { evaluateAllParameters } from '../../utils/parameterRules';
import { healthScore } from '../../utils/healthScore';
import type { Measurement, ParameterLimits } from '../../types/measurement';
import type { AquariumType } from '../../types/aquarium';
import { spacing } from '../../theme';

type ParamKey = 'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh' | 'gh' | 'tds';
type MetricColorKey = 'success' | 'warning' | 'danger' | 'neutral';

const PARAM_KEYS: ParamKey[] = [
  'temperature',
  'ph',
  'ammonia',
  'nitrite',
  'nitrate',
  'kh',
  'gh',
  'tds',
];

/** Grupos apresentados como barras de proporção "dentro do ideal" por grupo. */
const GROUP_META: { keys: ParamKey[]; label: string; colorKey: MetricColorKey }[] = [
  { keys: ['temperature', 'ph'], label: 'Temperatura e pH', colorKey: 'success' },
  { keys: ['ammonia', 'nitrite', 'nitrate'], label: 'Ciclo do N', colorKey: 'warning' },
  { keys: ['kh', 'gh'], label: 'Dureza (KH/GH)', colorKey: 'neutral' },
  { keys: ['tds'], label: 'TDS', colorKey: 'danger' },
];

interface WaterMetric {
  label: string;
  value: number;
  max: number;
  colorKey: MetricColorKey;
}

export interface WaterQualityCardProps {
  /** Última medição do aquário (opcional). */
  measurement?: Measurement | null;
  /** Limites efetivos por parâmetro. */
  limits: Record<string, ParameterLimits>;
  aquariumType?: AquariumType;
  aquariumName?: string;
  aquariumVolume?: number;
}

/**
 * Indicador de estado da água do aquário baseado na última medição.
 * Usa o mesmo layout do card de saúde da Home (via AquariumStatusCard),
 * com o anel de pontuação e as barras por grupo de parâmetros.
 * Consome apenas dados de domínio (`evaluateAllParameters` + `limits`),
 * sem regras hardcoded na tela.
 */
export function WaterQualityCard({ measurement, limits, aquariumName }: WaterQualityCardProps) {
  const { colors } = useTheme();

  const { score, status, metrics, count } = useMemo(() => {
    if (!measurement)
      return { score: 0, status: 'Sem dados', metrics: [] as WaterMetric[], count: 0 };
    const statuses = evaluateAllParameters(measurement, limits);
    const has = (k: ParamKey) => measurement[k] !== undefined && measurement[k] !== null;
    const count = PARAM_KEYS.filter(has).length;
    const score = healthScore(measurement, limits) ?? 0;
    const status =
      count === 0 ? 'Sem dados' : score >= 80 ? 'Estável' : score >= 50 ? 'Atenção' : 'Crítico';

    const metrics: WaterMetric[] = GROUP_META.map(({ keys, label, colorKey }) => {
      const measured = keys.filter(has);
      const ok = measured.filter((k) => statuses[k] === 'normal').length;
      return { label, value: ok, max: measured.length, colorKey };
    }).filter((m) => m.max > 0);

    return { score, status, metrics, count };
  }, [measurement, limits]);

  const displayTitle = aquariumName ? `${aquariumName} · Estado` : 'Estado da água';

  if (!measurement) {
    return (
      <Card>
        <CardDescription>
          Realize um teste para ver a interpretação do estado da água.
        </CardDescription>
      </Card>
    );
  }

  // A cor acompanha o estado já classificado pelas regras de negócio;
  // "Sem dados" usa neutro para não sugerir criticidade sem medições.
  const ringColor =
    status === 'Estável'
      ? colors.success
      : status === 'Atenção'
        ? colors.warning
        : status === 'Crítico'
          ? colors.danger
          : colors.neutral;
  const idealCount = metrics.reduce((sum, m) => sum + m.value, 0);
  const measuredCount = metrics.reduce((sum, m) => sum + m.max, 0);
  const detail =
    measuredCount > 0
      ? `${idealCount} de ${measuredCount} parâmetros dentro do ideal`
      : 'Nenhum parâmetro medido nesta medição.';

  const statusMetrics: AquariumStatusMetric[] = metrics.map((m) => ({
    key: m.label,
    value: `${m.value}/${m.max}`,
    label: m.label,
    color: colors[m.colorKey],
    progress: { value: m.value, max: m.max, color: colors[m.colorKey] },
  }));

  const visual = (
    <ScoreRing
      size={116}
      strokeWidth={9}
      value={score}
      color={ringColor}
      trackColor={colors.border}
      accessibilityLabel={`Estado da água: ${status}. Pontuação ${score} de 100.`}
    >
      <View style={styles.ringCenter}>
        <Text style={[styles.score, { color: colors.textPrimary }]}>{score}</Text>
        <Text variant="caption" style={[styles.status, { color: ringColor }]}>
          {status}
        </Text>
      </View>
    </ScoreRing>
  );

  return (
    <AquariumStatusCard
      title={displayTitle}
      trailing={`${count}/${PARAM_KEYS.length}`}
      metrics={statusMetrics}
      visual={visual}
      visualSize={116}
      detail={detail}
    />
  );
}

const styles = StyleSheet.create({
  ringCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: {
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 24,
    letterSpacing: -0.4,
  },
  status: {
    fontWeight: '600',
    marginTop: spacing[0.5],
  },
});
