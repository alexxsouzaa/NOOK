import React, { useMemo } from 'react';
import { View, StyleSheet, Text as RNText } from 'react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './Card';
import { ScoreRing } from './ScoreRing';
import { ProgressBar } from './ProgressBar';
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
 * Reúne o anel de pontuação (estabilidade) + barras por grupo de parâmetros,
 * seguindo o padrão visual do card de estabilidade. Consome apenas dados de
 * domínio (`evaluateAllParameters` + `limits`), sem regras hardcoded na tela.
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
      <Card style={styles.card}>
        <CardDescription>
          Realize um teste para ver a interpretação do estado da água.
        </CardDescription>
      </Card>
    );
  }

  const ringColor = colors[score >= 80 ? 'success' : score >= 50 ? 'warning' : 'danger'];

  return (
    <Card style={styles.card}>
      <CardHeader style={styles.header}>
        <CardTitle style={styles.headerTitle}>{displayTitle}</CardTitle>
        <RNText style={[styles.count, { color: colors.textMuted }]}>
          {count}/{PARAM_KEYS.length}
        </RNText>
      </CardHeader>

      <CardContent style={styles.content}>
        <ScoreRing size={104} strokeWidth={9} value={score} color={ringColor}>
          <View style={styles.ringCenter}>
            <RNText style={[styles.score, { color: colors.textPrimary }]}>{score}</RNText>
            <RNText style={[styles.status, { color: ringColor }]}>{status}</RNText>
          </View>
        </ScoreRing>

        <View style={styles.metrics}>
          {metrics.map((m, i) => {
            const pct = m.max > 0 ? Math.max(0, Math.min(1, m.value / m.max)) : 0;
            return (
              <View key={`${m.label}-${i}`} style={styles.metric}>
                <View style={styles.metricHeader}>
                  <RNText style={[styles.metricLabel, { color: colors.textMuted }]}>
                    {m.label}
                  </RNText>
                  <RNText style={[styles.metricValue, { color: colors.textMuted }]}>
                    {m.value}/{m.max}
                  </RNText>
                </View>
                <ProgressBar value={pct} height={3} color={colors[m.colorKey]} animated />
              </View>
            );
          })}
          {metrics.length === 0 ? (
            <RNText style={[styles.metricLabel, { color: colors.textMuted }]}>
              — nenhum parâmetro medido —
            </RNText>
          ) : null}
        </View>
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing[4],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing[3],
  },
  headerTitle: {
    flex: 1,
    marginRight: spacing[2],
    fontSize: 14,
  },
  count: {
    fontSize: 12,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ringCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 31,
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    marginTop: spacing[0.5],
  },
  metrics: {
    flex: 1,
    marginLeft: spacing[4],
  },
  metric: {
    marginBottom: spacing[2],
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing[0.5],
  },
  metricLabel: {
    fontSize: 12,
  },
  metricValue: {
    fontSize: 12,
    fontWeight: '600',
  },
});
