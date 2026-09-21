import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { TopBar } from '~/components/ui/TopBar';
import { Card, CardFooter } from '~/components/ui/Card';
import { ListCard } from '~/components/ui/ListCard';
import { SectionHeader } from '~/components/ui/SectionHeader';
import { Text } from '~/components/ui/Text';
import { Skeleton } from '~/components/ui/Skeleton';
import { TaskList } from '~/components/ui/TaskList';
import { WeeklyTrendChart } from '~/components/ui/WeeklyTrendChart';
import { useTheme } from '~/theme/ThemeContext';
import { spacing } from '~/theme';
import { useAquarium } from '~/hooks/useAquariums';
import { useMeasurements } from '~/hooks/useMeasurements';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { useWeeklySummaryConfig, useSaveWeeklySummaryConfig } from '~/hooks/useWeeklySummary';
import { buildWeeklySeries, WEEKLY_PARAM_META, WEEKLY_PARAM_ORDER } from '~/utils/weeklySummary';
import {
  DEFAULT_WEEKLY_SUMMARY_PARAMS,
  MAX_WEEKLY_SUMMARY_PARAMS,
  MIN_WEEKLY_SUMMARY_PARAMS,
} from '~/types/weeklySummary';
import type { WeeklySummaryParam } from '~/types/weeklySummary';

/**
 * Tela de Resumo semanal — fonte única de configuração dos parâmetros exibidos.
 * A personalização acontece aqui (TaskList com auto-save), sem fluxos paralelos.
 */
export default function WeeklySummaryScreen(): React.ReactNode {
  const { id } = useLocalSearchParams<{ id: string }>();
  const aquariumId = id || '';
  const { colors } = useTheme();

  const { data: aquarium, isLoading: aquariumLoading } = useAquarium(aquariumId);
  const { data: measurements = [], isLoading: measurementsLoading } = useMeasurements(aquariumId);
  const effectiveLimits = useEffectiveLimits(aquariumId);
  const { data: config, isLoading: configLoading } = useWeeklySummaryConfig(aquariumId);
  const saveConfig = useSaveWeeklySummaryConfig(aquariumId);

  // Estado local espelha o config durante a sessão para toggles rápidos
  // calcularem a partir do valor mais recente; o config é a fonte ao reabrir.
  const [selected, setSelected] = useState<WeeklySummaryParam[] | null>(null);
  const params = selected ?? config?.params ?? DEFAULT_WEEKLY_SUMMARY_PARAMS;

  const { series, dayLabels } = useMemo(
    () => buildWeeklySeries(measurements, effectiveLimits, params, colors),
    [measurements, effectiveLimits, params, colors]
  );
  const hasData = series.some((s) => s.values.some((v) => v !== null));

  const toggle = (key: WeeklySummaryParam) => {
    const next = params.includes(key) ? params.filter((k) => k !== key) : [...params, key];
    setSelected(next);
    saveConfig.mutate({ params: next });
  };

  const isLoading = aquariumLoading || measurementsLoading || configLoading;

  return (
    <Screen safeArea={false} padding={false}>
      <TopBar title="Resumo semanal" subtitle={aquarium?.name} titleSize="lg" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <Card style={{ backgroundColor: colors.surfaceSecondary }}>
            <Skeleton width="40%" height={16} borderRadius={4} />
            <Skeleton width="100%" height={132} borderRadius={12} style={styles.chartSkeleton} />
            <View style={styles.skeletonLegend}>
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} width={40} height={10} borderRadius={4} />
              ))}
            </View>
          </Card>
        ) : (
          <>
            <Card style={{ backgroundColor: colors.surfaceSecondary }}>
              <Text variant="body" color={colors.textPrimary} style={styles.cardTitle}>
                Resumo semanal
              </Text>
              {hasData ? (
                <>
                  <WeeklyTrendChart series={series} dayLabels={dayLabels} height={132} />
                  <CardFooter style={styles.legendRow}>
                    {series.map((s) => (
                      <View key={s.key} style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: s.color }]} />
                        <Text variant="caption" color={colors.textMuted}>
                          {s.label}
                        </Text>
                      </View>
                    ))}
                  </CardFooter>
                </>
              ) : (
                <Text variant="bodySmall" color={colors.textMuted} style={styles.emptyText}>
                  Sem medições nesta semana. Registre uma medição para ver a tendência.
                </Text>
              )}
            </Card>

            <SectionHeader title="Personalizar resumo" style={styles.sectionHeader} />
            <ListCard>
              <ListCard.Body>
                <TaskList<WeeklySummaryParam>
                  title="Parâmetros"
                  itemLabel="parâmetros"
                  options={WEEKLY_PARAM_ORDER.map((p) => ({
                    key: p,
                    label: WEEKLY_PARAM_META[p].label,
                  }))}
                  selected={params}
                  onToggle={toggle}
                  min={MIN_WEEKLY_SUMMARY_PARAMS}
                  max={MAX_WEEKLY_SUMMARY_PARAMS}
                />
              </ListCard.Body>
            </ListCard>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing[4],
  },
  cardTitle: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    marginBottom: spacing[3],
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
  sectionHeader: {
    marginTop: spacing[5],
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
