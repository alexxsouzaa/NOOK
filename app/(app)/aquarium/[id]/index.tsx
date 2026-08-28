import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen } from '~/components/ui/Screen';
import { Text } from '~/components/ui/Text';
import { Heading } from '~/components/ui/Heading';
import { Button } from '~/components/ui/Button';
import { EmptyState } from '~/components/ui/EmptyState';
import { Skeleton } from '~/components/ui/Skeleton';
import { ErrorState } from '~/components/ui/ErrorState';
import { useTheme } from '~/theme/ThemeContext';
import { useAquarium } from '~/hooks/useAquariums';
import { useMeasurements } from '~/hooks/useMeasurements';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { useSettings } from '~/hooks/useSettings';
import {
  formatTemperature,
  temperatureUnitLabel,
} from '~/services/repositories/settingsRepository';
import { evaluateAllParameters } from '~/utils/parameterRules';
import { AquariumType } from '~/types/aquarium';
import { Measurement, ParameterLimits, ParameterStatus } from '~/types/measurement';
import {
  ArrowLeft,
  Pencil,
  Fish,
  Plus,
  Thermometer,
  Cloud,
  Funnel,
  Sun,
  Leaf,
  Ruler,
} from 'lucide-react-native';
import { formatLiter } from '~/utils/aquariumCapacity';

const TYPE_LABEL: Record<AquariumType, string> = {
  freshwater: 'Água doce',
  saltwater: 'Marinho',
  brackish: 'Salobra',
  paludarium: 'Paludário',
  riparium: 'Ripário',
  vivarium: 'Vivário',
};

type Tab = 'params' | 'fauna' | 'equip';

function formatRelative(date?: Date): string {
  if (!date) return 'nenhuma';
  const diffHours = Math.floor((new Date().getTime() - date.getTime()) / 3600000);
  if (diffHours < 1) return 'agora';
  if (diffHours < 24) return `há ${diffHours}h`;
  const days = Math.floor(diffHours / 24);
  if (days === 1) return 'Ontem';
  return `há ${days}d`;
}

function formatCm(n: number): string {
  const v = Math.round(n * 10) / 10;
  return Number.isInteger(v) ? String(v) : String(v);
}

function statusMeta(status: string) {
  switch (status) {
    case 'estavel':
      return { label: 'Estável', tone: 'success' as const };
    case 'atencao':
      return { label: 'Atenção', tone: 'warning' as const };
    case 'critico':
      return { label: 'Crítico', tone: 'danger' as const };
    default:
      return { label: 'Sem medições', tone: 'neutral' as const };
  }
}

function evaluateOverall(measurement: Measurement | null, limits: Record<string, ParameterLimits>) {
  if (!measurement) return 'sem_dados';
  const statuses = evaluateAllParameters(measurement, limits);
  const values = Object.values(statuses);
  if (values.includes('critical')) return 'critico';
  if (values.includes('warning')) return 'atencao';
  return 'estavel';
}

function statusLabel(status: ParameterStatus | undefined) {
  switch (status) {
    case 'normal':
      return { label: 'Ideal', color: 'success' as const };
    case 'warning':
      return { label: 'Atenção', color: 'warning' as const };
    case 'critical':
      return { label: 'Crítico', color: 'danger' as const };
    default:
      return { label: '—', color: 'neutral' as const };
  }
}

function MetricCard({
  label,
  value,
  unit,
  status,
}: {
  label: string;
  value?: number;
  unit: string;
  status: ParameterStatus | undefined;
}) {
  const { colors } = useTheme();
  const meta = statusLabel(status);
  const tone =
    meta.color === 'danger'
      ? colors.danger
      : meta.color === 'warning'
        ? colors.warning
        : meta.color === 'success'
          ? colors.success
          : colors.textMuted;

  return (
    <View
      style={[styles.metricCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <Text variant="caption" color={colors.textMuted}>
        {label}
      </Text>
      <View style={styles.metricValueRow}>
        <Text variant="h3" color={value === undefined ? colors.textMuted : colors.textPrimary}>
          {value === undefined ? '—' : String(value)}
        </Text>
        {unit ? (
          <Text variant="caption" color={colors.textMuted} style={{ marginLeft: 2 }}>
            {unit}
          </Text>
        ) : null}
      </View>
      <Text variant="caption" color={tone}>
        {meta.label}
      </Text>
    </View>
  );
}

function DetailSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 12 }}>
      <Skeleton width="60%" height={28} borderRadius={8} />
      <Skeleton width="40%" height={14} borderRadius={6} />
      <View style={styles.paramsGrid}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.metricCard,
              { backgroundColor: colors.surface, borderColor: colors.border, height: 96 },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

export default function AquariumDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, isDark } = useTheme();
  const { data: aquarium, isLoading, error, refetch } = useAquarium(id || '');
  const { data: measurements } = useMeasurements(id!, 5);
  const effectiveLimits = useEffectiveLimits(id!);
  const { settings } = useSettings();
  const [tab, setTab] = useState<Tab>('params');

  if (isLoading) {
    return (
      <Screen>
        <DetailSkeleton />
      </Screen>
    );
  }
  if (!aquarium || error) {
    return <ErrorState message="Erro ao carregar aquário." onRetry={refetch} />;
  }

  const latest = measurements?.[0] ?? null;
  const statuses = latest ? evaluateAllParameters(latest, effectiveLimits) : null;
  const overall = evaluateOverall(latest, effectiveLimits);
  const meta = statusMeta(overall);
  const tone =
    meta.tone === 'success'
      ? colors.success
      : meta.tone === 'warning'
        ? colors.warning
        : meta.tone === 'danger'
          ? colors.danger
          : colors.textMuted;

  const heroColors = isDark
    ? (['rgba(14,165,233,0.45)', 'rgba(99,102,241,0.45)'] as const)
    : ([colors.primary, colors.accent] as const);

  const paramsData: { key: string; label: string; unit: string }[] = [
    { key: 'temperature', label: 'Temperatura', unit: '°C' },
    { key: 'ph', label: 'pH', unit: '' },
    { key: 'ammonia', label: 'Amônia', unit: 'ppm' },
    { key: 'nitrite', label: 'Nitrito', unit: 'ppm' },
    { key: 'nitrate', label: 'Nitrato', unit: 'ppm' },
    { key: 'kh', label: 'KH', unit: 'dKH' },
  ];

  const equipItems: { name: string; icon: React.ReactNode }[] = [];
  if (aquarium.co2)
    equipItems.push({ name: 'CO₂', icon: <Cloud size={16} color={colors.primary} /> });
  if (aquarium.heater)
    equipItems.push({ name: 'Aquecedor', icon: <Thermometer size={16} color={colors.primary} /> });
  if (aquarium.filtration)
    equipItems.push({
      name: aquarium.filtration,
      icon: <Funnel size={16} color={colors.primary} />,
    });
  if (aquarium.lighting)
    equipItems.push({ name: aquarium.lighting, icon: <Sun size={16} color={colors.primary} /> });

  const tabs: { key: Tab; label: string }[] = [
    { key: 'params', label: 'Parâmetros' },
    { key: 'fauna', label: 'Fauna' },
    { key: 'equip', label: 'Equipamentos' },
  ];

  return (
    <Screen padding={false} safeArea={false}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 96 }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={heroColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            onPress={() => router.navigate('/(app)/aquariums')}
            style={[styles.heroBtn, { backgroundColor: 'rgba(255,255,255,0.25)', left: 16 }]}
          >
            <ArrowLeft size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <Fish size={64} color="rgba(255,255,255,0.4)" />

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Editar aquário"
            onPress={() => router.push(`/aquario/${id}/editar`)}
            style={[styles.heroBtn, { backgroundColor: 'rgba(0,0,0,0.3)', right: 16 }]}
          >
            <Pencil size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </LinearGradient>

        <View style={styles.info}>
          <View style={styles.infoTop}>
            <View style={{ flex: 1 }}>
              <Heading level={2}>{aquarium.name}</Heading>
            </View>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    meta.tone === 'success'
                      ? colors.successBg
                      : meta.tone === 'warning'
                        ? colors.warningBg
                        : meta.tone === 'danger'
                          ? colors.dangerBg
                          : colors.surfaceSecondary,
                },
              ]}
            >
              <View style={[styles.statusDot, { backgroundColor: tone }]} />
              <Text variant="caption" color={tone} style={{ fontWeight: '600' }}>
                {meta.label}
              </Text>
            </View>
          </View>
          <Text variant="bodySmall" color={colors.textSecondary}>
            {formatLiter(aquarium.volume)} L brutos
            {aquarium.usableVolume != null
              ? ` · ${formatLiter(aquarium.usableVolume)} L úteis`
              : ''}{' '}
            · {TYPE_LABEL[aquarium.type]} · Última medição:{' '}
            {latest ? formatRelative(latest.measuredAt) : 'nenhuma'}
          </Text>
          {aquarium.dimensions ? (
            <View style={styles.dimRow}>
              <Ruler size={13} color={colors.textFaint} />
              <Text variant="caption" color={colors.textFaint}>
                {formatCm(aquarium.dimensions.length)} × {formatCm(aquarium.dimensions.width)} ×{' '}
                {formatCm(aquarium.dimensions.height)} cm · substrato{' '}
                {formatCm(aquarium.dimensions.substrateHeight)} cm
              </Text>
            </View>
          ) : null}
        </View>

        <View style={[styles.tabBar, { borderBottomColor: colors.border }]}>
          {tabs.map((t) => {
            const active = tab === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => setTab(t.key)}
                style={[styles.tab, active && { borderBottomColor: colors.primary }]}
              >
                <Text
                  variant="bodySmall"
                  color={active ? colors.primary : colors.textMuted}
                  style={{ fontWeight: active ? '600' : '500' }}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {tab === 'params' && (
          <View style={styles.section}>
            <View style={styles.paramsGrid}>
              {paramsData.map((p) => {
                const isTemp = p.key === 'temperature';
                const value = isTemp
                  ? latest?.temperature != null
                    ? Number(formatTemperature(latest.temperature, settings.temperatureUnit))
                    : undefined
                  : (latest as unknown as Record<string, number | undefined>)?.[p.key];
                return (
                  <MetricCard
                    key={p.key}
                    label={p.label}
                    value={value}
                    unit={isTemp ? temperatureUnitLabel(settings.temperatureUnit) : p.unit}
                    status={statuses?.[p.key]}
                  />
                );
              })}
            </View>
          </View>
        )}

        {tab === 'fauna' && (
          <View style={styles.section}>
            <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionLabel}>
              Fauna
            </Text>
            {aquarium.fauna && aquarium.fauna.length > 0 ? (
              <View style={styles.entryList}>
                {aquarium.fauna.map((f, i) => (
                  <View
                    key={i}
                    style={[
                      styles.entryItem,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <View style={[styles.equipIcon, { backgroundColor: colors.primarySubtle }]}>
                      <Fish size={16} color={colors.primary} />
                    </View>
                    <Text variant="body" color={colors.textPrimary} style={{ flex: 1 }}>
                      {f.species}
                    </Text>
                    <Text variant="caption" color={colors.textSecondary}>
                      {f.quantity}×
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text variant="bodySmall" color={colors.textMuted}>
                Nenhum animal cadastrado.
              </Text>
            )}

            <Text
              variant="bodySmall"
              color={colors.textPrimary}
              style={[styles.sectionLabel, { marginTop: 20 }]}
            >
              Flora
            </Text>
            {aquarium.flora && aquarium.flora.length > 0 ? (
              <View style={styles.entryList}>
                {aquarium.flora.map((f, i) => (
                  <View
                    key={i}
                    style={[
                      styles.entryItem,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <View style={[styles.equipIcon, { backgroundColor: colors.successBg }]}>
                      <Leaf size={16} color={colors.success} />
                    </View>
                    <Text variant="body" color={colors.textPrimary} style={{ flex: 1 }}>
                      {f.plant}
                    </Text>
                    <Text variant="caption" color={colors.textSecondary}>
                      {f.quantity}×
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text variant="bodySmall" color={colors.textMuted}>
                Nenhuma planta cadastrada.
              </Text>
            )}
          </View>
        )}

        {tab === 'equip' && (
          <View style={styles.section}>
            {equipItems.length === 0 ? (
              <EmptyState
                icon={<Thermometer size={36} color={colors.textMuted} />}
                title="Nenhum equipamento configurado"
                message="Cadastre os equipamentos deste aquário para acompanhar por aqui."
              />
            ) : (
              <View style={styles.equipList}>
                {equipItems.map((e) => (
                  <View
                    key={e.name}
                    style={[
                      styles.equipItem,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <View style={[styles.equipIcon, { backgroundColor: colors.primarySubtle }]}>
                      {e.icon}
                    </View>
                    <Text variant="body" color={colors.textPrimary} style={{ flex: 1 }}>
                      {e.name}
                    </Text>
                    <Text variant="caption" color={colors.success}>
                      Ativo
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.actions,
          { backgroundColor: colors.background, borderTopColor: colors.borderSubtle },
        ]}
      >
        <Button
          title="Nova medição"
          onPress={() => router.push(`/(app)/aquarium/${id}/measurements`)}
          variant="primary"
          size="lg"
          icon={<Plus size={18} color="#FFFFFF" />}
          style={{ flex: 1 }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBtn: {
    position: 'absolute',
    top: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    padding: 16,
  },
  infoTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 9999,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    marginHorizontal: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  section: {
    padding: 16,
  },
  paramsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metricCard: {
    flexBasis: '47%',
    flexGrow: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  metricValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  equipList: {
    gap: 8,
  },
  equipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  equipIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dimRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  sectionLabel: {
    fontWeight: '600',
    marginBottom: 10,
  },
  entryList: {
    gap: 8,
  },
  entryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  actions: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    padding: 16,
    flexDirection: 'row',
  },
});
