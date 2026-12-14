import React, { useMemo, useState } from 'react';
import { View, ScrollView, TextInput, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../src/components/ui/Screen';
import { BlurredScreen } from '../../src/components/navigation/blurTarget';
import { TopBar } from '../../src/components/ui/TopBar';
import { Text } from '../../src/components/ui/Text';
import { Chip } from '../../src/components/ui/Chip';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { Skeleton } from '../../src/components/ui/Skeleton';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { ErrorState } from '../../src/components/ui/ErrorState';
import { List, ListRow } from '../../src/components/ui/List';
import { useTheme } from '../../src/theme/ThemeContext';
import { radius } from '../../src/theme';
import { useAquariums } from '../../src/hooks/useAquariums';
import { useSelectedAquarium } from '../../src/hooks/useSelectedAquarium';
import { useMeasurements } from '../../src/hooks/useMeasurements';
import { useTopBarScroll } from '../../src/hooks/useTopBarScroll';
import { Measurement } from '../../src/types/measurement';
import { Flask, ArrowRight2 } from 'reicon-react-native';

type ParamKey = 'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh' | 'gh' | 'tds';

type PeriodKey = '24h' | '7d' | '30d' | '1y' | 'custom';

const PERIODS: { key: PeriodKey; label: string; ms: number | null }[] = [
  { key: '24h', label: '24h', ms: 24 * 3600 * 1000 },
  { key: '7d', label: '7 dias', ms: 7 * 24 * 3600 * 1000 },
  { key: '30d', label: '1 mês', ms: 30 * 24 * 3600 * 1000 },
  { key: '1y', label: '1 ano', ms: 365 * 24 * 3600 * 1000 },
  { key: 'custom', label: 'Personalizado', ms: null },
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

function trimNum(value: number): string {
  return String(Math.round(value * 100) / 100);
}

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Rótulos de agrupamento temporal (Hoje / Ontem / data curta). */
function sectionLabel(date: Date): string {
  const startD = startOfDay(date);
  const today = startOfDay(new Date());
  const days = Math.round((today - startD) / 86400000);
  if (days === 0) return 'Hoje';
  if (days === 1) return 'Ontem';
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
}

function groupByPeriod(measurements: Measurement[]): { title: string; data: Measurement[] }[] {
  const sections: { title: string; data: Measurement[] }[] = [];
  for (const m of measurements) {
    const title = sectionLabel(new Date(m.measuredAt));
    const last = sections[sections.length - 1];
    if (last && last.title === title) last.data.push(m);
    else sections.push({ title, data: [m] });
  }
  return sections;
}

/** Input compacto de data (dd/mm/aaaa) com máscara básica, para o período personalizado. */
function DateInput({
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
    <View style={[styles.dateInput, { borderColor: invalid ? colors.danger : colors.border }]}>
      <TextInput
        value={value}
        onChangeText={(raw) => onChangeText(maskDate(raw))}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType="number-pad"
        maxLength={10}
        style={[styles.dateField, { color: colors.textPrimary }]}
      />
    </View>
  );
}

function maskDate(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function parseBR(v: string): number | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v.trim());
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return Number.isNaN(d.getTime()) ? null : d.getTime();
}

function ListItem({ item, onPress }: { item: Measurement; onPress: () => void }) {
  const { colors } = useTheme();
  const keys = PARAM_KEYS.filter((k) => item[k] !== undefined && item[k] !== null);
  const summary = keys
    .slice(0, 3)
    .map((k) => `${PARAM_UI[k].label} ${trimNum(item[k] as number)}`)
    .join(' · ');
  const time = new Date(item.measuredAt).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const date = new Date(item.measuredAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });

  return (
    <ListRow
      icon={<Flask size={18} color={colors.textMuted} />}
      iconBg={colors.surfaceSecondary}
      title={`${date} · ${time}`}
      subtitle={keys.length > 0 ? summary : 'Sem parâmetros registrados.'}
      trailing={<ArrowRight2 size={18} color={colors.textMuted} aria-hidden />}
      onPress={onPress}
      style={{ minHeight: 56 }}
    />
  );
}

function HistorySkeleton() {
  return (
    <View style={styles.skeleton}>
      <Skeleton width="100%" height={96} borderRadius={radius.md} />
      <Skeleton width="100%" height={320} borderRadius={radius.md} />
    </View>
  );
}

export default function HistoricoScreen() {
  const { colors } = useTheme();
  const { data: aquariums, isLoading: loadingAquariums, isError: aquariumsError } = useAquariums();
  const { selectedId } = useSelectedAquarium();
  const { scrolled, onScroll } = useTopBarScroll();
  const [period, setPeriod] = useState<PeriodKey>('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const activeId =
    selectedId && aquariums?.some((a) => a.id === selectedId)
      ? selectedId
      : (aquariums?.[0]?.id ?? '');
  const activeAquarium = aquariums?.find((a) => a.id === activeId);
  const {
    data: measurements,
    isLoading: loadingMeasurements,
    isError: measurementsError,
    refetch,
  } = useMeasurements(activeId);

  const filtered = useMemo<Measurement[]>(() => {
    if (!measurements) return [];
    const periodMs = PERIODS.find((p) => p.key === period)?.ms;
    // Referência de "agora" = data da medição mais recente (fonte pura, estável entre renders).
    const refNow = measurements.reduce<number>(
      (acc, m) => Math.max(acc, new Date(m.measuredAt).getTime()),
      0
    );
    const startTs =
      period === 'custom'
        ? customStart.trim()
          ? parseBR(customStart)
          : null
        : periodMs
          ? refNow - periodMs
          : null;
    const endTs = period === 'custom' ? (customEnd.trim() ? parseBR(customEnd) : null) : null;
    const inRange = (t: number): boolean => {
      if (startTs !== null && t < startTs) return false;
      if (endTs !== null && t > endTs) return false;
      return true;
    };
    return measurements.filter((m) => inRange(new Date(m.measuredAt).getTime()));
  }, [measurements, period, customStart, customEnd]);

  const customValid =
    period !== 'custom' ||
    (customStart.trim() === '' && customEnd.trim() === '') ||
    (parseBR(customStart) !== null &&
      parseBR(customEnd) !== null &&
      (parseBR(customEnd) ?? 0) >= (parseBR(customStart) ?? 0));

  const sections = groupByPeriod(filtered);

  const topBar = (
    <TopBar
      title="Histórico completo"
      subtitle={activeAquarium?.name}
      titleSize="lg"
      showBack
      onBack={() => router.navigate('/(app)/historico')}
      scrolled={scrolled}
    />
  );

  if (loadingAquariums || loadingMeasurements)
    return (
      <BlurredScreen>
        <Screen padding={false} safeArea={false}>
          {topBar}
          <HistorySkeleton />
        </Screen>
      </BlurredScreen>
    );

  if (aquariumsError || measurementsError)
    return (
      <BlurredScreen>
        <Screen padding={false} safeArea={false}>
          {topBar}
          <ErrorState
            title="Erro ao carregar"
            message="Não foi possível carregar o histórico."
            onRetry={refetch}
          />
        </Screen>
      </BlurredScreen>
    );

  if (!aquariums || aquariums.length === 0)
    return (
      <BlurredScreen>
        <Screen padding={false} safeArea={false}>
          {topBar}
          <EmptyState
            title="Nenhum aquário cadastrado"
            message="Cadastre um aquário para registrar e acompanhar os testes."
          />
        </Screen>
      </BlurredScreen>
    );

  return (
    <BlurredScreen>
      <Screen padding={false} safeArea={false}>
        {topBar}

        <ScrollView
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={32}
          onScroll={onScroll}
          contentContainerStyle={styles.content}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.periodRow}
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

          {period === 'custom' ? (
            <View style={styles.customRow}>
              <Text variant="caption" color={colors.textMuted}>
                De
              </Text>
              <DateInput
                value={customStart}
                onChangeText={setCustomStart}
                placeholder="dd/mm/aaaa"
                invalid={customStart.trim().length > 0 && parseBR(customStart) === null}
              />
              <Text variant="caption" color={colors.textMuted}>
                até
              </Text>
              <DateInput
                value={customEnd}
                onChangeText={setCustomEnd}
                placeholder="dd/mm/aaaa"
                invalid={customEnd.trim().length > 0 && parseBR(customEnd) === null}
              />
            </View>
          ) : null}

          {!customValid ? (
            <Text variant="bodySmall" color={colors.textSecondary} style={styles.invalid}>
              Informe um período válido (data final após a inicial) para ver o histórico.
            </Text>
          ) : filtered.length === 0 ? (
            <EmptyState
              title="Nenhum teste no período"
              message="Registre um teste ou altere o período para ver o histórico."
            />
          ) : (
            <View style={styles.listWrap}>
              {sections.map((section) => (
                <View key={section.title} style={styles.sectionGroup}>
                  <SectionHeader title={section.title} variant="bodySmall" />
                  <List>
                    {section.data.map((item) => (
                      <ListItem
                        key={item.id}
                        item={item}
                        onPress={() =>
                          router.push(`/(app)/aquarium/${activeId}/measurement/${item.id}`)
                        }
                      />
                    ))}
                  </List>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </Screen>
    </BlurredScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  periodRow: {
    gap: 8,
    paddingBottom: 4,
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    marginBottom: 4,
  },
  dateInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: radius.field,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  dateField: {
    fontSize: 14,
    paddingVertical: 0,
  },
  invalid: {
    textAlign: 'center',
    marginTop: 16,
  },
  listWrap: {
    marginTop: 12,
    gap: 16,
  },
  sectionGroup: {
    gap: 6,
  },
  skeleton: {
    padding: 16,
    gap: 12,
  },
});
