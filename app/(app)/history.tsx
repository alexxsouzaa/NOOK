import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SectionList,
  Modal,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
import { healthScore } from '../../src/utils/healthScore';
import { Measurement, ParameterStatus } from '../../src/types/measurement';
import { Plus, ChevronDown, Settings2, Check } from 'reicon-react-native';

type ParamKey = 'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh' | 'gh' | 'tds';

type TrendParamKey = ParamKey | 'health';

type PeriodKey = '24h' | '7d' | '30d' | '1y' | 'custom' | 'all';

/** Valores de exibição e duração (ms) dos períodos fixos. */
const PERIODS: { key: PeriodKey; label: string; ms?: number }[] = [
  { key: '24h', label: '24h', ms: 24 * 3600 * 1000 },
  { key: '7d', label: '7 dias', ms: 7 * 24 * 3600 * 1000 },
  { key: '30d', label: '30 dias', ms: 30 * 24 * 3600 * 1000 },
  { key: '1y', label: '1 ano', ms: 365 * 24 * 3600 * 1000 },
  { key: 'custom', label: 'Personalizado' },
  { key: 'all', label: 'Tudo' },
];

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

/** Rótulo de um parâmetro de tendência (inclui o indicador de saúde). */
function trendLabel(key: TrendParamKey): string {
  return key === 'health' ? 'Saúde do Aquário' : PARAM_UI[key].label;
}

function trendUnit(key: TrendParamKey): string {
  return key === 'health' ? 'pts' : PARAM_UI[key].unit;
}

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

// Input compacto de data (dd/mm/aaaa) para o período personalizado.
function InputCustom({
  value,
  onChangeText,
  placeholder,
  invalid,
}: {
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  invalid?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.customInput, { borderColor: invalid ? colors.danger : colors.border }]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType="number-pad"
        maxLength={10}
        style={{ color: colors.textPrimary, fontSize: 13, flex: 1, paddingVertical: 0 }}
      />
    </View>
  );
}

export default function HistoryScreen() {
  const { colors } = useTheme();
  const { data: aquariums, isLoading: loadingAquariums, isError: aquariumsError } = useAquariums();
  const { selectedId } = useSelectedAquarium();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [trendParam, setTrendParam] = useState<TrendParamKey>('health');
  const [period, setPeriod] = useState<PeriodKey>('30d');
  const [paramModalOpen, setParamModalOpen] = useState(false);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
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

  // --- Filtro de período + dados da tendência ---
  const { trendData, customValid, customStartTs, customEndTs } = React.useMemo<{
    trendData: { value: number; label: string }[];
    customValid: boolean;
    customStartTs: number | null;
    customEndTs: number | null;
  }>(() => {
    const periodMs = PERIODS.find((p) => p.key === period)?.ms;
    // "Personalizado": converte as datas de texto (dd/mm/aaaa) em timestamps.
    const parseBR = (v: string): number | null => {
      const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v.trim());
      if (!m) return null;
      const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
      return Number.isNaN(d.getTime()) ? null : d.getTime();
    };
    const customStartTsValue = customStart.trim() ? parseBR(customStart) : null;
    const customEndTsValue = customEnd.trim() ? parseBR(customEnd) : null;
    // Referência de "agora" = data da medição mais recente (fonte pura, estável entre renders).
    const lastTs = measurements.reduce<number | null>(
      (acc, m) => Math.max(acc ?? 0, new Date(m.measuredAt).getTime()),
      null
    );
    const refNow = lastTs ?? 0;
    const rangeStart =
      period === 'custom' ? customStartTsValue : period === 'all' ? null : refNow - (periodMs ?? 0);
    const rangeEnd = period === 'custom' ? customEndTsValue : null;

    /** Extrai o valor (numérico) de uma medição conforme o parâmetro de tendência. */
    const valueFor = (m: Measurement, key: TrendParamKey): number | null =>
      key === 'health'
        ? healthScore(m, effectiveLimits)
        : ((m[key] as number | null | undefined) ?? null);

    const inRange = (m: Measurement): boolean => {
      const t = new Date(m.measuredAt).getTime();
      if (rangeStart !== null && t < rangeStart) return false;
      if (rangeEnd !== null && t > rangeEnd) return false;
      return true;
    };

    const data = measurements
      .filter(inRange)
      .filter((m) => valueFor(m, trendParam) !== null)
      .map((m) => ({
        value: valueFor(m, trendParam) as number,
        label: new Date(m.measuredAt).toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      }))
      .reverse()
      .slice(-100);

    const valid =
      period !== 'custom' ||
      (customStartTsValue !== null &&
        customEndTsValue !== null &&
        customEndTsValue >= customStartTsValue);

    return {
      trendData: data,
      customValid: valid,
      customStartTs: customStartTsValue,
      customEndTs: customEndTsValue,
    };
  }, [measurements, period, customStart, customEnd, trendParam, effectiveLimits]);
  const showChart = customValid && trendData.length >= 2;
  const chartTitle = trendParam
    ? `${trendLabel(trendParam)}${trendUnit(trendParam) ? ` (${trendUnit(trendParam)})` : ''} · ${PERIODS.find((p) => p.key === period)?.label ?? ''}`
    : '';

  // --- Parâmetros disponíveis para seleção no modal (respeita o que já foi medido). ---
  const measuredParams = PARAM_KEYS.filter((k) =>
    measurements.some((m) => m[k] !== undefined && m[k] !== null)
  );
  const selectableParams: TrendParamKey[] = ['health', ...measuredParams];

  const sections = groupByDay(measurements);
  const lastMeasurement = measurements[0] ?? null;

  const registerTest = () => {
    if (activeId) router.push(`/(app)/aquarium/${activeId}/measurements`);
  };

  const renderPeriodPills = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.trendRow}
    >
      {PERIODS.map((p) => (
        <Chip
          key={p.key}
          label={p.label}
          selected={p.key === period}
          onPress={() => setPeriod(p.key)}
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
        <View style={styles.trendHeader}>
          <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
            Tendências
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`Parâmetro: ${trendLabel(trendParam)}`}
            onPress={() => setParamModalOpen(true)}
            style={[
              styles.paramButton,
              { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
            ]}
          >
            <Text variant="caption" color={colors.textSecondary} style={styles.paramButtonText}>
              {trendLabel(trendParam)}
            </Text>
            <ChevronDown size={14} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.trendChips}>{renderPeriodPills()}</View>

        {period === 'custom' ? (
          <View style={styles.customRow}>
            <Text variant="caption" color={colors.textMuted}>
              De
            </Text>
            <InputCustom
              value={customStart}
              onChangeText={setCustomStart}
              placeholder="dd/mm/aaaa"
              invalid={
                customStart.trim().length > 0 &&
                (customStartTs === null || (customEndTs !== null && customStartTs > customEndTs))
              }
            />
            <Text variant="caption" color={colors.textMuted}>
              até
            </Text>
            <InputCustom
              value={customEnd}
              onChangeText={setCustomEnd}
              placeholder="dd/mm/aaaa"
              invalid={
                customEnd.trim().length > 0 &&
                (customEndTs === null || (customStartTs !== null && customEndTs < customStartTs))
              }
            />
          </View>
        ) : null}

        {!customValid ? (
          <View
            style={[styles.chart, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text variant="bodySmall" color={colors.textSecondary} style={styles.chartEmpty}>
              Informe um período válido (data final após a inicial) para ver a tendência.
            </Text>
          </View>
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
              Não existem dados suficientes para {trendLabel(trendParam)} no período selecionado.
              Altere o parâmetro ou o período para continuar.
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

      {/* Modal de seleção de parâmetro da tendência */}
      <Modal
        visible={paramModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setParamModalOpen(false)}
      >
        <SafeAreaView style={{ flex: 1 }}>
          <TouchableOpacity
            style={[styles.sheetOverlay, { backgroundColor: colors.overlay }]}
            activeOpacity={1}
            onPress={() => setParamModalOpen(false)}
            accessibilityLabel="Fechar"
          />
          <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
            <View style={[styles.sheetHandle, { backgroundColor: colors.borderStrong }]} />
            <Text variant="h3" color={colors.textPrimary} style={styles.sheetTitle}>
              Parâmetro da tendência
            </Text>
            <ScrollView contentContainerStyle={styles.sheetBody}>
              {selectableParams.length === 0 ? (
                <Text variant="bodySmall" color={colors.textMuted}>
                  Registre medições para escolher um parâmetro.
                </Text>
              ) : (
                selectableParams.map((key) => {
                  const active = key === trendParam;
                  return (
                    <TouchableOpacity
                      key={key}
                      accessibilityRole="button"
                      accessibilityLabel={trendLabel(key)}
                      accessibilityState={{ selected: active }}
                      onPress={() => {
                        setTrendParam(key);
                        setParamModalOpen(false);
                      }}
                      style={[
                        styles.paramItem,
                        {
                          backgroundColor: colors.surface,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <View style={styles.paramItemInfo}>
                        <Text
                          variant="body"
                          color={colors.textPrimary}
                          style={styles.paramItemName}
                        >
                          {trendLabel(key)}
                        </Text>
                        {key !== 'health' ? (
                          <Text variant="caption" color={colors.textMuted}>
                            {trendUnit(key)}
                          </Text>
                        ) : null}
                      </View>
                      {active && <Check size={20} color={colors.primary} />}
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>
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
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  paramButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 9999,
    borderWidth: 1,
  },
  paramButtonText: {
    fontWeight: '600',
    maxWidth: 160,
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  customInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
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
  sheetOverlay: {
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 24,
    maxHeight: '70%',
  },
  sheetHandle: {
    width: 32,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 6,
  },
  sheetTitle: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sheetBody: {
    padding: 20,
    gap: 8,
  },
  paramItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  paramItemInfo: {
    flex: 1,
  },
  paramItemName: {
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
