import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, CardFooter } from './Card';
import { Text } from './Text';
import { Skeleton } from './Skeleton';
import { WeeklyTrendChart } from './WeeklyTrendChart';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { useEffectiveLimits } from '../../hooks/useParameterLimits';
import { useWeeklySummaryConfig } from '../../hooks/useWeeklySummary';
import { buildWeeklySeries } from '../../utils/weeklySummary';
import { DEFAULT_WEEKLY_SUMMARY_PARAMS } from '../../types/weeklySummary';
import type { Measurement } from '../../types/measurement';

interface WeeklySummaryCardProps {
  aquariumId: string;
  measurements: Measurement[];
  isLoading: boolean;
}

/**
 * Card teaser do Resumo semanal — apenas abre a tela de Resumo.
 * A personalização dos parâmetros acontece na própria tela de Resumo.
 */
export function WeeklySummaryCard({ aquariumId, measurements, isLoading }: WeeklySummaryCardProps) {
  const { colors: themeColors } = useTheme();
  const router = useRouter();

  const effectiveLimits = useEffectiveLimits(aquariumId);
  const { data: config } = useWeeklySummaryConfig(aquariumId);

  const params = config?.params ?? DEFAULT_WEEKLY_SUMMARY_PARAMS;
  const { series, dayLabels } = useMemo(
    () => buildWeeklySeries(measurements, effectiveLimits, params, themeColors),
    [measurements, effectiveLimits, params, themeColors]
  );
  const hasData = series.some((s) => s.values.some((v) => v !== null));

  // Temporário: o card abre o detalhe do último teste registrado.
  // Sem medições, cai na tela de nova medição.
  const latestMeasurement = measurements[0];
  const openTest = () => {
    if (latestMeasurement) {
      router.push(`/(app)/aquarium/${aquariumId}/measurement/${latestMeasurement.id}`);
    } else {
      router.push(`/(app)/aquarium/${aquariumId}/measurements`);
    }
  };

  if (isLoading) {
    return (
      <Card style={{ backgroundColor: themeColors.surfaceSecondary }}>
        <Skeleton width="40%" height={16} borderRadius={4} />
        <Skeleton width="100%" height={132} borderRadius={12} style={styles.chartSkeleton} />
        <View style={styles.skeletonLegend}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} width={40} height={10} borderRadius={4} />
          ))}
        </View>
      </Card>
    );
  }

  return (
    <Card
      onPress={openTest}
      style={{ backgroundColor: themeColors.surfaceSecondary }}
      accessibilityLabel="Abrir último teste"
    >
      <View style={styles.header}>
        <Text variant="body" color={themeColors.textPrimary} style={styles.title}>
          Resumo semanal
        </Text>
      </View>

      {hasData ? (
        <>
          <WeeklyTrendChart series={series} dayLabels={dayLabels} height={132} />
          <CardFooter style={styles.legendRow}>
            {series.map((s) => (
              <View key={s.key} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: s.color }]} />
                <Text variant="caption" color={themeColors.textMuted}>
                  {s.label}
                </Text>
              </View>
            ))}
          </CardFooter>
        </>
      ) : (
        <Text variant="bodySmall" color={themeColors.textMuted} style={styles.emptyText}>
          Sem medições nesta semana. Registre uma medição para ver a tendência.
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing[3],
  },
  title: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
    marginTop: spacing[4],
    paddingHorizontal: spacing[4],
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1.5],
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  emptyText: {
    paddingVertical: spacing[4],
  },
  chartSkeleton: {
    marginTop: spacing[2],
  },
  skeletonLegend: {
    flexDirection: 'row',
    gap: spacing[3],
    marginTop: spacing[2],
  },
});
