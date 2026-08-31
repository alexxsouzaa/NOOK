import React from 'react';
import { View, StyleSheet, Text as RNText } from 'react-native';
import { InfoCircle } from 'reicon-react-native';
import { Text } from '../ui/Text';
import { Card } from '../ui/Card';
import { ScoreRing } from '../ui/ScoreRing';
import { ProgressBar } from '../ui/ProgressBar';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { AquariumType } from '../../types/aquarium';
import { Measurement, ParameterLimits } from '../../types/measurement';
import {
  calculateWaterQuality,
  getParamValue,
  idealRange,
  selectPrimaryParams,
  WATER_PARAM_UI,
  WaterGrade,
  WaterQualityResult,
} from '../../utils/waterQuality';

const GRADE: Record<
  WaterGrade,
  {
    ring: 'success' | 'info' | 'warning' | 'danger';
    text: 'success' | 'info' | 'warning' | 'danger';
  }
> = {
  muito_boa: { ring: 'success', text: 'success' },
  boa: { ring: 'success', text: 'info' },
  regular: { ring: 'info', text: 'warning' },
  ruim: { ring: 'warning', text: 'warning' },
  critica: { ring: 'danger', text: 'danger' },
};

function formatValue(value: number): string {
  return String(Math.round(value * 100) / 100);
}

function formatRange(limits: ParameterLimits): string {
  const { min: lo, max: hi } = idealRange(limits);
  if (lo === hi) return String(lo);
  return `${formatValue(lo)}–${formatValue(hi)}`;
}

function paramStatus(value: number, limits: ParameterLimits): 'ok' | 'warning' | 'critical' {
  const { min: lo, max: hi } = idealRange(limits);
  if (value >= lo && value <= hi) return 'ok';
  if (value >= limits.min && value <= limits.max) return 'warning';
  return 'critical';
}

interface WaterQualityCardProps {
  measurement: Measurement | null;
  limits: Record<string, ParameterLimits>;
  aquariumType: AquariumType;
  aquariumName?: string;
  aquariumVolume?: number;
  /** Quantidade de parâmetros exibidos como métricas do card (padrão: 3). */
  paramCount?: number;
}

export function WaterQualityCard({
  measurement,
  limits,
  aquariumType,
  aquariumName,
  aquariumVolume,
  paramCount = 3,
}: WaterQualityCardProps) {
  const { colors, isDark } = useTheme();
  const { surface, border } = colors;
  const result: WaterQualityResult = calculateWaterQuality(
    measurement,
    limits,
    aquariumType,
    paramCount
  );
  const noData = !result.hasData;
  const score = noData ? 0 : result.overall;
  const grade = GRADE[result.grade];

  const textColorOf = (k: 'success' | 'info' | 'warning' | 'danger') =>
    isDark ? colors[k] : colors[`${k}Text` as keyof typeof colors];

  const accentColor = noData ? colors.textMuted : textColorOf(grade.text);
  const ringColor = noData ? colors.borderStrong : colors[grade.ring];
  const gradeLabel = noData ? 'Sem dados' : result.gradeLabel;

  const barColor = (k: 'ok' | 'warning' | 'critical') =>
    k === 'ok' ? colors.success : k === 'warning' ? colors.warning : colors.danger;

  const selectedKeys = measurement
    ? selectPrimaryParams(measurement, aquariumType, paramCount)
    : [];

  const title = aquariumName ?? 'Qualidade da água';

  return (
    <Card
      style={{
        ...styles.card,
        backgroundColor: surface,
        borderColor: border,
        borderRadius: 24,
        padding: 20,
      }}
    >
      <View style={styles.body}>
        <View style={styles.scoreColumn}>
          <ScoreRing
            value={score}
            size={96}
            strokeWidth={10}
            color={ringColor}
            accessibilityLabel={`Qualidade da água: ${noData ? 'sem dados' : `${score} de 100 pontos, ${gradeLabel}`}`}
          >
            <Text color={colors.textPrimary} style={styles.scoreNumber}>
              {noData ? '--' : score}
            </Text>
            <Text style={[styles.scoreLabel, { color: accentColor }]}>{gradeLabel}</Text>
          </ScoreRing>
        </View>

        <View style={styles.metricsColumn}>
          <Text variant="body" color={colors.textPrimary} style={styles.metricsTitle}>
            {title}
          </Text>
          {aquariumVolume !== undefined ? (
            <RNText style={[styles.volume, { color: colors.textMuted }]}>{aquariumVolume} L</RNText>
          ) : null}

          {selectedKeys.length > 0 && (
            <View style={styles.metricsList}>
              {selectedKeys.map((key) => {
                const value = measurement ? getParamValue(measurement, key) : undefined;
                const paramLimits = limits[key];
                if (value === undefined || value === null || !paramLimits) return null;
                const ui = WATER_PARAM_UI[key];
                const status = paramStatus(value, paramLimits);
                const fill = Math.min(1, Math.max(0, value / (paramLimits.max || 1)));

                return (
                  <View key={key} style={styles.metric}>
                    <View style={styles.metricHead}>
                      <Text
                        variant="bodySmall"
                        color={colors.textPrimary}
                        style={styles.metricLabel}
                      >
                        {ui.label}
                      </Text>
                      <View style={styles.metricValueGroup}>
                        <Text
                          variant="bodySmall"
                          color={colors.textPrimary}
                          style={styles.metricValue}
                        >
                          {formatValue(value)}
                          {ui.unit ? (
                            <RNText style={[styles.metricUnit, { color: colors.textMuted }]}>
                              {ui.unit}
                            </RNText>
                          ) : null}
                        </Text>
                        <RNText style={[styles.metricTarget, { color: colors.textMuted }]}>
                          meta {formatRange(paramLimits)} {ui.unit}
                        </RNText>
                      </View>
                    </View>
                    <View style={styles.metricBar}>
                      <ProgressBar value={fill} height={10} color={barColor(status)} />
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </View>

      <View style={[styles.footer, { backgroundColor: colors.surfaceSecondary }]}>
        <InfoCircle size={16} color={colors.textMuted} />
        <Text variant="caption" color={colors.textMuted} style={styles.footerText}>
          Preliminar — mais testes melhoram a precisão do resultado.
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing[5],
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[5],
  },
  scoreColumn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNumber: {
    fontSize: 32,
    fontWeight: '700',
    fontFamily: 'monospace',
    lineHeight: 36,
  },
  scoreLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.04,
    marginTop: 2,
  },
  metricsColumn: {
    flex: 1,
    minWidth: 0,
  },
  metricsTitle: {
    fontWeight: '700',
    letterSpacing: -0.01,
  },
  volume: {
    fontSize: 11,
    fontFamily: 'monospace',
    marginTop: 2,
  },
  metricsList: {
    marginTop: spacing[3],
    gap: spacing[3],
  },
  metric: {
    gap: 4,
  },
  metricHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  metricLabel: {
    fontWeight: '600',
    flexShrink: 1,
  },
  metricValueGroup: {
    alignItems: 'flex-end',
  },
  metricValue: {
    fontFamily: 'monospace',
  },
  metricUnit: {
    fontSize: 10,
    fontWeight: '400',
  },
  metricTarget: {
    fontSize: 10,
  },
  metricBar: {
    borderRadius: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: spacing[5],
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 9999,
  },
  footerText: {
    flex: 1,
  },
});
