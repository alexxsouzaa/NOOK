import React, { useMemo } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { TopBar } from '~/components/ui/TopBar';
import { Text } from '~/components/ui/Text';
import { Badge } from '~/components/ui/Badge';
import { SectionHeader } from '~/components/ui/SectionHeader';
import { RangeBar } from '~/components/ui/RangeBar';
import { TrendChart } from '~/components/ui/TrendChart';
import { Skeleton } from '~/components/ui/Skeleton';
import { useTheme } from '~/theme/ThemeContext';
import { spacing } from '~/theme';
import { useMeasurements, useDeleteMeasurement } from '~/hooks/useMeasurements';
import { useAquariums } from '~/hooks/useAquariums';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { useTopBarScroll } from '~/hooks/useTopBarScroll';
import { evaluateAllParameters, getStatusColor } from '~/utils/parameterRules';
import { trendInterpretation } from '~/utils/trendInterpretation';
import type { Measurement, ParameterStatus } from '~/types/measurement';
import type { AquariumType } from '~/types/aquarium';
import { Trash2, ArrowRight2, ArrowUp, ArrowDown, Minus } from 'reicon-react-native';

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

const AQUARIUM_TYPE_LABEL: Record<AquariumType, string> = {
  freshwater: 'Água doce',
  saltwater: 'Marinho',
  brackish: 'Salobra',
  paludarium: 'Paludário',
  riparium: 'Ripário',
  vivarium: 'Vivário',
};

function trimNum(value: number): string {
  return String(Math.round(value * 100) / 100);
}

function rangeLabel(min: number, max: number): string {
  return `${trimNum(min)}–${trimNum(max)}`;
}

/** Feedback textual curto, baseado apenas nas regras de domínio. */
function feedback(status: ParameterStatus, side?: 'high' | 'low'): string {
  switch (status) {
    case 'normal':
      return 'O resultado está dentro da faixa esperada para este aquário.';
    case 'warning':
      return side === 'high'
        ? 'O resultado está acima da faixa esperada para este aquário.'
        : side === 'low'
          ? 'O resultado está abaixo da faixa esperada para este aquário.'
          : 'O resultado está fora da faixa ideal — acompanhe de perto.';
    case 'critical':
      return side === 'high'
        ? 'O resultado está muito acima do esperado — intervenha em breve.'
        : side === 'low'
          ? 'O resultado está muito abaixo do esperado — intervenha em breve.'
          : 'O resultado está bem fora do esperado — intervenha em breve.';
    default:
      return 'Sem faixa de referência disponível para este parâmetro.';
  }
}

const BADGE_VARIANT: Record<ParameterStatus, 'success' | 'warning' | 'danger' | 'neutral'> = {
  normal: 'success',
  warning: 'warning',
  critical: 'danger',
  no_data: 'neutral',
};

const BADGE_LABEL: Record<ParameterStatus, string> = {
  normal: 'Normal',
  warning: 'Atenção',
  critical: 'Crítico',
  no_data: 'Sem referência',
};

function badgeVariantFor(status: ParameterStatus) {
  return BADGE_VARIANT[status] ?? 'neutral';
}

function badgeLabelFor(status: ParameterStatus) {
  return BADGE_LABEL[status] ?? 'Sem referência';
}

/** Ordena os parâmetros medidos: mais crítico primeiro, mantendo ordem padrão entre iguais. */
function sortBySeverity(keys: ParamKey[], statuses: Record<string, ParameterStatus>): ParamKey[] {
  const rank: Record<ParameterStatus, number> = {
    critical: 0,
    warning: 1,
    normal: 2,
    no_data: 3,
  };
  return [...keys].sort(
    (a, b) => (rank[statuses[a] ?? 'normal'] ?? 2) - (rank[statuses[b] ?? 'normal'] ?? 2)
  );
}

export default function MeasurementDetailScreen() {
  const { id, measurementId } = useLocalSearchParams<{ id: string; measurementId: string }>();
  const { colors, isDark } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const { scrolled, onScroll } = useTopBarScroll();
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
          <Skeleton width="100%" height={140} borderRadius={16} />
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

  const measuredKeys = sortBySeverity(
    PARAM_KEYS.filter((k) => measurement[k] !== undefined && measurement[k] !== null),
    statuses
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
  // 16px de padding da tela + 14px de padding do card + 1px de borda de cada lado.
  const historyChartWidth = Math.max(windowWidth - 62, 200);

  const confirmDelete = () =>
    Alert.alert('Excluir teste', 'Tem certeza que deseja excluir este teste?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () =>
          remove.mutate(
            { aquariumId: id!, measurementId: measurementId! },
            { onSuccess: () => router.navigate('/(app)/history') }
          ),
      },
    ]);

  const headerDelete = {
    icon: <Trash2 size={20} color={colors.danger} />,
    label: 'Excluir teste',
    onPress: confirmDelete,
  };

  // Série de histórico de um parâmetro (medições ordenadas por data, excluindo a atual).
  const historyFor = (key: ParamKey): { value: number; label: string }[] =>
    measurements
      ? measurements
          .filter((m) => m.id !== measurementId && m[key] !== undefined && m[key] !== null)
          .map((m) => ({
            value: m[key] as number,
            label: new Date(m.measuredAt).toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit',
            }),
          }))
          .reverse()
          .slice(-20)
      : [];

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar title="Detalhes do Teste" scrolled={scrolled} action={headerDelete} />

      <ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.content}
      >
        {measuredKeys.length === 0 ? (
          <Text variant="bodySmall" color={colors.textSecondary} style={styles.noData}>
            Este teste não registrou parâmetros.
          </Text>
        ) : (
          measuredKeys.map((key) => {
            const value = measurement[key] as number;
            const status = statuses[key] ?? 'no_data';
            const limits = effectiveLimits[key];
            const statusColor = getStatusColor(status, isDark ? 'dark' : 'light');
            const hasReference = Boolean(limits);
            const side =
              value !== undefined && limits
                ? value > (limits.warningMax ?? limits.max)
                  ? 'high'
                  : value < (limits.warningMin ?? limits.min)
                    ? 'low'
                    : undefined
                : undefined;
            const hist = historyFor(key);
            const trend = trendInterpretation(
              key,
              hist,
              effectiveLimits,
              key === 'ammonia' || key === 'nitrite' || key === 'nitrate'
                ? { downIsGood: true, label: PARAM_UI[key].label, unit: PARAM_UI[key].unit }
                : { label: PARAM_UI[key].label, unit: PARAM_UI[key].unit }
            );
            const trendColor =
              trend?.tone === 'success'
                ? colors.success
                : trend?.tone === 'danger'
                  ? colors.danger
                  : trend?.tone === 'warning'
                    ? colors.warning
                    : colors.textMuted;

            return (
              <View
                key={key}
                testID={`param-${key}`}
                style={[styles.paramCard, { borderColor: colors.border }]}
              >
                {/* Bloco contínuo por parâmetro */}
                <View style={styles.paramBlock}>
                  <View style={styles.paramHeadRow}>
                    <Text variant="body" color={colors.textSecondary} style={styles.paramName}>
                      {PARAM_UI[key].label}
                    </Text>
                    <Badge variant={badgeVariantFor(status)} size="sm">
                      {badgeLabelFor(status)}
                    </Badge>
                  </View>

                  <View style={styles.valueRow}>
                    <Text variant="display" color={colors.textPrimary} style={styles.value}>
                      {trimNum(value)}
                    </Text>
                    {PARAM_UI[key].unit ? (
                      <Text variant="body" color={colors.textMuted} style={styles.unit}>
                        {PARAM_UI[key].unit}
                      </Text>
                    ) : null}
                  </View>

                  {/* Faixa de referência visual */}
                  {hasReference ? (
                    <View style={styles.rangeWrap}>
                      <RangeBar
                        value={value}
                        min={limits!.min}
                        max={limits!.max}
                        idealMin={limits!.warningMin ?? limits!.min}
                        idealMax={limits!.warningMax ?? limits!.max}
                        statusColor={statusColor}
                        accessibilityLabel={`${PARAM_UI[key].label}: ${trimNum(value)}. Faixa ${rangeLabel(limits!.warningMin ?? limits!.min, limits!.warningMax ?? limits!.max)}`}
                      />
                      <Text variant="caption" color={colors.textMuted} style={styles.rangeText}>
                        Faixa esperada:{' '}
                        {rangeLabel(
                          limits!.warningMin ?? limits!.min,
                          limits!.warningMax ?? limits!.max
                        )}
                        {PARAM_UI[key].unit ? ` ${PARAM_UI[key].unit}` : ''}
                      </Text>
                    </View>
                  ) : (
                    <Badge variant="neutral" size="sm">
                      Sem faixa de referência disponível
                    </Badge>
                  )}

                  {/* Feedback textual */}
                  <Text
                    variant="bodySmall"
                    color={hasReference && status !== 'normal' ? statusColor : colors.textSecondary}
                    style={styles.feedback}
                  >
                    {hasReference
                      ? feedback(status, side)
                      : 'Este parâmetro não possui uma faixa de referência configurada. O valor foi apresentado normalmente.'}
                  </Text>
                </View>

                {/* Evolução do parâmetro (só se houver dados) */}
                {hist.length >= 2 ? (
                  <View style={styles.historyBlock}>
                    <Text
                      variant="bodySmall"
                      color={colors.textPrimary}
                      style={styles.historyTitle}
                    >
                      Histórico do {PARAM_UI[key].label.toLowerCase()}
                    </Text>
                    <TrendChart
                      data={hist}
                      width={historyChartWidth}
                      height={120}
                      color={statusColor}
                      limits={limits}
                      showAxis
                      formatValue={trimNum}
                      unit={PARAM_UI[key].unit}
                      accessibilityLabel={`Evolução de ${PARAM_UI[key].label}. ${hist.length} registros. Último valor: ${trimNum(hist[hist.length - 1].value)}${
                        PARAM_UI[key].unit ? ` ${PARAM_UI[key].unit}` : ''
                      }.`}
                    />
                    {trend ? (
                      <View style={styles.historyInterpret}>
                        {trend.icon === 'up' ? (
                          <ArrowUp size={13} color={trendColor} />
                        ) : trend.icon === 'down' ? (
                          <ArrowDown size={13} color={trendColor} />
                        ) : (
                          <Minus size={13} color={trendColor} />
                        )}
                        <Text
                          variant="caption"
                          color={trendColor}
                          style={styles.historyInterpretText}
                        >
                          {trend.detail}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                ) : null}
              </View>
            );
          })
        )}

        {/* Contexto discreto do teste */}
        <View style={styles.infoSection}>
          <SectionHeader title="Informações do teste" variant="bodySmall" />
          <InfoRow label="Data" value={dateLabel} />
          <InfoRow label="Horário" value={timeLabel} />
          {aquarium ? <InfoRow label="Aquário" value={aquarium.name} /> : null}
          {aquarium ? (
            <InfoRow label="Tipo" value={AQUARIUM_TYPE_LABEL[aquarium.type] ?? aquarium.type} />
          ) : null}
          {measurement.notes ? (
            <View style={styles.infoNote}>
              <Text variant="caption" color={colors.textSecondary} style={styles.infoLabel}>
                Observação
              </Text>
              <Text variant="bodySmall" color={colors.textSecondary}>
                {measurement.notes}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Ação para o histórico completo */}
        <TouchableOpacity
          style={styles.moreWrap}
          activeOpacity={0.7}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Ver histórico completo"
          onPress={() => router.navigate('/(app)/history')}
        >
          <Text variant="bodySmall" color={colors.primary} style={styles.moreLink}>
            Ver histórico completo
          </Text>
          <ArrowRight2 size={14} color={colors.primary} />
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.infoRow}>
      <Text variant="caption" color={colors.textMuted} style={styles.infoLabel}>
        {label}
      </Text>
      <Text variant="bodySmall" color={colors.textPrimary} style={styles.infoValue}>
        {value}
      </Text>
    </View>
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
  noData: {
    textAlign: 'center',
    paddingVertical: 40,
  },
  paramCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 4,
    marginBottom: 12,
  },
  paramBlock: {
    gap: 8,
  },
  paramHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paramName: {
    fontWeight: '600',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  value: {
    fontWeight: '700',
    fontSize: 34,
    lineHeight: 40,
  },
  unit: {
    fontWeight: '500',
  },
  rangeWrap: {
    gap: 4,
  },
  rangeText: {
    textAlign: 'right',
  },
  feedback: {
    lineHeight: 18,
  },
  historyBlock: {
    gap: 8,
    paddingVertical: 8,
  },
  historyTitle: {
    fontWeight: '600',
  },
  historyInterpret: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  historyInterpretText: {
    flex: 1,
  },
  infoSection: {
    marginTop: 20,
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    flexShrink: 1,
  },
  infoValue: {
    flexShrink: 1,
    marginLeft: 16,
    textAlign: 'right',
  },
  infoNote: {
    gap: 2,
    marginTop: 4,
  },
  moreWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[1.5],
    marginTop: spacing[5],
    minHeight: 44,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    alignSelf: 'center',
  },
  moreLink: {
    fontWeight: '600',
  },
});
