import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ArrowUp, ArrowDown, Minus } from 'reicon-react-native';
import { Screen } from '~/components/ui/Screen';
import { TopBar } from '~/components/ui/TopBar';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '~/components/ui/Card';
import { ListCard } from '~/components/ui/ListCard';
import { SectionHeader } from '~/components/ui/SectionHeader';
import { Text } from '~/components/ui/Text';
import { Skeleton } from '~/components/ui/Skeleton';
import { TaskList } from '~/components/ui/TaskList';
import { WeeklyTrendChart } from '~/components/ui/WeeklyTrendChart';
import { ScoreRing } from '~/components/ui/ScoreRing';
import { StatusBadge } from '~/components/ui/StatusBadge';
import { Badge } from '~/components/ui/Badge';
import { Alert } from '~/components/ui/Alert';
import { ErrorState } from '~/components/ui/ErrorState';
import { useTheme } from '~/theme/ThemeContext';
import { spacing } from '~/theme';
import { useAquarium } from '~/hooks/useAquariums';
import { useMeasurements } from '~/hooks/useMeasurements';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { useWeeklySummaryConfig, useSaveWeeklySummaryConfig } from '~/hooks/useWeeklySummary';
import {
  buildWeeklySeries,
  buildWeeklySummary,
  formatNumber,
  WEEKLY_PARAM_META,
  WEEKLY_PARAM_ORDER,
} from '~/utils/weeklySummary';
import { deriveHealthSummary } from '~/utils/healthSummary';
import { deriveParamStats } from '~/utils/paramStats';
import { countRecentMeasurements, deriveStability } from '~/utils/aquariumTrends';
import { trendInterpretation, type TrendInterpretation } from '~/utils/trendInterpretation';
import { evaluateParameter } from '~/utils/parameterRules';
import { healthScore } from '~/utils/healthScore';
import {
  DEFAULT_WEEKLY_SUMMARY_PARAMS,
  MAX_WEEKLY_SUMMARY_PARAMS,
  MIN_WEEKLY_SUMMARY_PARAMS,
} from '~/types/weeklySummary';
import type { WeeklySummaryParam, WeeklySummaryParamKey } from '~/types/weeklySummary';
import type { ParameterLimits } from '~/types/measurement';

type InsightVariant = 'info' | 'warning' | 'danger' | 'success';

interface Insight {
  variant: InsightVariant;
  title: string;
  detail: string;
}

function toneToVariant(tone: TrendInterpretation['tone']): InsightVariant {
  return tone === 'success'
    ? 'success'
    : tone === 'danger'
      ? 'danger'
      : tone === 'warning'
        ? 'warning'
        : 'info';
}

function rangeTextFor(key: WeeklySummaryParamKey, limits: Record<string, ParameterLimits>): string {
  const l = limits[key];
  if (!l) return '';
  const lo = l.warningMin ?? l.min;
  const hi = l.warningMax ?? l.max;
  const unit = WEEKLY_PARAM_META[key].unit ? ` ${WEEKLY_PARAM_META[key].unit}` : '';
  return `${formatNumber(lo)}–${formatNumber(hi)}${unit}`;
}

function formatShortDate(d: Date): string {
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function TrendIcon({ icon, color }: { icon: TrendInterpretation['icon']; color: string }) {
  const Icon = icon === 'up' ? ArrowUp : icon === 'down' ? ArrowDown : Minus;
  return <Icon size={14} color={color} />;
}

function WeeklySkeleton() {
  const { colors } = useTheme();
  return (
    <View style={styles.skeletonWrap}>
      <Skeleton width="40%" height={16} borderRadius={4} />
      <Card style={{ backgroundColor: colors.surfaceSecondary }}>
        <View style={styles.skeletonHealth}>
          <Skeleton width={72} height={72} borderRadius={36} />
          <View style={styles.skeletonHealthText}>
            <Skeleton width="60%" height={16} borderRadius={4} />
            <Skeleton width="90%" height={12} borderRadius={4} />
            <Skeleton width="70%" height={12} borderRadius={4} />
          </View>
        </View>
      </Card>
      <Skeleton width="40%" height={16} borderRadius={4} />
      <Card style={{ backgroundColor: colors.surfaceSecondary }}>
        <Skeleton width="100%" height={160} borderRadius={12} />
      </Card>
    </View>
  );
}

/**
 * Tela de Resumo semanal — experiência de análise com hierarquia:
 * Visão geral → Parâmetros → Tendências → Insights → Personalizar resumo.
 * Fonte única de configuração dos parâmetros (TaskList com auto-save).
 */
export default function WeeklySummaryScreen(): React.ReactNode {
  const { id } = useLocalSearchParams<{ id: string }>();
  const aquariumId = id || '';
  const { colors } = useTheme();

  const { data: aquarium, isLoading: aquariumLoading } = useAquarium(aquariumId);
  const {
    data: measurements = [],
    isLoading: measurementsLoading,
    isError: measurementsError,
    refetch: refetchMeasurements,
  } = useMeasurements(aquariumId);
  const effectiveLimits = useEffectiveLimits(aquariumId);
  const {
    data: config,
    isLoading: configLoading,
    isError: configError,
    refetch: refetchConfig,
  } = useWeeklySummaryConfig(aquariumId);
  const saveConfig = useSaveWeeklySummaryConfig(aquariumId);

  // Estado local espelha o config durante a sessão para toggles rápidos
  // calcularem a partir do valor mais recente; o config é a fonte ao reabrir.
  const [selected, setSelected] = useState<WeeklySummaryParam[] | null>(null);
  const params = selected ?? config?.params ?? DEFAULT_WEEKLY_SUMMARY_PARAMS;

  const latest = measurements[0] ?? null;

  const health = useMemo(
    () => deriveHealthSummary(latest, effectiveLimits),
    [latest, effectiveLimits]
  );
  const paramStats = useMemo(
    () => deriveParamStats(latest, effectiveLimits),
    [latest, effectiveLimits]
  );
  const stability = useMemo(
    () => deriveStability(measurements, effectiveLimits),
    [measurements, effectiveLimits]
  );
  const recentCount = useMemo(() => countRecentMeasurements(measurements), [measurements]);

  const { series, dayLabels } = useMemo(
    () => buildWeeklySeries(measurements, effectiveLimits, params, colors),
    [measurements, effectiveLimits, params, colors]
  );
  const hasData = series.some((s) => s.values.some((v) => v !== null));

  const summaryItems = useMemo(
    () => buildWeeklySummary(latest, effectiveLimits, params, colors),
    [latest, effectiveLimits, params, colors]
  );

  // Tendência por parâmetro selecionado (dados cronológicos, mais antigo → recente).
  const trends = useMemo(() => {
    const chronological = [...measurements].reverse();
    const result: Partial<Record<WeeklySummaryParam, TrendInterpretation | null>> = {};
    for (const key of params) {
      if (key === 'health') {
        const data = chronological
          .map((m) => {
            const score = healthScore(m, effectiveLimits);
            return score === null ? null : { value: score };
          })
          .filter((d): d is { value: number } => d !== null);
        result.health = trendInterpretation('health', data, effectiveLimits, {
          netPositive: true,
          label: 'Saúde',
          unit: 'pts',
        });
      } else {
        const data = chronological
          .map((m) => {
            const raw = m[key];
            return raw === undefined || raw === null ? null : { value: raw };
          })
          .filter((d): d is { value: number } => d !== null);
        const opts =
          key === 'ammonia' || key === 'nitrite' || key === 'nitrate' ? { downIsGood: true } : {};
        result[key] = trendInterpretation(key, data, effectiveLimits, opts);
      }
    }
    return result;
  }, [measurements, params, effectiveLimits]);

  // Insights baseados apenas em dados reais (tendências, estabilidade, frequência).
  const insights = useMemo(() => {
    const list: Insight[] = [];
    for (const key of params) {
      const t = trends[key];
      if (!t) continue;
      list.push({ variant: toneToVariant(t.tone), title: t.title, detail: t.detail });
    }
    if (stability.level === 'stable') {
      list.push({
        variant: 'success',
        title: 'Estabilidade',
        detail: 'Parâmetros estáveis no período.',
      });
    } else if (stability.level === 'variation') {
      list.push({
        variant: 'warning',
        title: 'Variação leve',
        detail: 'Alguns parâmetros oscilaram dentro do esperado.',
      });
    } else if (stability.level === 'unstable') {
      list.push({
        variant: 'danger',
        title: 'Instabilidade',
        detail: 'Parâmetros oscilaram bastante no período — revise a rotina.',
      });
    }
    if (recentCount === 0) {
      list.push({
        variant: 'warning',
        title: 'Sem medições recentes',
        detail: 'Nenhuma medição nos últimos 14 dias. Registre uma para acompanhar a evolução.',
      });
    } else if (recentCount === 1) {
      list.push({
        variant: 'info',
        title: 'Poucas medições',
        detail: 'Apenas 1 medição nos últimos 14 dias. Mais medições melhoram a análise.',
      });
    }
    return list;
  }, [params, trends, stability, recentCount]);

  const toggle = (key: WeeklySummaryParam) => {
    const next = params.includes(key) ? params.filter((k) => k !== key) : [...params, key];
    setSelected(next);
    saveConfig.mutate({ params: next });
  };

  const isLoading = aquariumLoading || measurementsLoading || configLoading;
  const isError = measurementsError || configError;

  const healthColor =
    health.status === 'ok'
      ? colors.success
      : health.status === 'attention'
        ? colors.warning
        : colors.textMuted;
  const healthStatusLabel =
    health.status === 'ok' ? 'Estável' : health.status === 'attention' ? 'Atenção' : 'Sem dados';

  if (isError) {
    return (
      <Screen safeArea={false} padding={false}>
        <TopBar title="Resumo semanal" subtitle={aquarium?.name} titleSize="lg" />
        <ErrorState
          message="Não foi possível carregar o resumo."
          onRetry={() => {
            refetchMeasurements();
            refetchConfig();
          }}
        />
      </Screen>
    );
  }

  return (
    <Screen safeArea={false} padding={false}>
      <TopBar title="Resumo semanal" subtitle={aquarium?.name} titleSize="lg" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <WeeklySkeleton />
        ) : (
          <>
            {/* Visão geral */}
            <SectionHeader title="Visão geral" />
            <Card>
              <CardHeader>
                <CardTitle>Saúde do aquário</CardTitle>
              </CardHeader>
              <CardContent>
                <View style={styles.healthRow}>
                  <ScoreRing
                    value={health.score ?? 0}
                    color={healthColor}
                    size={72}
                    strokeWidth={8}
                    accessibilityLabel="Saúde do aquário"
                  >
                    <Text variant="h3" color={healthColor}>
                      {health.score ?? '—'}
                    </Text>
                  </ScoreRing>
                  <View style={styles.healthInfo}>
                    <Text variant="h3" color={healthColor}>
                      {healthStatusLabel}
                    </Text>
                    <Text variant="bodySmall" color={colors.textMuted}>
                      {health.detail}
                    </Text>
                    <View style={styles.healthBadges}>
                      {paramStats.noData ? (
                        <Badge variant="neutral" size="sm">
                          Sem medições
                        </Badge>
                      ) : (
                        <Badge variant={paramStats.badCount > 0 ? 'warning' : 'success'} size="sm">
                          {paramStats.okCount}/{paramStats.presentCount} parâmetros ok
                        </Badge>
                      )}
                      {stability.level !== 'empty' ? (
                        <Badge
                          variant={
                            stability.level === 'stable'
                              ? 'success'
                              : stability.level === 'variation'
                                ? 'warning'
                                : 'danger'
                          }
                          size="sm"
                        >
                          {stability.label}
                        </Badge>
                      ) : null}
                    </View>
                  </View>
                </View>
              </CardContent>
            </Card>

            {/* Parâmetros */}
            <SectionHeader
              title="Parâmetros"
              trailing={
                <Badge variant="secondary" size="sm">
                  {params.length}
                </Badge>
              }
              style={styles.section}
            />
            <ListCard>
              <ListCard.Body>
                {summaryItems.map((item, index) => {
                  const status =
                    item.key === 'health'
                      ? null
                      : evaluateParameter(latest?.[item.key], effectiveLimits[item.key]);
                  const trend = trends[item.key];
                  const isLast = index === summaryItems.length - 1;
                  const trendColor =
                    trend?.tone === 'success'
                      ? colors.success
                      : trend?.tone === 'danger'
                        ? colors.danger
                        : trend?.tone === 'warning'
                          ? colors.warning
                          : colors.textMuted;

                  return (
                    <View
                      key={item.key}
                      style={[
                        styles.paramRow,
                        !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border },
                      ]}
                    >
                      <View style={styles.paramHeader}>
                        <Text variant="body" style={styles.paramLabel}>
                          {item.label}
                        </Text>
                        {status ? <StatusBadge status={status} /> : null}
                      </View>
                      <View style={styles.paramValueRow}>
                        <Text variant="h3" color={item.statusColor}>
                          {item.value}
                        </Text>
                        {item.key !== 'health' ? (
                          <Text variant="caption" color={colors.textMuted}>
                            ideal {rangeTextFor(item.key, effectiveLimits)}
                          </Text>
                        ) : null}
                      </View>
                      <View style={styles.paramMeta}>
                        {trend ? (
                          <View style={styles.trendRow}>
                            <TrendIcon icon={trend.icon} color={trendColor} />
                            <Text variant="caption" color={trendColor}>
                              {trend.title}
                            </Text>
                          </View>
                        ) : (
                          <Text variant="caption" color={colors.textMuted}>
                            Sem histórico suficiente
                          </Text>
                        )}
                        {latest ? (
                          <Text variant="caption" color={colors.textMuted}>
                            Última medição {formatShortDate(latest.measuredAt)}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </ListCard.Body>
            </ListCard>

            {/* Tendências */}
            <SectionHeader title="Tendências" style={styles.section} />
            <Card>
              {hasData ? (
                <>
                  <WeeklyTrendChart series={series} dayLabels={dayLabels} height={160} />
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

            {/* Insights */}
            <SectionHeader title="Insights" style={styles.section} />
            {insights.length > 0 ? (
              <View style={styles.insightsList}>
                {insights.map((insight, index) => (
                  <Alert
                    key={`${insight.title}-${index}`}
                    variant={insight.variant}
                    title={insight.title}
                    message={insight.detail}
                  />
                ))}
              </View>
            ) : (
              <Text variant="bodySmall" color={colors.textMuted} style={styles.emptyText}>
                Sem dados suficientes para gerar insights.
              </Text>
            )}

            {/* Personalizar resumo */}
            <SectionHeader title="Personalizar resumo" style={styles.section} />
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
    paddingBottom: spacing[8],
  },
  section: {
    marginTop: spacing[5],
  },
  healthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  healthInfo: {
    flex: 1,
    gap: spacing[1],
  },
  healthBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[1.5],
    marginTop: spacing[1],
  },
  paramRow: {
    paddingVertical: spacing[3],
    gap: spacing[1.5],
  },
  paramHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  paramLabel: {
    fontWeight: '600',
  },
  paramValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing[2],
  },
  paramMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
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
  insightsList: {
    gap: spacing[2],
  },
  skeletonWrap: {
    gap: spacing[4],
  },
  skeletonHealth: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  skeletonHealthText: {
    flex: 1,
    gap: spacing[2],
  },
});
