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
type MetricColorKey = 'success' | 'warning' | 'danger';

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

/** Diâmetro do anel: deixa espaço para os rótulos dos grupos no card. */
const RING_SIZE = 104;

/** Grupos apresentados como porcentagem de parâmetros dentro do ideal. */
const GROUP_META: { keys: ParamKey[]; label: string }[] = [
  { keys: ['temperature', 'ph'], label: 'Temperatura e pH' },
  { keys: ['ammonia', 'nitrite', 'nitrate'], label: 'Ciclo do N' },
  { keys: ['kh', 'gh'], label: 'Dureza (KH/GH)' },
  { keys: ['tds'], label: 'TDS' },
];

interface WaterMetric {
  label: string;
  percent: number;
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
 * com o anel de pontuação geral e a porcentagem de parâmetros dentro do ideal
 * por grupo. Consome apenas dados de domínio (`evaluateAllParameters` +
 * `limits`), sem regras hardcoded na tela.
 */
export function WaterQualityCard({ measurement, limits, aquariumName }: WaterQualityCardProps) {
  const { colors } = useTheme();

  const { score, status, metrics, count, idealCount, measuredCount } = useMemo(() => {
    if (!measurement) {
      return {
        score: 0,
        status: 'Sem dados',
        metrics: [] as WaterMetric[],
        count: 0,
        idealCount: 0,
        measuredCount: 0,
      };
    }

    const statuses = evaluateAllParameters(measurement, limits);
    const has = (k: ParamKey) => measurement[k] !== undefined && measurement[k] !== null;
    const count = PARAM_KEYS.filter(has).length;
    const score = healthScore(measurement, limits) ?? 0;
    const status =
      count === 0 ? 'Sem dados' : score >= 80 ? 'Estável' : score >= 50 ? 'Atenção' : 'Crítico';

    const metrics: WaterMetric[] = [];
    let idealCount = 0;
    let measuredCount = 0;

    for (const { keys, label } of GROUP_META) {
      const measured = keys.filter(has);
      if (measured.length === 0) continue;

      const ok = measured.filter((k) => statuses[k] === 'normal').length;
      idealCount += ok;
      measuredCount += measured.length;

      // A porcentagem é a informação de estado; a cor apenas a reforça.
      const percent = Math.round((ok / measured.length) * 100);
      metrics.push({
        label,
        percent,
        colorKey: percent === 100 ? 'success' : percent === 0 ? 'danger' : 'warning',
      });
    }

    return { score, status, metrics, count, idealCount, measuredCount };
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

  const detail =
    measuredCount > 0
      ? `${idealCount} de ${measuredCount} parâmetros dentro do ideal`
      : 'Nenhum parâmetro medido nesta medição.';

  const statusMetrics: AquariumStatusMetric[] = metrics.map((m) => ({
    key: m.label,
    value: `${m.percent}%`,
    label: m.label,
    color: colors[m.colorKey],
  }));

  // Mantém os padrões do primitivo: stroke de 8px e trilho em borderStrong,
  // mais visíveis e alinhados aos traços do card.
  const visual = (
    <ScoreRing
      size={RING_SIZE}
      value={score}
      color={ringColor}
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
      trailingAccessibilityLabel={`${count} de ${PARAM_KEYS.length} parâmetros medidos`}
      metrics={statusMetrics}
      visual={visual}
      visualSize={RING_SIZE}
      gap={spacing[3]}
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
