import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from './Text';
import { Card } from './Card';
import { ScoreRing } from './ScoreRing';
import { ProgressBar } from './ProgressBar';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { evaluateAllParameters, getStatusColor } from '../../utils/parameterRules';
import type { Measurement, ParameterLimits, ParameterStatus } from '../../types/measurement';
import type { AquariumType } from '../../types/aquarium';

type ParamKey = 'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh' | 'gh' | 'tds';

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

interface WaterMetric {
  label: string;
  value: number;
  max: number;
  color: string;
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
  const { colors, isDark } = useTheme();

  const { score, status, metrics, count, filled } = useMemo(() => {
    if (!measurement)
      return { score: 0, status: 'Sem dados', metrics: [] as WaterMetric[], count: 0, filled: 0 };
    const statuses = evaluateAllParameters(measurement, limits);
    const has = (k: ParamKey) => measurement[k] !== undefined && measurement[k] !== null;
    const present = PARAM_KEYS.filter(has);
    const okCount = present.filter((k) => statuses[k] === 'normal').length;
    const count = present.length;
    const filled = count / PARAM_KEYS.length;
    const score = count > 0 ? Math.round((okCount / count) * 100) : 0;
    const status =
      count === 0 ? 'Sem dados' : score >= 80 ? 'Estável' : score >= 50 ? 'Atenção' : 'Crítico';

    const statusColor = (s: ParameterStatus) => getStatusColor(s, isDark ? 'dark' : 'light');

    const group = (keys: ParamKey[], color: string): WaterMetric => {
      const measured = keys.filter(has);
      const ok = measured.filter((k) => statuses[k] === 'normal').length;
      return { label: '', value: ok, max: measured.length, color };
    };

    const metrics: WaterMetric[] = [
      { ...group(['temperature', 'ph'], statusColor('normal')), label: 'Temperatura e pH' },
      { ...group(['ammonia', 'nitrite', 'nitrate'], statusColor('warning')), label: 'Ciclo do N' },
      { ...group(['kh', 'gh'], statusColor('no_data')), label: 'Dureza (KH/GH)' },
      { ...group(['tds'], statusColor('critical')), label: 'TDS' },
    ].filter((m) => m.max > 0);

    return { score, status, metrics, count, filled };
  }, [measurement, limits, isDark]);

  const displayTitle = aquariumName ? `Estado · ${aquariumName}` : 'Estado da água';

  if (!measurement) {
    return (
      <Card style={styles.card}>
        <Text variant="body" color={colors.textSecondary}>
          Realize um teste para ver a interpretação do estado da água.
        </Text>
      </Card>
    );
  }

  const statusColor = getStatusColor(
    score >= 80 ? 'normal' : score >= 50 ? 'warning' : 'critical',
    isDark ? 'dark' : 'light'
  );

  return (
    <Card style={styles.card}>
      <View style={styles.titleRow}>
        <Text variant="body" color={colors.textPrimary} style={styles.title}>
          {displayTitle}
        </Text>
        <Text variant="caption" color={colors.textMuted}>
          {count}/{PARAM_KEYS.length} parâmetros
        </Text>
      </View>

      <View style={styles.topRow}>
        <ScoreRing size={128} strokeWidth={14} value={score} color={statusColor}>
          <View style={styles.ringCenter}>
            <Text variant="h1" color={colors.textPrimary} style={styles.scoreText}>
              {score}
            </Text>
            <Text variant="caption" color={statusColor} style={styles.statusText}>
              {status}
            </Text>
          </View>
        </ScoreRing>

        <View style={styles.metricsColumn}>
          <Text variant="body" color={colors.textPrimary} style={styles.metricsTitle}>
            Parâmetros dentro da faixa
          </Text>
          {metrics.map((m, i) => {
            const pct = m.max > 0 ? Math.max(0, Math.min(1, m.value / m.max)) : 0;
            return (
              <View key={`${m.label}-${i}`} style={styles.metricBlock}>
                <View style={styles.metricLabelRow}>
                  <Text variant="caption" color={colors.textSecondary}>
                    {m.label}
                  </Text>
                  <Text variant="caption" color={colors.textPrimary} style={styles.metricValue}>
                    {m.value}/{m.max}
                  </Text>
                </View>
                <ProgressBar value={pct} height={6} color={m.color} />
              </View>
            );
          })}
          {metrics.length === 0 ? (
            <Text variant="caption" color={colors.textMuted}>
              — nenhum parâmetro medido —
            </Text>
          ) : null}
        </View>
      </View>

      <View style={[styles.footer, { backgroundColor: colors.surfaceSecondary }]}>
        <View style={[styles.infoIcon, { borderColor: colors.textMuted }]}>
          <Text variant="caption" color={colors.textMuted} style={styles.infoIconText}>
            i
          </Text>
        </View>
        <Text variant="caption" color={colors.textMuted} style={styles.footerText}>
          {filled < 0.5
            ? 'Registre mais parâmetros para uma leitura mais precisa.'
            : `Indicador baseado nos ${count} parâmetros desta medição.`}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing[4],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing[4],
  },
  title: {
    fontWeight: '600',
    flex: 1,
    marginRight: spacing[2],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ringCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: {
    fontWeight: '700',
  },
  statusText: {
    fontWeight: '600',
    marginTop: 2,
  },
  metricsColumn: {
    flex: 1,
    marginLeft: spacing[4],
  },
  metricsTitle: {
    fontWeight: '600',
    marginBottom: spacing[2],
  },
  metricBlock: {
    marginBottom: spacing[3],
  },
  metricLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  metricValue: {
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    marginTop: spacing[4],
  },
  infoIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[2],
  },
  infoIconText: {
    fontWeight: '700',
    lineHeight: 14,
  },
  footerText: {
    flex: 1,
  },
});
