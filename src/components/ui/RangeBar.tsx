import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Text } from './Text';
import { radius, spacing } from '../../theme';

interface RangeBarProps {
  /** Valor medido. */
  value: number;
  /** Limites mín./máx. do eixo (normalizados). */
  min: number;
  max: number;
  /** Faixa ideal/esperada. */
  idealMin: number;
  idealMax: number;
  statusColor: string;
  /** Rótulos de posição: [abaixo, acima] — texto das extremidades. */
  labels?: [string, string];
  accessibilityLabel?: string;
}

/** Normaliza um valor no eixo [min,max] em percentual 0–100, com clamp. */
function toPct(v: number, min: number, max: number): number {
  const span = max - min || 1;
  return Math.max(0, Math.min(100, ((v - min) / span) * 100));
}

/**
 * Representação visual de "onde o resultado está em relação à faixa esperada".
 * Reutilizável (ex.: detalhe do teste, dashboard, WaterQualityCard).
 */
export function RangeBar({
  value,
  min,
  max,
  idealMin,
  idealMax,
  statusColor,
  labels,
  accessibilityLabel,
}: RangeBarProps) {
  const { colors } = useTheme();

  const idealLeft = toPct(idealMin, min, max);
  const idealRight = toPct(idealMax, min, max) - idealLeft;
  const marker = toPct(value, min, max);

  return (
    <View
      style={styles.wrap}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: Math.round(min), max: Math.round(max), now: Math.round(value) }}
    >
      {labels ? (
        <View style={styles.labels}>
          <Text variant="caption" color={colors.textMuted}>
            {labels[0]}
          </Text>
          <Text variant="caption" color={colors.textMuted}>
            {labels[1]}
          </Text>
        </View>
      ) : null}

      <View style={styles.trackOuter}>
        <View style={[styles.track, { backgroundColor: colors.borderStrong }]}>
          {/* Faixa ideal */}
          <View
            style={[
              styles.ideal,
              {
                left: `${idealLeft}%`,
                width: `${Math.max(idealRight, 0)}%`,
                backgroundColor: statusColor,
                opacity: 0.28,
              },
            ]}
          />
          {/* Marcador do resultado */}
          <View style={[styles.markerTrack, { left: `${marker}%` }]}>
            <View style={[styles.marker, { backgroundColor: statusColor }]} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing[1],
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trackOuter: {
    paddingVertical: spacing[1],
  },
  track: {
    height: 6,
    borderRadius: radius.full,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },
  ideal: {
    position: 'absolute',
    height: '100%',
    top: 0,
    borderRadius: radius.full,
  },
  markerTrack: {
    position: 'absolute',
    top: -3,
    width: 8,
    height: 12,
    alignItems: 'center',
    marginLeft: -4,
  },
  marker: {
    width: 8,
    height: 12,
    borderRadius: radius.full,
  },
});
