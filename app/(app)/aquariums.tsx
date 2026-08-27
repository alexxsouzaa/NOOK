import React, { useState } from 'react';
import { View, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { BlurredScreen } from '~/components/navigation/blurTarget';
import { Text } from '~/components/ui/Text';
import { Heading } from '~/components/ui/Heading';
import { Badge } from '~/components/ui/Badge';
import { Button } from '~/components/ui/Button';
import { Skeleton } from '~/components/ui/Skeleton';
import { EmptyState } from '~/components/ui/EmptyState';
import { ErrorState } from '~/components/ui/ErrorState';
import { PressableScale } from '~/components/ui/PressableScale';
import { useTheme } from '~/theme/ThemeContext';
import { useAquariums } from '~/hooks/useAquariums';
import { useMeasurements } from '~/hooks/useMeasurements';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { evaluateAllParameters, getStatusColor } from '~/utils/parameterRules';
import { aquariumStatusMap, AquariumStatus } from '~/utils/aquariumStatus';
import { Aquarium } from '~/types/aquarium';
import { Measurement, ParameterLimits } from '~/types/measurement';
import { Fish, Plus, Thermometer, FlaskConical, ChevronRight } from 'lucide-react-native';

const typeLabels: Record<string, string> = {
  freshwater: 'Água Doce',
  saltwater: 'Água Salgada',
  brackish: 'Salobra',
  paludarium: 'Paludário',
  riparium: 'Ripário',
  vivarium: 'Vivário',
};

function deriveStatus(
  measurement?: Measurement | null,
  limits?: Record<string, ParameterLimits>
): AquariumStatus {
  if (!measurement) return 'sem_dados';
  const hasAny = [
    measurement.temperature,
    measurement.ph,
    measurement.ammonia,
    measurement.nitrite,
    measurement.nitrate,
    measurement.kh,
    measurement.gh,
    measurement.tds,
  ].some((v) => v !== undefined && v !== null);
  if (!hasAny) return 'sem_dados';

  const statuses = evaluateAllParameters(measurement, limits);
  const values = Object.values(statuses);
  if (values.includes('critical')) return 'critico';
  if (values.includes('warning')) return 'atencao';
  return 'estavel';
}

function formatRelative(date?: Date): string | null {
  if (!date) return null;
  const d = date instanceof Date ? date : new Date(date);
  const diffHours = Math.floor((new Date().getTime() - d.getTime()) / 3600000);
  if (diffHours < 1) return 'Agora';
  if (diffHours < 24) return `há ${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Ontem';
  return `há ${diffDays}d`;
}

function AquariumCardItem({ aquarium }: { aquarium: Aquarium }) {
  const { colors, isDark } = useTheme();
  const { data: latestMeasurements } = useMeasurements(aquarium.id, 1);
  const effectiveLimits = useEffectiveLimits(aquarium.id);
  const latest = latestMeasurements?.[0] ?? null;

  const status = deriveStatus(latest, effectiveLimits);
  const info = aquariumStatusMap[status];
  const statuses = latest ? evaluateAllParameters(latest, effectiveLimits) : null;

  const tempColor =
    latest?.temperature !== undefined && statuses
      ? getStatusColor(statuses.temperature, isDark ? 'dark' : 'light')
      : colors.textMuted;
  const phColor =
    latest?.ph !== undefined && statuses
      ? getStatusColor(statuses.ph, isDark ? 'dark' : 'light')
      : colors.textMuted;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={aquarium.name}
      onPress={() => router.push(`/(app)/aquarium/${aquarium.id}`)}
    >
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.cardBanner, { backgroundColor: colors.surfaceSecondary }]}>
          <Fish size={44} color={colors.textMuted} opacity={0.25} />
          <View style={styles.cardBadge}>
            <Badge variant={info.variant}>{info.label}</Badge>
          </View>
        </View>

        <View style={styles.cardBody}>
          <Text variant="body" color={colors.textPrimary} style={{ fontWeight: '600' }}>
            {aquarium.name}
          </Text>
          <Text
            variant="caption"
            color={colors.textMuted}
            style={{ fontFamily: 'monospace', marginTop: 2 }}
          >
            {aquarium.volume} L · {typeLabels[aquarium.type] || aquarium.type}
          </Text>

          <View style={styles.paramsRow}>
            <View style={styles.param}>
              <View style={styles.paramLabel}>
                <Thermometer size={12} color={tempColor} />
                <Text variant="caption" color={colors.textMuted} style={styles.paramLabelText}>
                  Temperatura
                </Text>
              </View>
              <Text
                variant="bodySmall"
                color={tempColor}
                style={{ fontWeight: '600', fontFamily: 'monospace' }}
              >
                {latest?.temperature !== undefined ? `${latest.temperature.toFixed(1)}°C` : '—'}
              </Text>
            </View>

            <View style={styles.param}>
              <View style={styles.paramLabel}>
                <FlaskConical size={12} color={phColor} />
                <Text variant="caption" color={colors.textMuted} style={styles.paramLabelText}>
                  pH
                </Text>
              </View>
              <Text
                variant="bodySmall"
                color={phColor}
                style={{ fontWeight: '600', fontFamily: 'monospace' }}
              >
                {latest?.ph !== undefined ? latest.ph.toFixed(1) : '—'}
              </Text>
            </View>

            {latest && (
              <View style={styles.param}>
                <View style={styles.paramLabel}>
                  <View style={[styles.statusDot, { backgroundColor: info.color }]} />
                  <Text variant="caption" color={colors.textMuted} style={styles.paramLabelText}>
                    {info.label}
                  </Text>
                </View>
                <Text variant="bodySmall" color={info.color} style={{ fontWeight: '600' }}>
                  {latest ? formatRelative(latest.measuredAt) : '—'}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={[styles.cardFooter, { borderTopColor: colors.borderSubtle }]}>
          {latest ? (
            <>
              <Text variant="caption" color={colors.textMuted}>
                Última medição: {formatRelative(latest.measuredAt)}
              </Text>
              <ChevronRight size={16} color={colors.textMuted} />
            </>
          ) : (
            <>
              <Text variant="caption" color={colors.textMuted}>
                Nenhuma medição registrada ainda
              </Text>
              <ChevronRight size={16} color={colors.textMuted} />
            </>
          )}
        </View>
      </View>
    </PressableScale>
  );
}

function AquariumsSkeleton() {
  const { colors } = useTheme();
  return (
    <Screen>
      <View style={{ gap: 12 }}>
        <Skeleton width={160} height={28} borderRadius={8} style={{ marginBottom: 8 }} />
        {Array.from({ length: 3 }).map((_, i) => (
          <View
            key={i}
            style={{
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              overflow: 'hidden',
            }}
          >
            <Skeleton height={120} borderRadius={0} />
            <View style={{ padding: 14, gap: 10 }}>
              <Skeleton width="55%" height={16} borderRadius={6} />
              <Skeleton width="40%" height={12} borderRadius={6} />
              <Skeleton width="80%" height={12} borderRadius={6} />
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}

export default function AquariumsScreen() {
  const { colors } = useTheme();
  const { data: aquariums, isLoading, isError, refetch } = useAquariums();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const listHeader = (
    <View style={styles.listHeader}>
      <Heading level={2}>Meus Aquários</Heading>
      {aquariums && aquariums.length > 0 && (
        <Text variant="bodySmall" color={colors.textMuted} style={{ marginTop: 4 }}>
          {aquariums.length}{' '}
          {aquariums.length === 1 ? 'aquário cadastrado' : 'aquários cadastrados'}
        </Text>
      )}
    </View>
  );

  return (
    <BlurredScreen>
      {isLoading ? (
        <AquariumsSkeleton />
      ) : isError ? (
        <ErrorState message="Erro ao carregar seus aquários." onRetry={refetch} />
      ) : !aquariums || aquariums.length === 0 ? (
        <Screen>
          <EmptyState
            icon={<Fish size={48} color={colors.textMuted} />}
            title="Nenhum aquário cadastrado"
            message="Adicione seu primeiro aquário para começar a monitorar os parâmetros da água."
            action={
              <Button
                title="Criar primeiro aquário"
                onPress={() => router.push('/criar-aquario')}
                variant="primary"
                icon={<Plus size={18} color="#FFFFFF" />}
              />
            }
          />
        </Screen>
      ) : (
        <Screen padding={false}>
          <FlatList
            style={styles.list}
            contentContainerStyle={styles.listContent}
            data={aquariums}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <AquariumCardItem aquarium={item} />}
            ListHeaderComponent={listHeader}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }
          />

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Adicionar aquário"
            onPress={() => router.push('/criar-aquario')}
            style={[styles.fab, { backgroundColor: colors.primaryDark }]}
            activeOpacity={0.85}
          >
            <Plus size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </Screen>
      )}
    </BlurredScreen>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 110,
  },
  listHeader: {
    marginBottom: 12,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  cardBanner: {
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cardBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  cardBody: {
    padding: 14,
  },
  paramsRow: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 12,
  },
  param: {
    gap: 4,
  },
  paramLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  paramLabelText: {
    textTransform: 'uppercase',
    letterSpacing: 0.06,
    fontSize: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cardFooter: {
    padding: 10,
    paddingHorizontal: 14,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 96,
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
});
