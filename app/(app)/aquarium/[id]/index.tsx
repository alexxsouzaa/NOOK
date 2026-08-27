import React from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useAquarium } from '~/hooks/useAquariums';
import { useMeasurements } from '~/hooks/useMeasurements';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { Screen } from '~/components/ui/Screen';
import { Text } from '~/components/ui/Text';
import { Heading } from '~/components/ui/Heading';
import { Button } from '~/components/ui/Button';
import { ParameterCard } from '~/components/ui/ParameterCard';
import { MeasurementCard } from '~/components/measurement/MeasurementCard';
import { TopBar } from '~/components/ui/TopBar';
import { useTheme } from '~/theme/ThemeContext';
import { Skeleton } from '~/components/ui/Skeleton';
import { EmptyState } from '~/components/ui/EmptyState';
import { ErrorState } from '~/components/ui/ErrorState';
import { evaluateAllParameters } from '~/utils/parameterRules';
import { Plus, Pencil } from 'lucide-react-native';

export default function AquariumDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const {
    data: aquarium,
    isLoading: isLoadingAquarium,
    error: aquariumError,
    refetch: refetchAquarium,
  } = useAquarium(id!);
  const { data: measurements, isLoading: isLoadingMeasurements } = useMeasurements(id!, 5);
  const effectiveLimits = useEffectiveLimits(id!);

  if (isLoadingAquarium || isLoadingMeasurements) {
    return (
      <Screen scroll>
        <Skeleton width="60%" height={24} borderRadius={8} style={{ marginBottom: 8 }} />
        <Skeleton width="35%" height={14} borderRadius={6} style={{ marginBottom: 24 }} />
        <Skeleton width="40%" height={18} borderRadius={6} style={{ marginBottom: 12 }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <View
              key={i}
              style={{
                flex: 1,
                minWidth: '45%',
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 16,
              }}
            >
              <Skeleton width="55%" height={12} borderRadius={6} style={{ marginBottom: 8 }} />
              <Skeleton width="40%" height={22} borderRadius={6} />
            </View>
          ))}
        </View>
      </Screen>
    );
  }
  if (aquariumError)
    return <ErrorState message="Erro ao carregar aquário." onRetry={refetchAquarium} />;
  if (!aquarium) return <ErrorState message="Aquário não encontrado." />;

  const latestMeasurement = measurements && measurements.length > 0 ? measurements[0] : null;
  const statuses = latestMeasurement
    ? evaluateAllParameters(latestMeasurement, effectiveLimits)
    : null;

  return (
    <Screen padding={false}>
      <TopBar title={aquarium.name} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      >
        <View
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <View style={{ flex: 1 }}>
            <Heading level={2}>{aquarium.name}</Heading>
            <Text variant="bodySmall" color={colors.textMuted}>
              {aquarium.volume}L • {aquarium.type}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Button
              title="Medir"
              onPress={() => router.push(`/(app)/aquarium/${id}/measurements`)}
              variant="primary"
              size="sm"
              icon={<Plus size={16} color="#FFFFFF" />}
            />
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Editar aquário"
              onPress={() => router.push(`/aquario/${id}/editar`)}
              style={[
                styles.editBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Pencil size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {latestMeasurement ? (
          <>
            <Text
              variant="h3"
              color={colors.textPrimary}
              style={{ marginTop: 24, marginBottom: 12 }}
            >
              Última medição
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              <ParameterCard
                label="Temperatura"
                value={latestMeasurement.temperature}
                unit="°C"
                status={statuses?.temperature || 'no_data'}
                target={aquarium.temperatureTarget}
              />
              <ParameterCard
                label="pH"
                value={latestMeasurement.ph}
                status={statuses?.ph || 'no_data'}
                target={aquarium.phTarget}
              />
              <ParameterCard
                label="Amônia"
                value={latestMeasurement.ammonia}
                unit="ppm"
                status={statuses?.ammonia || 'no_data'}
              />
              <ParameterCard
                label="Nitrito"
                value={latestMeasurement.nitrite}
                unit="ppm"
                status={statuses?.nitrite || 'no_data'}
              />
              <ParameterCard
                label="Nitrato"
                value={latestMeasurement.nitrate}
                unit="ppm"
                status={statuses?.nitrate || 'no_data'}
              />
            </View>
          </>
        ) : (
          <EmptyState
            title="Nenhuma medição registrada"
            message="Registre sua primeira medição para acompanhar os parâmetros."
            action={
              <Button
                title="Registrar medição"
                onPress={() => router.push(`/(app)/aquarium/${id}/measurements`)}
                variant="primary"
              />
            }
          />
        )}

        {measurements && measurements.length > 0 && (
          <>
            <Text
              variant="h3"
              color={colors.textPrimary}
              style={{ marginTop: 24, marginBottom: 12 }}
            >
              Medições recentes
            </Text>
            {measurements.slice(0, 5).map((measurement) => (
              <View key={measurement.id} style={{ marginBottom: 12 }}>
                <MeasurementCard measurement={measurement} limits={effectiveLimits} />
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  editBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
