import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../src/components/ui/Screen';
import { BlurredScreen } from '../../src/components/navigation/blurTarget';
import { Text } from '../../src/components/ui/Text';
import { TopBar } from '../../src/components/ui/TopBar';
import { Button } from '../../src/components/ui/Button';
import { Chip } from '../../src/components/ui/Chip';
import { Badge } from '../../src/components/ui/Badge';
import { Skeleton } from '../../src/components/ui/Skeleton';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { ErrorState } from '../../src/components/ui/ErrorState';
import { TrendChart } from '../../src/components/ui/TrendChart';
import { Fab } from '../../src/components/ui/Fab';
import { WaterQualityCard } from '../../src/components/ui/WaterQualityCard';
import { List, ListRow } from '../../src/components/ui/List';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { BottomSheet } from '../../src/components/ui/motion/BottomSheet';
import { useTheme } from '../../src/theme/ThemeContext';
import { radius } from '../../src/theme';
import { useAquariums } from '../../src/hooks/useAquariums';
import { useSelectedAquarium } from '../../src/hooks/useSelectedAquarium';
import { useMeasurements } from '../../src/hooks/useMeasurements';
import { useEffectiveLimits } from '../../src/hooks/useParameterLimits';
import { useTopBarScroll } from '../../src/hooks/useTopBarScroll';
import { evaluateAllParameters } from '../../src/utils/parameterRules';
import { healthScore } from '../../src/utils/healthScore';
import { Measurement, ParameterLimits, ParameterStatus } from '../../src/types/measurement';
import {
  Plus,
  ChevronDown,
  Settings2,
  Check,
  Flask,
  ArrowRight2,
  ArrowUp,
  ArrowDown,
  Minus,
} from 'reicon-react-native';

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

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

interface PeriodBounds {
  startToday: number;
  startWeek: number;
  startLastWeek: number;
}

/** Bordas dos períodos usadas no agrupamento. `now` é a data de referência. */
function periodBounds(now: Date): PeriodBounds {
  const startToday = startOfDay(now);
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const startWeek = startOfDay(monday);
  return { startToday, startWeek, startLastWeek: startWeek - 7 * 86400000 };
}

/** Rótulo do agrupamento temporal de uma medição. */
function sectionTitle(date: Date, bounds: PeriodBounds): string {
  const startD = startOfDay(date);
  const days = Math.round((bounds.startToday - startD) / 86400000);
  if (days === 0) return 'Hoje';
  if (days === 1) return 'Ontem';
  if (startD >= bounds.startWeek) return 'Esta semana';
  if (startD >= bounds.startLastWeek) return 'Semana passada';
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

function groupByPeriod(measurements: Measurement[], bounds: PeriodBounds): Section[] {
  const sections: Section[] = [];
  for (const m of measurements) {
    const title = sectionTitle(new Date(m.measuredAt), bounds);
    const last = sections[sections.length - 1];
    if (last && last.title === title) last.data.push(m);
    else sections.push({ title, data: [m] });
  }
  return sections;
}

function MeasurementListItem({
  item,
  statuses,
  onPress,
}: {
  item: Measurement;
  statuses: Record<string, ParameterStatus>;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const dateLabel = new Date(item.measuredAt).toLocaleTimeString('pt-BR', {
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
  const levelLabelValue =
    worst === 'critical'
      ? 'Crítico'
      : worst === 'warning'
        ? 'Atenção'
        : keys.length > 0
          ? 'Normal'
          : 'Sem referência';
  const badgeVariant: 'danger' | 'warning' | 'success' | 'neutral' =
    worst === 'critical'
      ? 'danger'
      : worst === 'warning'
        ? 'warning'
        : keys.length > 0
          ? 'success'
          : 'neutral';

  // Parâmetros com valor, formatados como "pH 7.2 · Amônia 0.5".
  const summary = keys
    .slice(0, 3)
    .map((k) => `${PARAM_UI[k].label} ${trimNum(item[k] as number)}`)
    .join(' · ');
  const label = keys.length > 0 ? summary : 'Sem parâmetros registrados';

  const fullDate = new Date(item.measuredAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });

  return (
    <ListRow
      icon={<Flask size={18} color={colors.textMuted} />}
      iconBg={colors.surfaceSecondary}
      title={label}
      subtitle={
        <View style={styles.badgeRow}>
          <Badge variant={badgeVariant} size="sm">
            {levelLabelValue}
          </Badge>
          <Text variant="caption" color={colors.textMuted}>
            ·
          </Text>
          <Text variant="caption" color={colors.textMuted}>
            {fullDate} · {dateLabel}
          </Text>
        </View>
      }
      trailing={<ArrowRight2 size={18} color={colors.textMuted} aria-hidden />}
      accessibilityLabel={`Teste ${dateLabel}. ${levelLabelValue}. Toque para ver detalhes.`}
      onPress={onPress}
      style={{ minHeight: 56 }}
    />
  );
}

function trimNum(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/** Direção da tendência a partir dos pontos do período. Classifica melhorando/piorando/estável,
 *  considerando que subir é bom para a saúde, cair é bom para tóxicos (amônia/nitrito/nitrato),
 *  e para pH/temperatura a bondade depende da aproximação da faixa ideal. */
type TrendVerdict = 'melhorando' | 'piorando' | 'estavel';
interface TrendInterpretation {
  verdict: TrendVerdict;
  tone: 'success' | 'danger' | 'neutral';
  icon: 'up' | 'down' | 'flat';
  title: string;
  detail: string;
}

/** Tolerância (em unidades do parâmetro) abaixo da qual a variação é tratada como estável. */
const TREND_TOLERANCE: Partial<Record<TrendParamKey, number>> = {
  health: 3,
  temperature: 0.4,
  ph: 0.05,
  ammonia: 0.02,
  nitrite: 0.02,
  nitrate: 1,
  kh: 0.3,
  gh: 0.3,
  tds: 5,
};

function trendInterpretation(
  key: TrendParamKey,
  data: { value: number }[],
  limits: Record<string, ParameterLimits>
): TrendInterpretation | null {
  if (data.length < 2) return null;
  // Média da primeira metade vs. da segunda metade (robusto a picos isolados).
  const half = Math.floor(data.length / 2);
  const first = data.slice(0, half).reduce((a, p) => a + p.value, 0) / half;
  const last = data.slice(-half).reduce((a, p) => a + p.value, 0) / half;
  const delta = last - first;
  const tol = TREND_TOLERANCE[key] ?? Math.max(Math.abs(first) * 0.02, 0.01);
  if (Math.abs(delta) <= tol) {
    return {
      verdict: 'estavel',
      tone: 'neutral',
      icon: 'flat',
      title: 'Estável',
      detail: 'Sem variação relevante no período.',
    };
  }

  // Em qual direção é "melhorar"? health: subir=melhor; tóxicos: cair=melhor.
  const upMeansBetter = key === 'health';
  const toxic = key === 'ammonia' || key === 'nitrite' || key === 'nitrate';
  const improving = upMeansBetter ? delta > 0 : toxic ? delta < 0 : null;

  if (improving !== null) {
    return improving
      ? {
          verdict: 'melhorando',
          tone: 'success',
          icon: 'down',
          title: 'Melhorando',
          detail: detailForRootCause(key, delta, toxic, 'melhorando'),
        }
      : {
          verdict: 'piorando',
          tone: 'danger',
          icon: 'up',
          title: 'Piorando',
          detail: detailForRootCause(key, delta, toxic, 'piorando'),
        };
  }

  // Parâmetros de faixa (pH, temperatura, KH/GH/TDS): importa a distância ao ideal.
  const range = limits[key];
  if (!range || range.warningMin === undefined || range.warningMax === undefined) {
    const dir = delta > 0 ? 'subiu' : 'caiu';
    return {
      verdict: 'estavel',
      tone: 'neutral',
      icon: delta > 0 ? 'up' : 'down',
      title: `Variação (${dir})`,
      detail: `Movimento de ${Math.abs(delta).toFixed(2)} no período.`,
    };
  }
  const lastValue = data[data.length - 1].value;
  const outsideAbove = lastValue > range.warningMax;
  const outsideBelow = lastValue < range.warningMin;
  const towardIdeal = (outsideAbove && delta < 0) || (outsideBelow && delta > 0);
  const bandImproving = outsideAbove || outsideBelow ? towardIdeal : true; // dentro da faixa => ok
  return bandImproving
    ? {
        verdict: 'melhorando',
        tone: 'success',
        icon: outsideBelow ? 'up' : 'down',
        title: 'Melhorando',
        detail: detailForBand(key, lastValue, range, towardIdeal),
      }
    : {
        verdict: 'piorando',
        tone: 'danger',
        icon: outsideBelow ? 'down' : 'up',
        title: 'Piorando',
        detail: detailForBand(key, lastValue, range, towardIdeal),
      };
}

/** Texto da tendência para tóxicos/saúde (subir/cair = mais/menos do problema). */
function detailForRootCause(
  key: TrendParamKey,
  delta: number,
  toxic: boolean,
  verdict: 'melhorando' | 'piorando'
): string {
  const name = trendLabel(key);
  const magnitude = Math.round(Math.abs(delta) * 100) / 100;
  if (key === 'health')
    return `Saúde ${verdict === 'melhorando' ? 'aumentou' : 'diminuiu'} ${magnitude} pts no período.`;
  const dirWord = toxic ? (delta < 0 ? 'caiu' : 'subiu') : delta > 0 ? 'subiu' : 'caiu';
  return `${name} ${dirWord} ${magnitude} ${trendUnit(key)}. ${verdict === 'melhorando' ? 'Seguindo na direção correta.' : 'Requer atenção.'}`;
}

/** Texto da tendência para parâmetros com faixa ideal (pH, temperatura, dureza, TDS). */
function detailForBand(
  key: TrendParamKey,
  lastValue: number,
  range: ParameterLimits,
  towardIdeal: boolean
): string {
  const name = trendLabel(key);
  const high = lastValue > (range.warningMax ?? 0);
  const zone = high ? 'acima' : 'abaixo';
  return `${name} segue ${zone} da faixa ideal e ${towardIdeal ? 'se aproximando dela' : 'se afastando dela'}.`;
}

/** Cor do tom de um veredito de tendência. */
function trendToneColor(
  tone: 'success' | 'danger' | 'neutral',
  colors: ReturnType<typeof useTheme>['colors']
) {
  return tone === 'success' ? colors.success : tone === 'danger' ? colors.danger : colors.textMuted;
}

/** Setinha de direção da tendência. */
function IconTrend({ icon, color }: { icon: 'up' | 'down' | 'flat'; color?: string }) {
  if (icon === 'up') return <ArrowUp size={16} color={color} />;
  if (icon === 'down') return <ArrowDown size={16} color={color} />;
  return <Minus size={16} color={color} />;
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

// Input compacto de data (dd/mm/aaaa) para o período personalizado, com máscara automática.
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
        onChangeText={(raw) => onChangeText(maskDate(raw))}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType="number-pad"
        maxLength={10}
        style={{ color: colors.textPrimary, fontSize: 13, flex: 1, paddingVertical: 0 }}
      />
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
  const { data: aquariums, isLoading: loadingAquariums, isError: aquariumsError } = useAquariums();
  const { selectedId } = useSelectedAquarium();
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
  const { trendData, customValid, customStartTs, customEndTs, trendTruncated } = React.useMemo<{
    trendData: { value: number; label: string }[];
    customValid: boolean;
    customStartTs: number | null;
    customEndTs: number | null;
    trendTruncated: boolean;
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

    const allFiltered = measurements
      .filter(inRange)
      .filter((m) => valueFor(m, trendParam) !== null)
      .map((m) => ({
        value: valueFor(m, trendParam) as number,
        label: new Date(m.measuredAt).toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      }));

    const data = allFiltered.reverse().slice(-100);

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
      trendTruncated: allFiltered.length > 100,
    };
  }, [measurements, period, customStart, customEnd, trendParam, effectiveLimits]);
  const showChart = customValid && trendData.length >= 2;
  const interpretation = showChart
    ? trendInterpretation(trendParam, trendData, effectiveLimits)
    : null;
  const chartTitle = trendParam
    ? `${trendLabel(trendParam)}${trendUnit(trendParam) ? ` (${trendUnit(trendParam)})` : ''} · ${PERIODS.find((p) => p.key === period)?.label ?? ''}`
    : '';

  // --- Parâmetros disponíveis para seleção no modal (respeita o que já foi medido). ---
  const measuredParams = PARAM_KEYS.filter((k) =>
    measurements.some((m) => m[k] !== undefined && m[k] !== null)
  );
  const selectableParams: TrendParamKey[] = ['health', ...measuredParams];

  const trendMemo = React.useMemo(() => {
    const refDate = new Date(measurements[0]?.measuredAt ?? 0);
    const bounds = periodBounds(refDate);
    const sections = groupByPeriod(measurements, bounds);
    return { sections, bounds };
  }, [measurements]);
  const { sections } = trendMemo;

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
        <SectionHeader
          title="Tendências"
          variant="bodySmall"
          trailing={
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
          }
        />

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
            {interpretation ? (
              <View
                style={[
                  styles.trendInterpret,
                  { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
                ]}
              >
                <IconTrend
                  icon={interpretation.icon}
                  color={trendToneColor(interpretation.tone, colors)}
                />
                <View style={styles.trendInterpretBody}>
                  <View style={styles.trendInterpretHead}>
                    <Text
                      variant="bodySmall"
                      color={trendToneColor(interpretation.tone, colors)}
                      style={{ fontWeight: '600' }}
                    >
                      {interpretation.title}
                    </Text>
                  </View>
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
            style={[styles.chart, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text variant="bodySmall" color={colors.textSecondary} style={styles.chartEmpty}>
              Não existem dados suficientes para {trendLabel(trendParam)} no período selecionado.
              Altere o parâmetro ou o período para continuar.
            </Text>
          </View>
        )}
      </View>

      <SectionHeader title="Histórico" variant="bodySmall" />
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
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={32}
          >
            <View style={styles.listInner}>
              {listHeader}
              {sections.map((section) => (
                <View key={section.title} style={styles.sectionGroup}>
                  <Text variant="bodySmall" color={colors.textPrimary} style={styles.dateHeader}>
                    {section.title}
                  </Text>
                  <List>
                    {section.data.map((item) => (
                      <MeasurementListItem
                        key={item.id}
                        item={item}
                        statuses={evaluateAllParameters(item, effectiveLimits)}
                        onPress={() =>
                          router.push(`/(app)/aquarium/${activeId}/measurement/${item.id}`)
                        }
                      />
                    ))}
                  </List>
                </View>
              ))}
            </View>
          </ScrollView>
        )}

        <Fab onPress={registerTest} accessibilityLabel="Nova medição" />
      </Screen>

      {/* Modal de seleção de parâmetro da tendência */}
      <BottomSheet
        visible={paramModalOpen}
        onClose={() => setParamModalOpen(false)}
        title="Parâmetro da tendência"
        maxHeight="70%"
      >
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
                    <Text variant="body" color={colors.textPrimary} style={styles.paramItemName}>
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
      </BottomSheet>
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
  listInner: {
    gap: 12,
  },
  sectionGroup: {
    gap: 6,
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
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendSection: {
    marginBottom: 16,
  },
  trendChips: {
    marginTop: 4,
    marginBottom: 8,
  },
  trendRow: {
    gap: 8,
    paddingRight: 16,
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
    borderRadius: radius.card,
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
  chartTruncated: {
    marginTop: 10,
    textAlign: 'center',
  },
  trendInterpret: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 12,
    padding: 10,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  trendInterpretBody: {
    flex: 1,
    gap: 2,
  },
  trendInterpretHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
    paddingVertical: 6,
    textTransform: 'none',
    letterSpacing: 0,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    flexWrap: 'wrap',
  },
});
