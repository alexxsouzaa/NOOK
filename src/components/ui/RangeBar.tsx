import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from './Text';
import { useTheme } from '~/theme/ThemeContext';
import { spacing, radius } from '~/theme';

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
      style={styles.container}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: Math.round(min * 100) / 100,
        max: Math.round(max * 100) / 100,
        now: Math.round(value * 100) / 100,
      }}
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

      <View style={styles.trackWrap}>
        <View style={[styles.track, { backgroundColor: colors.border }]}>
          {/* Faixa ideal */}
          <View
            style={[
              styles.idealBar,
              {
                left: `${idealLeft}%`,
                width: `${Math.max(idealRight, 0)}%`,
                backgroundColor: statusColor,
                opacity: 0.28,
              },
            ]}
          />
          {/* Marcador do resultado */}
          <View style={[styles.marker, { left: `${marker}%` }]}>
            <View style={[styles.markerDot, { backgroundColor: statusColor }]} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[1],
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trackWrap: {
    paddingVertical: spacing[1],
  },
  track: {
    position: 'relative',
    height: 6,
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: radius.full,
  },
  idealBar: {
    position: 'absolute',
    top: 0,
    height: '100%',
    borderRadius: radius.full,
  },
  marker: {
    position: 'absolute',
    top: -3,
    marginLeft: -4,
    height: 12,
    width: 8,
    alignItems: 'center',
  },
  markerDot: {
    height: 12,
    width: 8,
    borderRadius: radius.full,
  },
});
