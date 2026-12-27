import React, { useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { TopBar } from '~/components/ui/TopBar';
import { Text } from '~/components/ui/Text';
import { Button } from '~/components/ui/Button';
import { Badge } from '~/components/ui/Badge';
import { Card } from '~/components/ui/Card';
import { ListCard } from '~/components/ui/ListCard';
import { SectionHeader } from '~/components/ui/SectionHeader';
import { RangeBar } from '~/components/ui/RangeBar';
import { TrendChart } from '~/components/ui/TrendChart';
import { Skeleton } from '~/components/ui/Skeleton';
import { EmptyState } from '~/components/ui/EmptyState';
import { useTheme } from '~/theme/ThemeContext';
import { radius, spacing, typography } from '~/theme';
import { useMeasurements } from '~/hooks/useMeasurements';
import { useAquariums } from '~/hooks/useAquariums';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { evaluateAllParameters, getStatusColor } from '~/utils/parameterRules';
import { trendInterpretation } from '~/utils/trendInterpretation';
import type { Measurement, ParameterStatus } from '~/types/measurement';
import type { AquariumType } from '~/types/aquarium';
import { Flask, ArrowRight2, ArrowUp, ArrowDown, Minus, ChevronRight, Grid2, List as ListIcon } from 'reicon-react-native';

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

/** Rótulo curto do eixo X: hora no dia de referência, dd/MM nos demais dias. */
function formatHistoryLabel(value: Date | number | string, referenceDay: string): string {
  const d = new Date(value);
  const day = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  return day === referenceDay
    ? d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    : day;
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

/** Rótulo acessível do ícone de tendência, combinado ao detalhe textual. */
function trendDetailLabel(icon: 'up' | 'down' | 'flat' | undefined, detail: string): string {
  const direction =
    icon === 'up'
      ? 'tendência de alta'
      : icon === 'down'
        ? 'tendência de baixa'
        : 'tendência estável';
  return `${direction}. ${detail}`;
}

/** Dica de acessibilidade para o ícone de tendência. */
function trendAccessibilityHint(icon: 'up' | 'down' | 'flat' | undefined): string {
  if (icon === 'up') return 'O valor vem subindo no período.';
  if (icon === 'down') return 'O valor vem caindo no período.';
  return 'O valor se mantém estável no período.';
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
  const { data: aquariums } = useAquariums();
  const { data: measurements, isLoading } = useMeasurements(id || '', 100);
  const effectiveLimits = useEffectiveLimits(id || '');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const aquarium = aquariums?.find((a) => a.id === id);
  const measurement = useMemo<Measurement | undefined>(
    () => measurements?.find((m) => m.id === measurementId),
    [measurements, measurementId]
  );
  const statuses = useMemo(
    () => (measurement ? evaluateAllParameters(measurement, effectiveLimits) : {}),
    [measurement, effectiveLimits]
  );
  const referenceDay = measurement
    ? new Date(measurement.measuredAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
      })
    : '';
  // Séries de histórico por parâmetro (até 20 pontos, excluindo a medição atual).
  const histories = useMemo(() => {
    const out = {} as Record<ParamKey, { value: number; label: string }[]>;
    if (!measurements) return out;
    for (const key of PARAM_KEYS) {
      out[key] = measurements
        .filter((m) => m.id !== measurementId && m[key] !== undefined && m[key] !== null)
        .map((m) => ({
          value: m[key] as number,
          label: formatHistoryLabel(m.measuredAt, referenceDay),
        }))
        .reverse()
        .slice(-20);
    }
    return out;
  }, [measurements, measurementId, referenceDay]);
  const measuredKeys = useMemo(
    () =>
      measurement
        ? sortBySeverity(
            PARAM_KEYS.filter((k) => measurement[k] !== undefined && measurement[k] !== null),
            statuses
          )
        : [],
    [measurement, statuses]
  );

  if (isLoading) {
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar title="Detalhes do Teste" />
        <View
          accessible
          accessibilityLabel="Carregando detalhes do teste"
          accessibilityState={{ busy: true }}
          style={{ padding: spacing[4], gap: spacing[3] }}
        >
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} width="100%" height={160} borderRadius={radius.lg} />
          ))}
        </View>
      </Screen>
    );
  }

  if (!measurement) {
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar title="Detalhes do Teste" />
        <View style={styles.centered}>
          <EmptyState
            icon={<Flask size={30} color={colors.textMuted} />}
            title="Registro não encontrado"
            message="Este teste pode ter sido excluído ou não está mais disponível."
            action={
              <Button variant="secondary" onPress={() => router.navigate('/(app)/history')}>
                <Text>Ver histórico</Text>
              </Button>
            }
          />
        </View>
      </Screen>
    );
  }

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

  const viewIcon = viewMode === 'grid' ? (
    <Grid2 size={20} color={colors.onPrimary} />
  ) : (
    <ListIcon size={20} color={colors.textPrimary} />
  );

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar
        title="Detalhes do Teste"
        titleSize="lg"
        subtitle={aquarium ? aquarium.name : undefined}
        right={
          <View style={styles.headerActions}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={
                viewMode === 'grid'
                  ? 'Alternar para visualização em lista'
                  : 'Alternar para visualização em grade'
              }
              onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              style={[
                styles.headerAction,
                viewMode === 'grid'
                  ? { backgroundColor: colors.primary }
                  : { backgroundColor: colors.surface },
              ]}
              hitSlop={8}
            >
              {viewIcon}
            </TouchableOpacity>
          </View>
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        {measuredKeys.length === 0 ? (
          <Text variant="bodySmall" color={colors.textSecondary} style={styles.noData}>
            Este teste não registrou parâmetros.
          </Text>
        ) : (
          <View
            style={[
              styles.measurementsWrap,
              viewMode === 'grid' && styles.measurementsGridWrap,
            ]}
          >
            {measuredKeys.map((key) => {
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
              const hist = histories[key];
              const expectedRange =
                hasReference
                  ? rangeLabel(
                      limits!.warningMin ?? limits!.min,
                      limits!.warningMax ?? limits!.max
                    )
                  : '';
              const positionLabel =
                side === 'high' ? ' Acima da faixa.' : side === 'low' ? ' Abaixo da faixa.' : '';
              const unitText = PARAM_UI[key].unit ? ` ${PARAM_UI[key].unit}` : '';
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
                  style={viewMode === 'grid' ? styles.gridCell : undefined}
                >
                  <Card
                    gap={spacing[1]}
                    accessibilityLabel={`${PARAM_UI[key].label}: ${trimNum(value)}${unitText}. ${badgeLabelFor(status)}.${
                      hasReference
                        ? ` Faixa esperada: ${expectedRange}${unitText}.${positionLabel} ${feedback(status, side)}`
                        : ' Sem faixa de referência configurada para este parâmetro.'
                    }`}
                    onPress={() => router.navigate('/(app)/history')}
                    style={[
                      { borderColor: colors.border, marginBottom: viewMode === 'grid' ? 0 : spacing[3] },
                      viewMode === 'grid' && { width: '100%', padding: spacing[2] },
                    ]}
                  >
                    <View style={styles.paramBlock}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Ver histórico de ${PARAM_UI[key].label}`}
                        onPress={() => router.navigate('/(app)/history')}
                        style={styles.paramHeadRow}
                      >
                        <Text variant="body" color={colors.textSecondary} style={styles.paramName}>
                          {PARAM_UI[key].label}
                        </Text>
                        <Badge variant={badgeVariantFor(status)} size="sm">
                          {badgeLabelFor(status)}
                        </Badge>
                        <ChevronRight size={14} color={colors.textMuted} />
                      </Pressable>

                      <View style={styles.valueRow}>
                        <Text variant="display" color={colors.textPrimary} style={styles.value}>
                          {trimNum(value)}
                        </Text>
                        {PARAM_UI[key].unit ? (
                          <Text variant="caption" color={colors.textMuted} style={styles.unit}>
                            {PARAM_UI[key].unit}
                          </Text>
                        ) : null}
                      </View>

                      {/* Faixa de referência visual + feedback unificado */}
                      {hasReference ? (
                        <View style={styles.rangeWrap}>
                          <RangeBar
                            value={value}
                            min={limits!.min}
                            max={limits!.max}
                            idealMin={limits!.warningMin ?? limits!.min}
                            idealMax={limits!.warningMax ?? limits!.max}
                            labels={[trimNum(limits!.min), trimNum(limits!.max)]}
                            statusColor={statusColor}
                            accessibilityLabel={`${PARAM_UI[key].label}: ${trimNum(value)}${unitText}. Faixa esperada: ${expectedRange}${unitText}.${positionLabel}`}
                          />
                          <Text
                            variant="bodySmall"
                            color={status !== 'normal' ? statusColor : colors.textSecondary}
                            style={styles.feedback}
                          >
                            {feedback(status, side)}
                          </Text>
                        </View>
                      ) : (
                        <Text
                          variant="bodySmall"
                          color={colors.textSecondary}
                          style={styles.feedback}
                        >
                          Sem faixa de referência configurada para este parâmetro.
                        </Text>
                      )}
                    </View>

                    {/* Evolução do parâmetro (só se houver dados) */}
                    {hist.length >= 2 ? (
                      <View style={styles.historyBlock}>
                        <Text
                          variant="bodySmall"
                          color={colors.textPrimary}
                          style={styles.historyTitle}
                          numberOfLines={1}
                        >
                          Histórico do {PARAM_UI[key].label.toLowerCase()}
                        </Text>
                        <TrendChart
                          data={hist}
                          width={historyChartWidth}
                          height={viewMode === 'grid' ? 80 : 120}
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
                          <View
                            style={styles.historyInterpret}
                            accessible
                            accessibilityLabel={trendDetailLabel(trend.icon, trend.detail)}
                            accessibilityHint={trendAccessibilityHint(trend.icon)}
                          >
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
                    ) : (
                      <View style={styles.historyEmptyBlock}>
                        <Text
                          variant="caption"
                          color={colors.textMuted}
                          style={styles.historyEmptyText}
                        >
                          Histórico insuficiente para tendência
                        </Text>
                      </View>
                    )}
                  </Card>
                </View>
              );
            })}
          </View>
        )}

        {/* Contexto do teste */}
        <View style={styles.infoSection}>
          <ListCard>
            <ListCard.Header>
              <SectionHeader
                title="Informações do teste"
                variant="bodySmall"
                style={styles.infoHeader}
              />
            </ListCard.Header>
            <ListCard.Body>
              {[
                { label: 'Data', value: dateLabel },
                { label: 'Horário', value: timeLabel },
                ...(aquarium
                  ? [
                      { label: 'Aquário', value: aquarium.name },
                      {
                        label: 'Tipo',
                        value: AQUARIUM_TYPE_LABEL[aquarium.type] ?? aquarium.type,
                      },
                    ]
                  : []),
                ...(measurement.notes ? [{ label: 'Observação', value: measurement.notes }] : []),
              ].map((row, i) => (
                <InfoRow
                  key={row.label}
                  label={row.label}
                  value={row.value}
                  showDivider={i > 0}
                  multiline={row.label === 'Observação'}
                />
              ))}
            </ListCard.Body>
          </ListCard>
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

function InfoRow({
  label,
  value,
  showDivider,
  multiline,
}: {
  label: string;
  value: string;
  showDivider: boolean;
  multiline?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.infoRow,
        multiline && styles.infoRowMultiline,
        showDivider && { borderTopWidth: 1, borderTopColor: colors.border },
      ]}
    >
      <Text variant="caption" color={colors.textMuted} style={styles.infoLabel}>
        {label}
      </Text>
      <Text
        variant="bodySmall"
        color={colors.textPrimary}
        style={[styles.infoValue, multiline && styles.infoValueMultiline]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing[4],
    paddingBottom: spacing[10],
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noData: {
    textAlign: 'center',
    paddingVertical: spacing[10],
  },
  paramBlock: {
    gap: spacing[2],
  },
  measurementsWrap: {
    flexDirection: 'column',
  },
  measurementsGridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCell: {
    width: '48.5%',
  },
  paramHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paramName: {
    fontWeight: typography.weights.semibold,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing[1.5],
  },
  value: {
    fontWeight: typography.weights.bold,
    fontSize: typography.sizes['4xl'],
    lineHeight: 40,
  },
  unit: {
    fontWeight: typography.weights.medium,
  },
  rangeWrap: {
    gap: spacing[1],
  },
  feedback: {
    lineHeight: 18,
  },
  historyBlock: {
    gap: spacing[2],
    paddingVertical: spacing[2],
  },
  historyEmptyBlock: {
    paddingVertical: spacing[2],
    alignItems: 'center',
  },
  historyEmptyText: {
    textAlign: 'center',
  },
  historyTitle: {
    fontWeight: typography.weights.semibold,
  },
  historyInterpret: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1.5],
  },
  historyInterpretText: {
    flex: 1,
  },
  infoSection: {
    marginTop: spacing[5],
    gap: spacing[2],
  },
  // Compensa o marginBottom do SectionHeader dentro do padding do ListCard.Header.
  infoHeader: {
    marginBottom: -spacing[2],
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[3],
  },
  infoRowMultiline: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing[1],
  },
  infoLabel: {
    flexShrink: 1,
  },
  infoValue: {
    flexShrink: 1,
    marginLeft: spacing[4],
    textAlign: 'right',
  },
  infoValueMultiline: {
    marginLeft: 0,
    textAlign: 'left',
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
    fontWeight: typography.weights.semibold,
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
});
