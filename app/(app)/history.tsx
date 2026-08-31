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
import { AquariumPicker } from '../../src/components/aquarium/AquariumPicker';
import { Text } from '../../src/components/ui/Text';
import { TopBar } from '../../src/components/ui/TopBar';
import { Button } from '../../src/components/ui/Button';
import { Chip } from '../../src/components/ui/Chip';
import { StatusBadge } from '../../src/components/ui/StatusBadge';
import { Skeleton } from '../../src/components/ui/Skeleton';
import { Card } from '../../src/components/ui/Card';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { ErrorState } from '../../src/components/ui/ErrorState';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAquariums } from '../../src/hooks/useAquariums';
import { useSelectedAquarium } from '../../src/hooks/useSelectedAquarium';
import { useMeasurements } from '../../src/hooks/useMeasurements';
import { useEffectiveLimits } from '../../src/hooks/useParameterLimits';
import { useTopBarScroll } from '../../src/hooks/useTopBarScroll';
import { evaluateAllParameters, getStatusColor } from '../../src/utils/parameterRules';
import { Measurement, ParameterStatus, ParameterLimits } from '../../src/types/measurement';
import { TrendChart } from '../../src/components/ui/TrendChart';
import { Fab } from '../../src/components/ui/Fab';
import { Badge } from '../../src/components/ui/Badge';
import type { BadgeVariant } from '../../src/components/ui/Badge';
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

function paramCount(m: Measurement): number {
  return PARAM_KEYS.filter((k) => m[k] !== undefined && m[k] !== null).length;
}

function relativeTime(date: Date): string {
  const diffMs = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Agora';
  if (mins < 60) return `há ${mins}min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `há ${hours}h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'há 1 dia';
  return `há ${days} dias`;
}

function avgGapDays(ms: Measurement[]): number | null {
  if (ms.length < 2) return null;
  const newest = new Date(ms[0].measuredAt).getTime();
  const oldest = new Date(ms[ms.length - 1].measuredAt).getTime();
  if (oldest >= newest) return null;
  return (newest - oldest) / (1000 * 3600 * 24) / (ms.length - 1);
}

function formatFrequency(days: number): string {
  if (days < 1) return 'diário';
  const rounded = Math.round(days);
  if (rounded === 1) return 'a cada 1 dia';
  return `a cada ${rounded} dias`;
}

function testGaps(ms: Measurement[]): number[] {
  const gaps: number[] = [];
  for (let i = 0; i < ms.length - 1; i++) {
    const g = new Date(ms[i].measuredAt).getTime() - new Date(ms[i + 1].measuredAt).getTime();
    if (g > 3600000) gaps.push(g);
  }
  return gaps;
}

function regularityVariant(ms: Measurement[]): BadgeVariant {
  const gaps = testGaps(ms);
  if (gaps.length < 2) return 'neutral';
  const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  const variance = gaps.reduce((a, b) => a + (b - mean) * (b - mean), 0) / gaps.length;
  const cv = Math.sqrt(variance) / mean;
  return cv < 0.6 ? 'success' : 'warning';
}

function stabilityVariant(ms: Measurement[]): BadgeVariant {
  const window = ms.slice(0, 10);
  const series: Record<string, number[]> = {};
  for (const m of window) {
    for (const k of PARAM_KEYS) {
      const v = m[k];
      if (v !== undefined && v !== null) {
        if (!series[k]) series[k] = [];
        series[k].push(v);
      }
    }
  }
  const rels: number[] = [];
  for (const values of Object.values(series)) {
    if (values.length < 3) continue;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    if (mean === 0) continue;
    rels.push((max - min) / mean);
  }
  if (rels.length === 0) return 'neutral';
  const avg = rels.reduce((a, b) => a + b, 0) / rels.length;
  return avg < 0.2 ? 'success' : 'warning';
}

function trimNumber(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/** Faixa ideal legível do parâmetro. Ex.: "Ideal 22–30°C", "≤ 0.5 ppm". */
function rangeText(key: ParamKey, limits: ParameterLimits): string {
  const unit = PARAM_UI[key].unit ? ` ${PARAM_UI[key].unit}` : '';
  const { warningMin, warningMax } = limits;
  if (warningMin !== undefined && warningMax !== undefined)
    return `Ideal ${trimNumber(warningMin)}–${trimNumber(warningMax)}${unit}`;
  if (warningMax !== undefined) return `≤ ${trimNumber(warningMax)}${unit}`;
  if (warningMin !== undefined) return `≥ ${trimNumber(warningMin)}${unit}`;
  return unit ? `Em ${unit}` : '';
}

/** Variação vs o teste anterior, com seta. Retorna null quando sem comparação. */
function deltaText(
  key: ParamKey,
  current: Measurement,
  previous: Measurement | undefined
): { arrow: string; text: string; up: boolean; down: boolean } | null {
  if (!previous) return null;
  const now = current[key];
  const before = previous[key];
  if (now === undefined || now === null || before === undefined || before === null) return null;
  const diff = Math.round((now - before) * 100) / 100;
  const abs = `${trimNumber(Math.abs(now - before))}`;
  if (diff > 0) return { arrow: '▲', text: `+${abs} vs anterior`, up: true, down: false };
  if (diff < 0) return { arrow: '▼', text: `−${abs} vs anterior`, up: false, down: true };
  return { arrow: '·', text: 'sem variação', up: false, down: false };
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
  const { selectedId, setSelectedId } = useSelectedAquarium();
  const [filterLabel, setFilterLabel] = useState('Todos');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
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

  const sections = groupByDay(measurements);
  const lastMeasurement = measurements[0] ?? null;
  const previousMeasurement = measurements[1];
  const statuses = lastMeasurement
    ? evaluateAllParameters(lastMeasurement, effectiveLimits)
    : ({} as Record<string, ParameterStatus>);
  const lastParams = lastMeasurement
    ? PARAM_KEYS.filter((k) => lastMeasurement[k] !== undefined && lastMeasurement[k] !== null)
    : [];

  const freqDays = avgGapDays(measurements);
  const frequencyVariant: BadgeVariant =
    freqDays === null ? 'neutral' : freqDays <= 7 ? 'success' : 'warning';
  const frequencyText = freqDays === null ? null : formatFrequency(freqDays);

  const coverageCount = lastMeasurement ? paramCount(lastMeasurement) : 0;
  const coverageVariant: BadgeVariant =
    coverageCount === 0
      ? 'neutral'
      : coverageCount / PARAM_KEYS.length >= 0.5
        ? 'success'
        : 'warning';

  const regularityVariantValue = regularityVariant(measurements);
  const stabilityVariantValue = stabilityVariant(measurements);
  const regularityText =
    regularityVariantValue === 'success'
      ? 'Regular'
      : regularityVariantValue === 'warning'
        ? 'Irregular'
        : null;
  const stabilityText =
    stabilityVariantValue === 'success'
      ? 'Estável'
      : stabilityVariantValue === 'warning'
        ? 'Variando'
        : null;

  const metrics = [
    frequencyText
      ? { key: 'frequencia', label: 'Frequência', value: frequencyText, variant: frequencyVariant }
      : null,
    coverageCount > 0
      ? {
          key: 'cobertura',
          label: 'Cobertura',
          value: `${coverageCount}/${PARAM_KEYS.length}`,
          variant: coverageVariant,
        }
      : null,
    regularityText
      ? {
          key: 'regularidade',
          label: 'Regularidade',
          value: regularityText,
          variant: regularityVariantValue as BadgeVariant,
        }
      : null,
    stabilityText
      ? {
          key: 'estabilidade',
          label: 'Estabilidade',
          value: stabilityText,
          variant: stabilityVariantValue as BadgeVariant,
        }
      : null,
  ].filter(
    (m): m is { key: string; label: string; value: string; variant: BadgeVariant } => m !== null
  );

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
      {activeAquarium && (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Trocar aquário (atual: ${activeAquarium.name})`}
          onPress={() => setPickerOpen(true)}
          style={[
            styles.switcherChip,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text
            variant="caption"
            color={colors.textPrimary}
            numberOfLines={1}
            style={styles.switcherName}
          >
            {activeAquarium.name}
          </Text>
          <ChevronDown size={14} color={colors.textMuted} />
        </TouchableOpacity>
      )}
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
      {lastMeasurement ? (
        <Card style={styles.lastCard}>
          <View style={styles.lastHeader}>
            <View style={{ flex: 1 }}>
              <Text variant="caption" color={colors.textMuted} style={styles.sectionLabel}>
                Estado atual da água
              </Text>
              <Text variant="bodySmall" color={colors.textPrimary} style={styles.lastDate}>
                {relativeTime(lastMeasurement.measuredAt)}
                {' · '}
                {new Date(lastMeasurement.measuredAt).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: 'short',
                })}
              </Text>
            </View>
          </View>

          {lastParams.length === 0 ? (
            <Text variant="bodySmall" color={colors.textSecondary} style={styles.metricsHint}>
              Este teste não trouxe parâmetros. Registre uma nova medição para ver a interpretação.
            </Text>
          ) : (
            <View style={styles.currentGrid}>
              {lastParams.map((key) => {
                const value = lastMeasurement[key] as number;
                const status = statuses[key];
                const delta = deltaText(key, lastMeasurement, previousMeasurement ?? undefined);
                return (
                  <View
                    key={key}
                    style={[styles.currentParam, { borderColor: colors.borderSubtle }]}
                  >
                    <View style={styles.currentParamHead}>
                      <Text variant="caption" color={colors.textMuted}>
                        {PARAM_UI[key].label}
                      </Text>
                      <StatusBadge status={status} size="sm" />
                    </View>
                    <View style={styles.currentValueRow}>
                      <Text variant="mono" color={colors.textPrimary} style={styles.currentValue}>
                        {trimNumber(value)}
                      </Text>
                      {PARAM_UI[key].unit ? (
                        <Text variant="caption" color={colors.textMuted}>
                          {PARAM_UI[key].unit}
                        </Text>
                      ) : null}
                    </View>
                    <Text variant="caption" color={colors.textMuted} style={styles.currentRange}>
                      {rangeText(key, effectiveLimits[key])}
                    </Text>
                    {delta ? (
                      <Text
                        variant="caption"
                        color={colors.textSecondary}
                        style={styles.currentDelta}
                      >
                        {delta.arrow} {delta.text}
                      </Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          )}
        </Card>
      ) : null}

      {lastMeasurement && metrics.length > 0 ? (
        <View style={styles.qualitySection}>
          <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
            Qualidade do acompanhamento
          </Text>
          <View style={styles.metricsGrid}>
            {metrics.map((m) => (
              <View key={m.key} style={[styles.metricCell, { borderColor: colors.border }]}>
                <Text variant="caption" color={colors.textMuted}>
                  {m.label}
                </Text>
                <Badge variant={m.variant}>{m.value}</Badge>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.trendSection}>
        <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
          Tendência
        </Text>
        <View style={styles.trendChips}>{renderChips()}</View>
        {showChart ? (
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

      <AquariumPicker
        visible={pickerOpen}
        aquariums={aquariums ?? []}
        selectedId={activeId}
        onClose={() => setPickerOpen(false)}
        onSelect={(id) => {
          setSelectedId(id);
          setPickerOpen(false);
        }}
        onAddNew={() => {
          setPickerOpen(false);
          router.push('/criar-aquario');
        }}
      />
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
  switcherChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 9999,
    borderWidth: 1,
    maxWidth: 150,
    height: 40,
  },
  switcherName: {
    flexShrink: 1,
    fontWeight: '500',
  },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionLabel: {
    marginBottom: 2,
  },
  lastCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 24,
  },
  lastHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  lastDate: {
    marginTop: 2,
  },
  currentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  currentParam: {
    flexBasis: '46%',
    flexGrow: 1,
    gap: 4,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  currentParamHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  currentValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  currentValue: {
    fontSize: 20,
    fontWeight: '600',
  },
  currentRange: {
    marginTop: 2,
  },
  currentDelta: {
    marginTop: 2,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metricCell: {
    flexBasis: '46%',
    flexGrow: 1,
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  metricsHint: {
    marginTop: 12,
    lineHeight: 16,
  },
  qualitySection: {
    marginBottom: 24,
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
