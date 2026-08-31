import React, { useMemo } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { TopBar } from '~/components/ui/TopBar';
import { Text } from '~/components/ui/Text';
import { List, ListRow } from '~/components/ui/List';
import { StatusBadge } from '~/components/ui/StatusBadge';
import { Skeleton } from '~/components/ui/Skeleton';
import { useTheme } from '~/theme/ThemeContext';
import { useMeasurements, useDeleteMeasurement } from '~/hooks/useMeasurements';
import { useAquariums } from '~/hooks/useAquariums';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { useTopBarScroll } from '~/hooks/useTopBarScroll';
import { evaluateAllParameters } from '~/utils/parameterRules';
import type { Measurement, ParameterStatus } from '~/types/measurement';
import { Flask, Trash2 } from 'reicon-react-native';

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

function trimNum(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/** Faixa esperada legível a partir dos limites. */
function rangeLabel(limits: { min: number; max: number }): string {
  return `${trimNum(limits.min)}–${trimNum(limits.max)}`;
}

/** Interpretação didática do resultado (baseada apenas nas regras de domínio). */
function interpretation(status: ParameterStatus, onIdealSide?: 'high' | 'low'): string {
  switch (status) {
    case 'normal':
      return 'Seu resultado está dentro da faixa esperada.';
    case 'warning':
      return onIdealSide === 'high'
        ? 'O resultado está acima da faixa esperada — acompanhe de perto.'
        : onIdealSide === 'low'
          ? 'O resultado está abaixo da faixa esperada — acompanhe de perto.'
          : 'O resultado está fora da faixa ideal — acompanhe de perto.';
    case 'critical':
      return onIdealSide === 'high'
        ? 'O resultado está muito acima do esperado.'
        : onIdealSide === 'low'
          ? 'O resultado está muito abaixo do esperado.'
          : 'O resultado está bem fora do esperado.';
    default:
      return 'Sem faixa de referência disponível para este parâmetro.';
  }
}

export default function MeasurementDetailScreen() {
  const { id, measurementId } = useLocalSearchParams<{ id: string; measurementId: string }>();
  const { colors } = useTheme();
  const { scrolled } = useTopBarScroll();
  const { data: aquariums } = useAquariums();
  const { data: measurements, isLoading } = useMeasurements(id || '');
  const effectiveLimits = useEffectiveLimits(id || '');
  const remove = useDeleteMeasurement();

  const aquarium = aquariums?.find((a) => a.id === id);
  const measurement = useMemo<Measurement | undefined>(
    () => measurements?.find((m) => m.id === measurementId),
    [measurements, measurementId]
  );
  const statuses = measurement ? evaluateAllParameters(measurement, effectiveLimits) : {};

  if (isLoading) {
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar title="Detalhes do Teste" scrolled={scrolled} />
        <View style={{ padding: 16, gap: 12 }}>
          <Skeleton width="100%" height={120} borderRadius={16} />
          <Skeleton width="100%" height={200} borderRadius={16} />
        </View>
      </Screen>
    );
  }

  if (!measurement) {
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar title="Detalhes do Teste" scrolled={scrolled} />
        <View style={styles.centered}>
          <Text variant="body" color={colors.textSecondary}>
            Registro não encontrado.
          </Text>
        </View>
      </Screen>
    );
  }

  const measuredKeys = PARAM_KEYS.filter(
    (k) => measurement[k] !== undefined && measurement[k] !== null
  );
  const dateLabel = new Date(measurement.measuredAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const timeLabel = new Date(measurement.measuredAt).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const confirmDelete = () =>
    Alert.alert('Excluir teste', 'Tem certeza que deseja excluir este teste?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () =>
          remove.mutate(
            { aquariumId: id!, measurementId: measurementId! },
            { onSuccess: () => router.back() }
          ),
      },
    ]);

  const headerDelete = {
    icon: <Trash2 size={20} color={colors.danger} />,
    label: 'Excluir teste',
    onPress: confirmDelete,
  };

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar title="Detalhes do Teste" scrolled={scrolled} action={headerDelete} />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Contexto do aquário */}
        {aquarium ? (
          <View style={[styles.contextCard, { backgroundColor: colors.surfaceSecondary }]}>
            <Text variant="body" color={colors.textPrimary} style={styles.contextName}>
              {aquarium.name}
            </Text>
            <Text variant="caption" color={colors.textMuted}>
              {dateLabel} · {timeLabel}
            </Text>
          </View>
        ) : null}

        {/* Resultados por parâmetro */}
        {measuredKeys.length === 0 ? (
          <Text variant="bodySmall" color={colors.textSecondary}>
            Este teste não registrou parâmetros.
          </Text>
        ) : (
          <List>
            {measuredKeys.map((key, i) => {
              const value = measurement[key] as number;
              const limits = effectiveLimits[key];
              return (
                <ListRow
                  key={`${key}-${i}`}
                  icon={<Flask size={18} color={colors.textMuted} />}
                  title={PARAM_UI[key].label}
                  subtitle={
                    limits
                      ? `Faixa esperada ${rangeLabel({ min: limits.warningMin ?? limits.min, max: limits.warningMax ?? limits.max })}${PARAM_UI[key].unit ? ` ${PARAM_UI[key].unit}` : ''}`
                      : 'Sem referência'
                  }
                  trailing={
                    <View style={styles.trailingValue}>
                      <Text variant="body" color={colors.textPrimary} style={styles.value}>
                        {trimNum(value)}
                      </Text>
                      {PARAM_UI[key].unit ? (
                        <Text variant="caption" color={colors.textMuted}>
                          {PARAM_UI[key].unit}
                        </Text>
                      ) : null}
                    </View>
                  }
                />
              );
            })}
          </List>
        )}

        {/* Interpretação do resultado (por parâmetro) */}
        {measuredKeys.length > 0 ? (
          <View style={{ gap: 10, marginTop: 16 }}>
            {measuredKeys.map((key) => {
              const status = statuses[key];
              const value = measurement[key] as number;
              const limits = effectiveLimits[key];
              const onIdealSide =
                value !== undefined && limits
                  ? value > (limits.warningMax ?? limits.max)
                    ? 'high'
                    : value < (limits.warningMin ?? limits.min)
                      ? 'low'
                      : undefined
                  : undefined;
              return (
                <View
                  key={key}
                  style={[
                    styles.interpretCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.interpretHead}>
                    <Text variant="body" color={colors.textPrimary} style={styles.interpretName}>
                      {PARAM_UI[key].label}
                    </Text>
                    <StatusBadge status={status} size="md" />
                  </View>
                  <Text
                    variant="bodySmall"
                    color={colors.textSecondary}
                    style={styles.interpretText}
                  >
                    {interpretation(status, onIdealSide)}
                  </Text>
                </View>
              );
            })}
          </View>
        ) : null}

        {/* Observações */}
        {measurement.notes ? (
          <View style={[styles.notesCard, { backgroundColor: colors.surfaceSecondary }]}>
            <Text variant="body" color={colors.textPrimary} style={styles.notesTitle}>
              Observações
            </Text>
            <Text variant="bodySmall" color={colors.textSecondary}>
              {measurement.notes}
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contextCard: {
    borderRadius: 16,
    padding: 16,
    gap: 2,
    marginBottom: 16,
  },
  contextName: {
    fontWeight: '600',
  },
  trailingValue: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  value: {
    fontWeight: '700',
  },
  interpretCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 4,
  },
  interpretHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  interpretName: {
    fontWeight: '600',
  },
  interpretText: {
    lineHeight: 18,
  },
  notesCard: {
    borderRadius: 16,
    padding: 16,
    gap: 4,
    marginTop: 16,
  },
  notesTitle: {
    fontWeight: '600',
  },
});
