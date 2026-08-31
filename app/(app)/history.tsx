import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SectionList,
  useWindowDimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../src/components/ui/Screen';
import { BlurredScreen } from '../../src/components/navigation/blurTarget';
import { Text } from '../../src/components/ui/Text';
import { TopBar } from '../../src/components/ui/TopBar';
import { Button } from '../../src/components/ui/Button';
import { Chip } from '../../src/components/ui/Chip';
import { StatusBadge } from '../../src/components/ui/StatusBadge';
import { Skeleton } from '../../src/components/ui/Skeleton';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { ErrorState } from '../../src/components/ui/ErrorState';
import { TrendChart } from '../../src/components/ui/TrendChart';
import { Fab } from '../../src/components/ui/Fab';
import { WaterQualityCard } from '../../src/components/ui/WaterQualityCard';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAquariums } from '../../src/hooks/useAquariums';
import { useSelectedAquarium } from '../../src/hooks/useSelectedAquarium';
import { useMeasurements } from '../../src/hooks/useMeasurements';
import { useEffectiveLimits } from '../../src/hooks/useParameterLimits';
import { useTopBarScroll } from '../../src/hooks/useTopBarScroll';
import { evaluateAllParameters, getStatusColor } from '../../src/utils/parameterRules';
import { Measurement, ParameterStatus } from '../../src/types/measurement';
import { Plus, ChevronDown, Settings2 } from 'reicon-react-native';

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

const PARAM_UI: Record<ParamKey, { label: string; unit: string }> = {
  temperature: { label: 'Temperatura', unit: '°C' },
  ph: { label: 'pH', unit: '' },
  ammonia: { label: 'Amônia', unit: 'ppm' },
  nitrite: { label: 'Nitrito', unit: 'ppm' },
  nitrate: { label: 'Nitrato', unit: 'ppm' },
  kh: { label: 'KH', unit: 'dKH' },
  gh: { label: 'GH', unit: 'dGH' },
  tds: { label: 'TDS', unit: 'ppm' },
};

type TrendFilter = { label: string; key: ParamKey | null };

const TREND_FILTERS: TrendFilter[] = [
  { label: 'Todos', key: null },
  ...PARAM_KEYS.map((key) => ({ label: PARAM_UI[key].label, key })),
];

type Section = { title: string; data: Measurement[] };

function sectionTitle(date: Date): string {
  const today = new Date();
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const startD = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.floor((startToday - startD) / 86400000);
  if (days === 0) return 'Hoje';
  if (days === 1) return 'Ontem';
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

function trimNumber(value: number): string {
  return String(Math.round(value * 100) / 100);
}

function groupByDay(measurements: Measurement[]): Section[] {
  const sections: Section[] = [];
  for (const m of measurements) {
    const title = sectionTitle(new Date(m.measuredAt));
    const last = sections[sections.length - 1];
    if (last && last.title === title) last.data.push(m);
    else sections.push({ title, data: [m] });
  }
  return sections;
}

function MeasurementListItem({
  item,
  statuses,
  expanded,
  onToggle,
}: {
  item: Measurement;
  statuses: Record<string, ParameterStatus>;
  expanded: boolean;
  onToggle: () => void;
}) {
  const { colors, isDark } = useTheme();
  const time = new Date(item.measuredAt).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const keys = PARAM_KEYS.filter((k) => item[k] !== undefined && item[k] !== null);
  const worst = keys.reduce<ParameterStatus>((acc, k) => {
    const s = statuses[k];
    if (s === 'critical') return 'critical';
    if (s === 'warning' && acc !== 'critical') return 'warning';
    return acc;
  }, 'normal');
  const levelColor = getStatusColor(worst, isDark ? 'dark' : 'light');

  const levelLabel = () => {
    if (worst === 'critical') return 'Crítico';
    if (worst === 'warning') return 'Atenção';
    return 'Ok';
  };

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={`Medição às ${time}. Nível ${levelLabel()}. Toque para detalhes.`}
      accessibilityState={{ expanded }}
      onPress={onToggle}
      style={[styles.item, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <View style={styles.itemHeader}>
        <Text
          variant="caption"
          color={colors.textMuted}
          style={{ fontFamily: 'monospace', minWidth: 44 }}
        >
          {time}
        </Text>
        <Text variant="caption" color={levelColor} style={{ fontWeight: '600', flexShrink: 1 }}>
          Nível {levelLabel()}
        </Text>
        <Text variant="caption" color={colors.textMuted}>
          {keys.length} parâmetros
        </Text>
        <View style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}>
          <ChevronDown size={16} color={colors.textMuted} />
        </View>
      </View>

      {expanded ? (
        <View style={[styles.expanded, { borderTopColor: colors.border }]}>
          <View style={styles.expandedGrid}>
            {keys.map((key) => {
              const value = item[key] as number;
              const status = statuses[key];
              return (
                <View key={key} style={styles.expandedParam}>
                  <Text variant="caption" color={colors.textMuted}>
                    {PARAM_UI[key].label}
                  </Text>
                  <View style={styles.expandedValueRow}>
                    <Text variant="bodySmall" color={colors.textPrimary} style={styles.monoValue}>
                      {value}
                    </Text>
                    {PARAM_UI[key].unit ? (
                      <Text variant="caption" color={colors.textMuted}>
                        {PARAM_UI[key].unit}
                      </Text>
                    ) : null}
                    <StatusBadge status={status} size="sm" />
                  </View>
                </View>
              );
            })}
          </View>
          {item.notes ? (
            <Text variant="caption" color={colors.textSecondary} style={styles.notes}>
              {item.notes}
            </Text>
          ) : null}
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

function HistorySkeleton() {
  const { colors } = useTheme();
  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Skeleton width="100%" height={48} borderRadius={8} />
      <Skeleton width="100%" height={140} borderRadius={12} />
      <Skeleton width={120} height={24} borderRadius={8} />
      <Skeleton width="100%" height={120} borderRadius={12} />
      {Array.from({ length: 3 }).map((_, i) => (
        <View
          key={i}
          style={{
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 14,
            gap: 8,
          }}
        >
          <Skeleton width="30%" height={12} borderRadius={6} />
          <Skeleton width="70%" height={14} borderRadius={6} />
        </View>
      ))}
    </View>
  );
}

export default function HistoryScreen() {
  const { colors } = useTheme();
  const { data: aquariums, isLoading: loadingAquariums, isError: aquariumsError } = useAquariums();
  const { selectedId } = useSelectedAquarium();
  const [filterLabel, setFilterLabel] = useState('Todos');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { width: windowWidth } = useWindowDimensions();
  const { scrolled, onScroll } = useTopBarScroll();

  const activeId =
    selectedId && aquariums?.some((a) => a.id === selectedId)
      ? selectedId
      : (aquariums?.[0]?.id ?? '');
  const activeAquarium = aquariums?.find((a) => a.id === activeId);
  const queryEnabled = !!activeId;
  const {
    data: measurements = [],
    isLoading: loadingMeasurements,
    isError: measurementsError,
    refetch: refetchMeasurements,
  } = useMeasurements(activeId);
  const effectiveLimits = useEffectiveLimits(activeId);

  const selectedParam = TREND_FILTERS.find((f) => f.label === filterLabel);

  const trendData = selectedParam?.key
    ? measurements
        .filter((m) => m[selectedParam.key!] !== undefined)
        .map((m) => ({
          value: m[selectedParam.key!] as number,
          label: new Date(m.measuredAt).toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        }))
        .reverse()
        .slice(-20)
    : [];

  const showChart = !!selectedParam?.key && trendData.length >= 2;
  const chartTitle = selectedParam?.key
    ? `${selectedParam.label}${PARAM_UI[selectedParam.key].unit ? ` (${PARAM_UI[selectedParam.key].unit})` : ''}`
    : '';

  // Aba "Todos": grade horizontal de mini-tendências, uma por parâmetro medido.
  const allParamsTrend = PARAM_KEYS.filter((k) =>
    measurements.some((m) => m[k] !== undefined && m[k] !== null)
  )
    .map((k) => {
      const series = measurements
        .filter((m) => m[k] !== undefined && m[k] !== null)
        .map((m) => ({
          value: m[k] as number,
          label: new Date(m.measuredAt).toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        }))
        .reverse()
        .slice(-20);
      return { key: k, label: PARAM_UI[k].label, unit: PARAM_UI[k].unit, series };
    })
    .filter((t) => t.series.length >= 2);

  const sections = groupByDay(measurements);
  const lastMeasurement = measurements[0] ?? null;

  const registerTest = () => {
    if (activeId) router.push(`/(app)/aquarium/${activeId}/measurements`);
  };

  const renderChips = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.trendRow}
    >
      {TREND_FILTERS.map((f) => (
        <Chip
          key={f.label}
          label={f.label}
          selected={f.label === filterLabel}
          onPress={() => setFilterLabel(f.label)}
        />
      ))}
    </ScrollView>
  );

  const headerRight = (
    <View style={styles.headerRight}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Limites ideais"
        onPress={() => router.push('/parametros')}
        style={[
          styles.headerAction,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
        hitSlop={8}
      >
        <Settings2 size={22} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );

  const topBar = (
    <TopBar
      title="Testes"
      subtitle={activeAquarium?.name}
      titleSize="lg"
      showBack={false}
      scrolled={scrolled}
      right={headerRight}
    />
  );

  if (loadingAquariums || (queryEnabled && loadingMeasurements))
    return (
      <BlurredScreen>
        <Screen padding={false} safeArea={false}>
          {topBar}
          <HistorySkeleton />
        </Screen>
      </BlurredScreen>
    );

  if (aquariumsError) {
    return (
      <BlurredScreen>
        <Screen padding={false} safeArea={false}>
          {topBar}
          <ErrorState
            title="Erro ao carregar aquários"
            message="Não foi possível carregar seus aquários. Tente novamente."
          />
        </Screen>
      </BlurredScreen>
    );
  }

  if (measurementsError) {
    return (
      <BlurredScreen>
        <Screen padding={false} safeArea={false}>
          {topBar}
          <ErrorState
            title="Erro ao carregar medições"
            message="Não foi possível carregar o histórico de testes."
            onRetry={refetchMeasurements}
          />
        </Screen>
      </BlurredScreen>
    );
  }

  if (!aquariums || aquariums.length === 0) {
    return (
      <BlurredScreen>
        <Screen padding={false} safeArea={false}>
          {topBar}
          <EmptyState
            icon={<Plus size={40} color={colors.textMuted} />}
            title="Nenhum aquário cadastrado"
            message="Cadastre um aquário para registrar e acompanhar seus testes."
            action={
              <Button
                title="Criar aquário"
                onPress={() => router.push('/criar-aquario')}
                variant="primary"
              />
            }
          />
        </Screen>
      </BlurredScreen>
    );
  }

  const listHeader = (
    <View>
      <WaterQualityCard
        measurement={lastMeasurement}
        limits={effectiveLimits}
        aquariumType={activeAquarium?.type ?? 'freshwater'}
        aquariumName={activeAquarium?.name}
        aquariumVolume={activeAquarium?.volume}
      />

      <View style={styles.trendSection}>
        <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
          Tendência
        </Text>
        <View style={styles.trendChips}>{renderChips()}</View>
        {selectedParam?.key === null ? (
          allParamsTrend.length === 0 ? (
            <View
              style={[
                styles.chart,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text variant="bodySmall" color={colors.textSecondary} style={styles.chartEmpty}>
                Registre mais testes para comparar a tendência dos parâmetros.
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sparkRow}
            >
              {allParamsTrend.map((t) => {
                const latest = t.series[t.series.length - 1]?.value;
                return (
                  <View
                    key={t.key}
                    style={[
                      styles.sparkCard,
                      { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
                    ]}
                  >
                    <View style={styles.sparkHeader}>
                      <Text variant="caption" color={colors.textMuted}>
                        {t.label}
                      </Text>
                      <Text variant="caption" color={colors.textPrimary} style={styles.sparkValue}>
                        {latest !== undefined ? trimNumber(latest) : '—'}
                        {t.unit ? ` ${t.unit}` : ''}
                      </Text>
                    </View>
                    <TrendChart
                      data={t.series}
                      width={120}
                      height={44}
                      showLabels={false}
                      accessibilityLabel={`Tendência de ${t.label}`}
                    />
                  </View>
                );
              })}
            </ScrollView>
          )
        ) : showChart ? (
          <View
            style={[styles.chart, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text variant="bodySmall" color={colors.textPrimary} style={styles.chartHeader}>
              {chartTitle}
            </Text>
            <TrendChart
              data={trendData}
              width={Math.max(windowWidth - 48, 200)}
              height={140}
              accessibilityLabel={`Gráfico de ${chartTitle}`}
            />
          </View>
        ) : (
          <View
            style={[styles.chart, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text variant="bodySmall" color={colors.textSecondary} style={styles.chartEmpty}>
              Selecione um parâmetro acima para ver a tendência.
            </Text>
          </View>
        )}
      </View>

      <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
        Histórico
      </Text>
    </View>
  );

  return (
    <BlurredScreen>
      <Screen padding={false} safeArea={false}>
        {topBar}
        {measurements.length === 0 ? (
          <View style={styles.emptyWrap}>
            <EmptyState
              title="Nenhum teste realizado ainda"
              message="Registre seu primeiro teste para começar a acompanhar a qualidade da água."
            />
          </View>
        ) : (
          <SectionList
            style={styles.list}
            contentContainerStyle={styles.listContent}
            sections={sections}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MeasurementListItem
                item={item}
                statuses={evaluateAllParameters(item, effectiveLimits)}
                expanded={expandedId === item.id}
                onToggle={() => setExpandedId((cur) => (cur === item.id ? null : item.id))}
              />
            )}
            renderSectionHeader={({ section }) => (
              <Text variant="bodySmall" color={colors.textPrimary} style={styles.dateHeader}>
                {section.title}
              </Text>
            )}
            ListHeaderComponent={listHeader}
            stickySectionHeadersEnabled={false}
            showsVerticalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={32}
          />
        )}

        <Fab onPress={registerTest} accessibilityLabel="Nova medição" />
      </Screen>
    </BlurredScreen>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  emptyWrap: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendSection: {
    marginBottom: 24,
  },
  trendChips: {
    marginTop: 10,
    marginBottom: 12,
  },
  trendRow: {
    gap: 8,
    paddingRight: 16,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 8,
  },
  chart: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  chartHeader: {
    fontWeight: '600',
    marginBottom: 12,
  },
  chartEmpty: {
    paddingVertical: 20,
    textAlign: 'center',
  },
  sparkRow: {
    gap: 10,
    paddingRight: 16,
  },
  sparkCard: {
    minWidth: 132,
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    gap: 6,
  },
  sparkHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 6,
  },
  sparkValue: {
    fontWeight: '600',
  },
  dateHeader: {
    fontWeight: '600',
    paddingVertical: 10,
    textTransform: 'none',
    letterSpacing: 0,
  },
  item: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  expanded: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  expandedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  expandedParam: {
    flexBasis: '46%',
    flexGrow: 1,
    gap: 4,
  },
  expandedValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
  },
  notes: {
    marginTop: 10,
    lineHeight: 18,
  },
  monoValue: {
    fontWeight: '600',
    fontFamily: 'monospace',
  },
});
