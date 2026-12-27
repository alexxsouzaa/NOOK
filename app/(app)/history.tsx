import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, useWindowDimensions, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { BlurredScreen } from '~/components/navigation/blurTarget';
import { Text } from '~/components/ui/Text';
import { TopBar } from '~/components/ui/TopBar';
import { Button } from '~/components/ui/Button';
import { PeriodTabs } from '~/components/ui/PeriodTabs';
import { ParameterSelector } from '~/components/ui/ParameterSelector';
import { Card } from '~/components/ui/Card';
import { ListCard } from '~/components/ui/ListCard';
import { Input } from '~/components/ui/Input';
import { Skeleton } from '~/components/ui/Skeleton';
import { EmptyState } from '~/components/ui/EmptyState';
import { ErrorState } from '~/components/ui/ErrorState';
import { TrendChart } from '~/components/ui/TrendChart';
import { Fab } from '~/components/ui/Fab';
import { WaterQualityCard } from '~/components/ui/WaterQualityCard';
import { Sheet } from '~/components/ui/Sheet';
import { useTheme } from '~/theme/ThemeContext';
import { radius, spacing, typography } from '~/theme';
import { useAquariums } from '~/hooks/useAquariums';
import { useSelectedAquarium } from '~/hooks/useSelectedAquarium';
import { useMeasurements } from '~/hooks/useMeasurements';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { healthScore } from '~/utils/healthScore';
import { trendInterpretation } from '~/utils/trendInterpretation';
import { periodBounds, groupByPeriod } from '~/utils/timeGrouping';
import { Measurement } from '~/types/measurement';
import {
  Plus,
  Drops,
  Settings2,
  Check,
  Flask,
  ChevronRight,
  Inbox,
  ArrowUp,
  ArrowDown,
  Minus,
} from 'reicon-react-native';

type ParamKey = 'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh' | 'gh' | 'tds';

type TrendParamKey = ParamKey | 'health';

type PeriodKey = '24h' | '7d' | '30d' | '1y' | 'all';

/** Quantidade máxima de medições exibida no card de histórico (o restante fica em "Ver completo"). */
const HISTORY_LIMIT = 10;

/** Valores de exibição e duração (ms) dos períodos fixos. */
const PERIODS: { key: PeriodKey; label: string; ms?: number }[] = [
  { key: '24h', label: '24h', ms: 24 * 3600 * 1000 },
  { key: '7d', label: '7 dias', ms: 7 * 24 * 3600 * 1000 },
  { key: '30d', label: '30 dias', ms: 30 * 24 * 3600 * 1000 },
  { key: '1y', label: '1 ano', ms: 365 * 24 * 3600 * 1000 },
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

/** Amplitude mínima do eixo Y por parâmetro, compatível com a escala de cada grandeza. */
const TREND_MIN_SPAN: Record<TrendParamKey, number> = {
  health: 20,
  temperature: 8,
  ph: 3,
  ammonia: 0.6,
  nitrite: 0.6,
  nitrate: 20,
  kh: 6,
  gh: 8,
  tds: 100,
};

/** Rótulo de um parâmetro de tendência (inclui o indicador de saúde). */
function trendLabel(key: TrendParamKey): string {
  return key === 'health' ? 'Saúde do Aquário' : PARAM_UI[key].label;
}

function trendUnit(key: TrendParamKey): string {
  return key === 'health' ? 'pts' : PARAM_UI[key].unit;
}

/** Data e hora completas em pt-BR: "26/12 14:30" (mesmo padrão de Atividades recentes). */
function formatDateTime(value: Date | number | string): string {
  const d = new Date(value);
  const date = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const time = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${date} ${time}`;
}

function MeasurementListItem({
  item,
  onPress,
  showDivider,
}: {
  item: Measurement;
  onPress: () => void;
  showDivider: boolean;
}) {
  const { colors } = useTheme();
  const dateTimeLabel = formatDateTime(item.measuredAt);
  const keys = PARAM_KEYS.filter((k) => item[k] !== undefined && item[k] !== null);

  // Parâmetros com valor, formatados como "pH 7.2 · Amônia 0.5".
  const summary = keys
    .slice(0, 3)
    .map((k) => `${PARAM_UI[k].label} ${trimNum(item[k] as number)}`)
    .join(' · ');
  const subtitle = keys.length > 0 ? summary : 'Sem parâmetros registrados';

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={`Medição registrada em ${dateTimeLabel}. ${subtitle}. Toque para abrir.`}
      onPress={onPress}
      style={[styles.row, showDivider && { borderTopWidth: 1, borderTopColor: colors.border }]}
    >
      <View style={styles.rowIcon}>
        <Flask size={16} color={colors.info} />
      </View>
      <View style={styles.rowLines}>
        <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Medição registrada</Text>
        <Text style={[styles.rowSubtitle, { color: colors.textMuted }]}>{subtitle}</Text>
      </View>
      <View style={styles.rowTrailingWrap}>
        <Text style={[styles.rowTrailing, { color: colors.textMuted }]}>{dateTimeLabel}</Text>
        <ChevronRight size={14} color={colors.textMuted} />
      </View>
    </TouchableOpacity>
  );
}

function trimNum(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/** Rótulo do eixo X com granularidade compatível com o período. */
function formatPointLabel(ts: number, period: PeriodKey): string {
  const d = new Date(ts);
  if (period === '24h') {
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }
  if (period === '1y' || period === 'all') {
    return d.toLocaleDateString('pt-BR', { month: '2-digit', year: '2-digit' });
  }
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

/** Cor do tom de um veredito de tendência. */
function trendToneColor(
  tone: 'success' | 'danger' | 'warning' | 'neutral',
  colors: ReturnType<typeof useTheme>['colors']
) {
  return tone === 'success'
    ? colors.success
    : tone === 'danger'
      ? colors.danger
      : tone === 'warning'
        ? colors.warning
        : colors.textMuted;
}

/** Fundo semântico de um veredito de tendência. */
function trendToneBgColor(
  tone: 'success' | 'danger' | 'warning' | 'neutral',
  colors: ReturnType<typeof useTheme>['colors']
) {
  return tone === 'success'
    ? colors.successBg
    : tone === 'danger'
      ? colors.dangerBg
      : tone === 'warning'
        ? colors.warningBg
        : colors.neutralBg;
}

/** Setinha de direção da tendência. */
function IconTrend({ icon, color }: { icon: 'up' | 'down' | 'flat'; color?: string }) {
  if (icon === 'up') return <ArrowUp size={16} color={color} />;
  if (icon === 'down') return <ArrowDown size={16} color={color} />;
  return <Minus size={16} color={color} />;
}

function HistorySkeleton() {
  return (
    <View style={styles.skeletonContent}>
      <Card gap={spacing[2]}>
        <Skeleton width="45%" height={12} borderRadius={radius.xs} />
        <Skeleton width="100%" height={96} borderRadius={radius.card} />
      </Card>
      <Card gap={spacing[3]}>
        <Skeleton width="35%" height={14} borderRadius={radius.xs} />
        <Skeleton width="100%" height={32} borderRadius={radius.full} />
        <Skeleton width="100%" height={140} borderRadius={radius.card} />
      </Card>
      <Card gap={spacing[3]}>
        <Skeleton width="30%" height={12} borderRadius={radius.xs} />
        {Array.from({ length: 3 }).map((_, i) => (
          <View key={i} style={styles.skeletonRow}>
            <Skeleton width={16} height={16} borderRadius={radius.xs} />
            <View style={styles.skeletonRowLines}>
              <Skeleton width="45%" height={12} borderRadius={radius.xs} />
              <Skeleton width="70%" height={11} borderRadius={radius.xs} />
            </View>
          </View>
        ))}
      </Card>
    </View>
  );
}

/** Máscara automática dd/mm/aaaa a partir de dígitos digitados. */
function maskDate(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export default function HistoryScreen() {
  const { colors } = useTheme();

  const PARAM_ICONS: Record<TrendParamKey, React.ReactNode> = {
    health: <Drops size={16} color={colors.textMuted} />,
    temperature: <Drops size={16} color={colors.textMuted} />,
    ph: <Flask size={16} color={colors.textMuted} />,
    ammonia: <Drops size={16} color={colors.textMuted} />,
    nitrite: <Drops size={16} color={colors.textMuted} />,
    nitrate: <Drops size={16} color={colors.textMuted} />,
    kh: <Flask size={16} color={colors.textMuted} />,
    gh: <Flask size={16} color={colors.textMuted} />,
    tds: <Drops size={16} color={colors.textMuted} />,
  };
  const {
    data: aquariums,
    isLoading: loadingAquariums,
    isError: aquariumsError,
    refetch: refetchAquariums,
  } = useAquariums();
  const { selectedId } = useSelectedAquarium();
  const [trendParam, setTrendParam] = useState<TrendParamKey>('health');
  const [period, setPeriod] = useState<PeriodKey>('7d');
  const [paramModalOpen, setParamModalOpen] = useState(false);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const { width: windowWidth } = useWindowDimensions();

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
  const { trendData, customValid, customStartTs, customEndTs, trendTruncated, trendRange } =
    React.useMemo<{
      trendData: { value: number; label: string }[];
      customValid: boolean;
      customStartTs: number | null;
      customEndTs: number | null;
      trendTruncated: boolean;
      trendRange: string | null;
    }>(() => {
      const periodMs = PERIODS.find((p) => p.key === period)?.ms;
      // "Personalizado": converte as datas de texto (dd/mm/aaaa) em timestamps.
      const parseBR = (v: string): number | null => {
        const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v.trim());
        if (!m) return null;
        const day = Number(m[1]);
        const month = Number(m[2]);
        const year = Number(m[3]);
        const d = new Date(year, month - 1, day);
        // Rejeita datas que o Date normaliza silenciosamente (ex.: 31/02/2026 → 03/03).
        if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
          return null;
        }
        return d.getTime();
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
        period === 'all'
          ? null
          : refNow - (periodMs ?? 0);
      const rangeEnd = null;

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

      const filteredMs = measurements
        .filter(inRange)
        .filter((m) => valueFor(m, trendParam) !== null);

      // Intervalo de datas reais do período (para o rótulo "período claramente definido", §21).
      let trendRange: string | null = null;
      if (filteredMs.length > 0) {
        let minTs = Infinity;
        let maxTs = -Infinity;
        for (const m of filteredMs) {
          const t = new Date(m.measuredAt).getTime();
          if (t < minTs) minTs = t;
          if (t > maxTs) maxTs = t;
        }
        const fmt = (ts: number) =>
          new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
        trendRange = minTs === maxTs ? fmt(minTs) : `${fmt(minTs)} – ${fmt(maxTs)}`;
      }

      const allFiltered = filteredMs.map((m) => ({
        value: valueFor(m, trendParam) as number,
        label: formatPointLabel(new Date(m.measuredAt).getTime(), period),
      }));

      const data = allFiltered.reverse().slice(-100);

      const valid = true;

      return {
        trendData: data,
        customValid: valid,
        customStartTs: customStartTsValue,
        customEndTs: customEndTsValue,
        trendRange,
        trendTruncated: allFiltered.length > 100,
      };
    }, [measurements, period, customStart, customEnd, trendParam, effectiveLimits]);
  // Só sinaliza erro com a data completa, para não acusar erro durante a digitação.
  const startInvalid =
    customStart.length === 10 &&
    (customStartTs === null || (customEndTs !== null && customStartTs > customEndTs));
  const endInvalid =
    customEnd.length === 10 &&
    (customEndTs === null || (customStartTs !== null && customEndTs < customStartTs));
  const showChart = customValid && trendData.length >= 2;
  const interpretation = showChart
    ? trendInterpretation(
        trendParam,
        trendData,
        effectiveLimits,
        trendParam === 'health'
          ? { netPositive: true, label: trendLabel(trendParam), unit: trendUnit(trendParam) }
          : {
              downIsGood:
                trendParam === 'ammonia' || trendParam === 'nitrite' || trendParam === 'nitrate',
              label: trendLabel(trendParam),
              unit: trendUnit(trendParam),
            }
      )
    : null;
  // O parâmetro já aparece no seletor do cabeçalho; o rótulo do período é usado
  // apenas para acessibilidade/label do gráfico (não é mais renderizado como título visual).
  const chartTitle = PERIODS.find((p) => p.key === period)?.label ?? '';
  const chartAccessibleTitle = `${trendLabel(trendParam)}${
    trendUnit(trendParam) ? ` (${trendUnit(trendParam)})` : ''
  } · ${chartTitle}`;
  const chartLimits = trendParam === 'health' ? undefined : effectiveLimits[trendParam];
  const unitText = trendUnit(trendParam) ? ` ${trendUnit(trendParam)}` : '';
  const lastValue = trendData[trendData.length - 1]?.value;
  const idealBandText =
    chartLimits?.warningMin !== undefined && chartLimits?.warningMax !== undefined
      ? ` Faixa ideal: ${trimNum(chartLimits.warningMin)} a ${trimNum(chartLimits.warningMax)}${unitText}.`
      : chartLimits?.warningMax !== undefined
        ? ` Limite máximo ideal: ${trimNum(chartLimits.warningMax)}${unitText}.`
        : chartLimits?.warningMin !== undefined
          ? ` Limite mínimo ideal: ${trimNum(chartLimits.warningMin)}${unitText}.`
          : '';
  const chartA11yLabel = `Gráfico de ${chartAccessibleTitle}. ${trendData.length} registros.${
    lastValue !== undefined ? ` Último valor: ${trimNum(lastValue)}${unitText}.` : ''
  }${idealBandText}`;

  // --- Parâmetros disponíveis para seleção no modal (respeita o que já foi medido). ---
  const measuredParams = PARAM_KEYS.filter((k) =>
    measurements.some((m) => m[k] !== undefined && m[k] !== null)
  );
  const selectableParams: TrendParamKey[] = ['health', ...measuredParams];

  const trendMemo = React.useMemo(() => {
    const refDate = new Date(measurements[0]?.measuredAt ?? 0);
    const bounds = periodBounds(refDate);
    // Limita a seção de histórico às medições mais recentes (o restante fica em "Ver completo").
    const sections = groupByPeriod(measurements.slice(0, HISTORY_LIMIT), bounds, (m) =>
      new Date(m.measuredAt).getTime()
    );
    return { sections, bounds };
  }, [measurements]);
  const { sections } = trendMemo;

  const lastMeasurement = measurements[0] ?? null;

  const registerTest = () => {
    if (activeId) router.push(`/(app)/aquarium/${activeId}/measurements`);
  };

  const renderPeriodPills = () => (
    <PeriodTabs
      tabs={PERIODS.map((p) => ({ key: p.key, label: p.label }))}
      value={period}
      onValueChange={(v) => setPeriod(v as PeriodKey)}
      style={styles.trendRow}
    />
  );

  const topBar = (
    <TopBar
      title="Testes"
      titleSize="lg"
      subtitle="Gerencie seus testes"
      showBack={false}
      right={
        <View style={styles.headerActions}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Limites ideais"
            onPress={() => router.push('/parameters')}
            style={[styles.headerAction, { backgroundColor: colors.surface }]}
            hitSlop={8}
          >
            <Settings2 size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
      }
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
            onRetry={refetchAquariums}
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
            icon={<Drops size={30} color={colors.primary} />}
            title="Nenhum aquário cadastrado"
            message="Cadastre um aquário para registrar e acompanhar seus testes."
            action={
              <Button onPress={() => router.push('/create-aquarium')}>
                <Plus size={18} color={colors.onPrimary} />
                <Text>Criar primeiro aquário</Text>
              </Button>
            }
          />
        </Screen>
      </BlurredScreen>
    );
  }

  const historyTitle = `Histórico${measurements.length > HISTORY_LIMIT ? ` · ${HISTORY_LIMIT}` : ''}`;
  // 16px de margem da tela + 16px de padding do Card + 1px de borda de cada lado.
  const chartWidth = Math.max(windowWidth - 66, 200);

  const content = (
    <View style={styles.content}>
      <WaterQualityCard
        measurement={lastMeasurement}
        limits={effectiveLimits}
        aquariumType={activeAquarium?.type ?? 'freshwater'}
        aquariumName={activeAquarium?.name}
        aquariumVolume={activeAquarium?.volume}
      />

      <Card gap={spacing[3]}>
        <View style={styles.headerRow}>
          <View style={styles.headerTitleGroup}>
            <View style={styles.headerTitleLines}>
              <Text variant="body" style={styles.headerTitle}>
                Tendências
              </Text>
              {trendRange ? (
                <Text variant="caption" color={colors.textMuted}>
                  {chartTitle} · {trendRange}
                </Text>
              ) : null}
            </View>
          </View>
          <ParameterSelector
            label={trendLabel(trendParam)}
            accessibilityLabel={`Selecionar parâmetro de tendência: ${trendLabel(trendParam)}`}
            onPress={() => setParamModalOpen(true)}
          />
        </View>

        <View style={styles.trendChips}>{renderPeriodPills()}</View>

        {!customValid ? (
          <View
            style={[
              styles.chartState,
              { backgroundColor: colors.surfaceSecondary, borderColor: colors.borderStrong },
            ]}
          >
            <Text variant="bodySmall" color={colors.textSecondary} style={styles.chartEmpty}>
              Informe um período válido (data final igual ou posterior à inicial) para ver a
              tendência.
            </Text>
          </View>
        ) : showChart ? (
          <View style={styles.chartWrap}>
            {['30d', '1y', 'all'].includes(period) ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingRight: spacing[4] }}
              >
                <TrendChart
                  data={trendData}
                  width={Math.max(chartWidth, trendData.length * 32)}
                  height={140}
                  color={colors.primary}
                  limits={chartLimits}
                  minSpan={TREND_MIN_SPAN[trendParam]}
                  showAxis
                  formatValue={trimNum}
                  unit={trendUnit(trendParam)}
                  accessibilityLabel={chartA11yLabel}
                />
              </ScrollView>
            ) : (
              <TrendChart
                data={trendData}
                width={chartWidth}
                height={140}
                color={colors.primary}
                limits={chartLimits}
                minSpan={TREND_MIN_SPAN[trendParam]}
                showAxis
                formatValue={trimNum}
                unit={trendUnit(trendParam)}
                accessibilityLabel={chartA11yLabel}
              />
            )}
            {interpretation ? (
              <View
                style={[
                  styles.trendInterpret,
                  { backgroundColor: trendToneBgColor(interpretation.tone, colors) },
                ]}
              >
                <IconTrend
                  icon={interpretation.icon}
                  color={trendToneColor(interpretation.tone, colors)}
                />
                <View style={styles.trendInterpretBody}>
                  <Text variant="label" color={trendToneColor(interpretation.tone, colors)}>
                    {interpretation.title}
                  </Text>
                  <Text variant="caption" color={colors.textSecondary}>
                    {interpretation.detail}
                  </Text>
                </View>
              </View>
            ) : null}
            {trendTruncated ? (
              <Text variant="caption" color={colors.textMuted} style={styles.chartTruncated}>
                Exibindo os 100 registros mais recentes do período.
              </Text>
            ) : null}
          </View>
        ) : (
          <View
            style={[
              styles.chartState,
              { backgroundColor: colors.surfaceSecondary, borderColor: colors.borderStrong },
            ]}
          >
            <Text variant="bodySmall" color={colors.textSecondary} style={styles.chartEmpty}>
              {measurements.length === 0
                ? `Registre seu primeiro teste para acompanhar a tendência de ${trendLabel(trendParam)}.`
                : `Ainda não há registros suficientes de ${trendLabel(trendParam)} neste período. Altere o parâmetro ou o período, ou registre um novo teste.`}
            </Text>
            <Button size="sm" onPress={registerTest}>
              <Plus size={16} color={colors.onPrimary} />
              <Text>Registrar teste</Text>
            </Button>
          </View>
        )}
      </Card>

      <ListCard>
        <ListCard.Header>
          <View style={styles.headerRow}>
            <Text variant="body" style={styles.headerTitle}>
              {historyTitle}
            </Text>
          </View>
        </ListCard.Header>
        <ListCard.Body>
          {sections.length === 0 ? (
            <View style={styles.emptyBlock}>
              <View style={[styles.emptyIcon, { backgroundColor: colors.surfaceSecondary }]}>
                <Inbox size={20} color={colors.textMuted} />
              </View>
              <Text style={[styles.emptyText, { color: colors.textPrimary }]}>
                Nenhuma medição registrada ainda.
              </Text>
              <Text style={[styles.emptyHint, { color: colors.textMuted }]}>
                Registre um teste para acompanhar a qualidade da água.
              </Text>
              <Button
                onPress={registerTest}
                variant="secondary"
                size="sm"
                style={styles.emptyAction}
              >
                <Text>Registrar medição</Text>
              </Button>
            </View>
          ) : (
            sections.map((section) => (
              <View key={section.title} style={styles.sectionGroup}>
                <Text
                  variant="caption"
                  style={[styles.sectionTitle, { color: colors.textSecondary }]}
                >
                  {section.title}
                </Text>
                {section.data.map((item, i) => (
                  <MeasurementListItem
                    key={item.id}
                    item={item}
                    showDivider={i > 0}
                    onPress={() =>
                      router.push(`/(app)/aquarium/${activeId}/measurement/${item.id}`)
                    }
                  />
                ))}
              </View>
            ))
          )}
        </ListCard.Body>
      </ListCard>
    </View>
  );

  return (
    <BlurredScreen>
      <Screen padding={false} safeArea={false}>
        {topBar}
        {measurements.length === 0 ? (
          <View style={styles.emptyWrap}>
            <EmptyState
              icon={<Flask size={30} color={colors.textMuted} />}
              title="Nenhum teste realizado ainda"
              message="Registre seu primeiro teste para começar a acompanhar a qualidade da água."
              action={
                <Button onPress={registerTest}>
                  <Plus size={18} color={colors.onPrimary} />
                  <Text>Registrar primeiro teste</Text>
                </Button>
              }
            />
          </View>
        ) : (
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {content}
          </ScrollView>
        )}

        {measurements.length > 0 ? (
          <Fab onPress={registerTest} accessibilityLabel="Nova medição" />
        ) : null}
      </Screen>

      {/* Seletor de parâmetro da tendência */}
      <Sheet
        visible={paramModalOpen}
        onClose={() => setParamModalOpen(false)}
      >
        <View style={styles.sheetListWrap}>
          <ListCard style={{ backgroundColor: colors.surfaceSecondary }}>
            <ListCard.Body>
              {selectableParams.length === 0 ? (
                <Text variant="bodySmall" color={colors.textMuted} style={styles.sheetEmptyText}>
                  Registre medições para escolher um parâmetro.
                </Text>
              ) : (
                <>
                  {selectableParams.map((key, i) => {
                    const active = key === trendParam;
                    return (
                      <TouchableOpacity
                        key={key}
                        accessibilityRole="button"
                        accessibilityLabel={`${trendLabel(key)}${active ? ', selecionado' : ''}`}
                        onPress={() => {
                          setTrendParam(key);
                          setParamModalOpen(false);
                        }}
                        activeOpacity={0.6}
                        style={[
                          styles.sheetRow,
                          i > 0 && { borderTopWidth: 1, borderTopColor: colors.cardBorder },
                        ]}
                      >
                        <View style={styles.sheetRowIcon}>
                          {PARAM_ICONS[key]}
                        </View>
                        <View style={styles.sheetRowLines}>
                          <Text style={[styles.sheetRowTitle, { color: colors.textPrimary }]}>
                            {trendLabel(key)}
                          </Text>
                          {trendUnit(key) ? (
                            <Text style={[styles.sheetRowSubtitle, { color: colors.textMuted }]}>
                              {trendUnit(key)}
                            </Text>
                          ) : null}
                        </View>
                        <View style={styles.sheetRowTrailingWrap}>
                          {active ? (
                            <Check size={20} color={colors.primary} />
                          ) : (
                            <ChevronRight size={14} color={colors.textMuted} />
                          )}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </>
              )}
            </ListCard.Body>
          </ListCard>
        </View>
      </Sheet>
    </BlurredScreen>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: 110,
  },
  content: {
    gap: spacing[4],
  },
  sectionGroup: {
    gap: 0,
  },
  emptyWrap: {
    flex: 1,
  },
  pressed: {
    opacity: 0.6,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  headerAction: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendChips: {
    marginTop: spacing[1],
    marginBottom: spacing[1],
  },
  trendRow: {
    paddingRight: spacing[4],
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[2],
  },
  customInput: {
    flex: 1,
    marginBottom: 0,
  },
  chartWrap: {
    gap: spacing[3],
  },
  chartState: {
    padding: spacing[4],
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  chartHeadWrap: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing[0.5],
  },
  chartEmpty: {
    paddingVertical: spacing[2],
    marginBottom: spacing[2],
    textAlign: 'center',
  },
  chartTruncated: {
    marginTop: spacing[2],
    textAlign: 'center',
  },
  trendInterpret: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    padding: spacing[3],
    borderRadius: radius.sm,
  },
  trendInterpretBody: {
    flex: 1,
    gap: spacing[0.5],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontWeight: '600',
    fontSize: 16,
  },
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[2],
    flex: 1,
  },
  headerTitleLines: {
    flex: 1,
    gap: spacing[0.5],
  },
  paramChevron: {
    width: 16,
    height: 16,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing[1],
  },
  actionLabel: {
    fontWeight: typography.weights.medium,
  },
  sectionTitle: {
    fontWeight: '600',
    paddingVertical: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: 12,
  },
  rowIcon: {
    width: 32,
    alignItems: 'center',
  },
  rowLines: {
    flex: 1,
    gap: 3,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  rowSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  rowTrailingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rowTrailing: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    maxWidth: 120,
  },
  emptyBlock: {
    paddingVertical: 12,
    gap: 4,
    alignItems: 'center',
  },
  emptyIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[1],
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
    textAlign: 'center',
  },
  emptyHint: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  emptyAction: {
    alignSelf: 'center',
    marginTop: spacing[2],
  },
  sheetBody: {
    padding: spacing[4],
  },
  sheetListWrap: {
    paddingHorizontal: spacing[4],
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: 16,
  },
  sheetRowIcon: {
    width: 32,
    alignItems: 'center',
  },
  sheetRowLines: {
    flex: 1,
    gap: 4,
  },
  sheetRowTitle: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  sheetRowSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  sheetRowTrailingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sheetEmptyText: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  skeletonContent: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    gap: spacing[4],
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  skeletonRowLines: {
    flex: 1,
    gap: spacing[1],
  },
});
