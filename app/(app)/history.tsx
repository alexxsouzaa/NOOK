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
import { Button } from '../../src/components/ui/Button';
import { Skeleton } from '../../src/components/ui/Skeleton';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAquariums } from '../../src/hooks/useAquariums';
import { useMeasurements } from '../../src/hooks/useMeasurements';
import { useEffectiveLimits } from '../../src/hooks/useParameterLimits';
import { evaluateAllParameters, getStatusColor } from '../../src/utils/parameterRules';
import { Measurement } from '../../src/types/measurement';
import { TrendChart } from '../../src/components/ui/TrendChart';
import { Plus } from 'reicon-react-native';

type Filter = {
  label: string;
  key: 'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | null;
};

const FILTERS: Filter[] = [
  { label: 'Todos', key: null },
  { label: 'Temperatura', key: 'temperature' },
  { label: 'pH', key: 'ph' },
  { label: 'Amônia', key: 'ammonia' },
  { label: 'Nitrito', key: 'nitrite' },
  { label: 'Nitrato', key: 'nitrate' },
];

const UNITS: Record<string, string> = {
  temperature: '°C',
  ph: '',
  ammonia: 'ppm',
  nitrite: 'ppm',
  nitrate: 'ppm',
};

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

function HistorySkeleton() {
  const { colors } = useTheme();
  return (
    <Screen>
      <View style={{ gap: 12 }}>
        <Skeleton width={120} height={28} borderRadius={8} />
        <Skeleton width="100%" height={200} borderRadius={12} />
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
            <Skeleton width="20%" height={12} borderRadius={6} />
            <Skeleton width="70%" height={14} borderRadius={6} />
          </View>
        ))}
      </View>
    </Screen>
  );
}

export default function HistoryScreen() {
  const { colors, isDark } = useTheme();
  const { data: aquariums, isLoading: loadingAquariums } = useAquariums();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filterLabel, setFilterLabel] = useState('Todos');
  const { width: windowWidth } = useWindowDimensions();

  const activeId = selectedId ?? aquariums?.[0]?.id ?? '';
  const queryEnabled = !!activeId;
  const { data: measurements = [], isLoading: loadingMeasurements } = useMeasurements(activeId);
  const effectiveLimits = useEffectiveLimits(activeId);

  const selectedParam = FILTERS.find((f) => f.label === filterLabel);

  const chartData = (
    selectedParam?.key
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
      : []
  ).slice(-20);

  const showChart = !!selectedParam?.key && chartData.length >= 2;
  const chartTitle = selectedParam?.key
    ? `${selectedParam.label}${UNITS[selectedParam.key] ? ` (${UNITS[selectedParam.key]})` : ''}`
    : '';

  const sections = groupByDay(measurements);

  const renderMeasurement = ({ item }: { item: Measurement }) => {
    const statuses = evaluateAllParameters(item, effectiveLimits);
    const colorOf = (key: string, value: number | undefined) =>
      value !== undefined
        ? getStatusColor(statuses[key], isDark ? 'dark' : 'light')
        : colors.textMuted;
    const time = new Date(item.measuredAt).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return (
      <View style={[styles.item, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text
          variant="caption"
          color={colors.textMuted}
          style={{ fontFamily: 'monospace', minWidth: 44 }}
        >
          {time}
        </Text>
        <View style={styles.itemValues}>
          <View style={styles.val}>
            <Text variant="caption" color={colors.textMuted} style={styles.valLabel}>
              pH
            </Text>
            <Text variant="bodySmall" color={colorOf('ph', item.ph)} style={styles.valValue}>
              {item.ph !== undefined ? item.ph.toFixed(1) : '—'}
            </Text>
          </View>
          <View style={styles.val}>
            <Text variant="caption" color={colors.textMuted} style={styles.valLabel}>
              Temp
            </Text>
            <Text
              variant="bodySmall"
              color={colorOf('temperature', item.temperature)}
              style={styles.valValue}
            >
              {item.temperature !== undefined ? `${item.temperature.toFixed(1)}°C` : '—'}
            </Text>
          </View>
          <View style={styles.val}>
            <Text variant="caption" color={colors.textMuted} style={styles.valLabel}>
              NH₃
            </Text>
            <Text
              variant="bodySmall"
              color={colorOf('ammonia', item.ammonia)}
              style={styles.valValue}
            >
              {item.ammonia !== undefined ? item.ammonia.toFixed(2) : '—'}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderChip = (label: string, active: boolean, onPress: () => void) => (
    <TouchableOpacity
      key={label}
      accessibilityRole="button"
      accessibilityLabel={`Filtrar por ${label}`}
      accessibilityState={{ selected: active }}
      style={[
        styles.chip,
        { borderColor: colors.border, backgroundColor: colors.surface },
        active && { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
      ]}
      onPress={onPress}
    >
      <Text variant="caption" color={active ? '#FFFFFF' : colors.textSecondary}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const listHeader = (
    <>
      {!loadingAquariums && aquariums && aquariums.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.aqSelector}>
          {aquariums.map((aq) => (
            <TouchableOpacity
              key={aq.id}
              accessibilityRole="button"
              accessibilityState={{ selected: aq.id === activeId }}
              onPress={() => setSelectedId(aq.id)}
              style={[
                styles.chip,
                { borderColor: colors.border, backgroundColor: colors.surface },
                aq.id === activeId && {
                  backgroundColor: colors.primary,
                  borderColor: colors.primary,
                },
              ]}
            >
              <Text variant="caption" color={aq.id === activeId ? '#FFFFFF' : colors.textSecondary}>
                {aq.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
        {FILTERS.map((f) =>
          renderChip(f.label, f.label === filterLabel, () => setFilterLabel(f.label))
        )}
      </ScrollView>

      {showChart ? (
        <View
          style={[styles.chart, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <View style={styles.chartHeader}>
            <Text variant="bodySmall" color={colors.textPrimary} style={{ fontWeight: '600' }}>
              {chartTitle} — Últimos dias
            </Text>
          </View>
          <TrendChart
            data={chartData}
            width={Math.max(windowWidth - 48, 200)}
            height={140}
            accessibilityLabel={`Gráfico de ${chartTitle}`}
          />
        </View>
      ) : null}
    </>
  );

  if (loadingAquariums || (queryEnabled && loadingMeasurements))
    return (
      <BlurredScreen>
        <HistorySkeleton />
      </BlurredScreen>
    );

  return (
    <BlurredScreen>
      <Screen padding={false}>
        {!aquariums || aquariums.length === 0 ? (
          <EmptyState
            icon={<Plus size={40} color={colors.textMuted} />}
            title="Nenhum aquário cadastrado"
            message="Cadastre um aquário para acompanhar o histórico de medições."
            action={
              <Button
                title="Criar aquário"
                onPress={() => router.push('/criar-aquario')}
                variant="primary"
              />
            }
          />
        ) : measurements.length === 0 ? (
          <EmptyState
            title="Nenhuma medição ainda"
            message="Registre uma medição para ver o histórico e o gráfico de tendência."
            action={
              <Button
                title="Registrar medição"
                onPress={() => router.push(`/(app)/aquarium/${activeId}/measurements`)}
                variant="primary"
              />
            }
          />
        ) : (
          <SectionList
            style={styles.list}
            contentContainerStyle={styles.listContent}
            sections={sections}
            keyExtractor={(item) => item.id}
            renderItem={renderMeasurement}
            renderSectionHeader={({ section }) => (
              <Text variant="bodySmall" color={colors.textPrimary} style={[styles.dateHeader]}>
                {section.title}
              </Text>
            )}
            ListHeaderComponent={listHeader}
            stickySectionHeadersEnabled={false}
            showsVerticalScrollIndicator={false}
          />
        )}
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
  aqSelector: {
    marginBottom: 12,
  },
  filters: {
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
    marginRight: 8,
    minHeight: 48,
    minWidth: 40,
    justifyContent: 'center',
  },
  chart: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  chartHeader: {
    marginBottom: 12,
  },
  dateHeader: {
    fontWeight: '600',
    paddingVertical: 10,
    textTransform: 'none',
    letterSpacing: 0,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  itemValues: {
    flex: 1,
    flexDirection: 'row',
    gap: 20,
  },
  val: {
    gap: 1,
  },
  valLabel: {
    textTransform: 'none',
    letterSpacing: 0,
    fontSize: 12,
  },
  valValue: {
    fontWeight: '600',
    fontFamily: 'monospace',
  },
});
