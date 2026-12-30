import React, { useMemo, useState } from 'react';
import {
  View,
  ScrollView,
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

import { Skeleton } from '~/components/ui/Skeleton';
import { EmptyState } from '~/components/ui/EmptyState';
import { useTheme } from '~/theme/ThemeContext';
import { radius, spacing, typography } from '~/theme';
import { useMeasurements } from '~/hooks/useMeasurements';
import { useAquariums } from '~/hooks/useAquariums';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { evaluateAllParameters } from '~/utils/parameterRules';
import type { Measurement, ParameterStatus } from '~/types/measurement';
import type { AquariumType } from '~/types/aquarium';
import { Flask, Thermometer, Droplet, TestTube } from 'reicon-react-native';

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

const PARAM_UI: Record<
  ParamKey,
  { label: string; unit: string; icon: React.ComponentType<{ size?: number; color?: string }> }
> = {
  temperature: { label: 'Temperatura', unit: '°C', icon: Thermometer },
  ph: { label: 'pH', unit: '', icon: Flask },
  ammonia: { label: 'Amônia', unit: 'ppm', icon: Droplet },
  nitrite: { label: 'Nitrito', unit: 'ppm', icon: Droplet },
  nitrate: { label: 'Nitrato', unit: 'ppm', icon: Droplet },
  kh: { label: 'KH', unit: 'dKH', icon: TestTube },
  gh: { label: 'GH', unit: 'dGH', icon: TestTube },
  tds: { label: 'TDS', unit: 'ppm', icon: Droplet },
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

const BADGE_LABEL: Record<ParameterStatus, string> = {
  normal: 'Normal',
  warning: 'Atenção',
  critical: 'Crítico',
  no_data: 'Sem referência',
};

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

  // Largura de cada célula no modo grid: 2 colunas com gutter de spacing[3] entre elas
  // e padding de spacing[4] nas laterais do container (16px cada lado).
  const gridCellWidth = useMemo(
    () => (windowWidth - spacing[4] * 2 - spacing[3]) / 2,
    [windowWidth]
  );

  const aquarium = aquariums?.find((a) => a.id === id);
  const measurement = useMemo<Measurement | undefined>(
    () => measurements?.find((m) => m.id === measurementId),
    [measurements, measurementId]
  );
  const statuses = useMemo(
    () => (measurement ? evaluateAllParameters(measurement, effectiveLimits) : {}),
    [measurement, effectiveLimits]
  );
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

  const outOfRangeCount = useMemo(
    () =>
      measuredKeys.filter(
        (k) => statuses[k] === 'warning' || statuses[k] === 'critical'
      ).length,
    [measuredKeys, statuses]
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

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar
        title="Detalhes do Teste"
        titleSize="lg"
        subtitle={aquarium ? aquarium.name : undefined}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {measuredKeys.length === 0 ? (
          <Text variant="bodySmall" color={colors.textSecondary} style={styles.noData}>
            Este teste não registrou parâmetros.
          </Text>
        ) : (
          <View>
            <View style={styles.summaryWrap}>
              <View style={styles.summaryItem}>
                <Text variant="caption" color={colors.textMuted} style={styles.summaryLabel}>
                  Parâmetros fora da faixa
                </Text>
                <Text variant="bodySmall" color={colors.danger} style={styles.summaryValue}>
                  {outOfRangeCount}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text variant="caption" color={colors.textMuted} style={styles.summaryLabel}>
                  Total de parâmetros
                </Text>
                <Text variant="bodySmall" color={colors.textPrimary} style={styles.summaryValue}>
                  {measuredKeys.length}
                </Text>
              </View>
            </View>
            <View style={styles.measurementsGridWrap}>
            {measuredKeys.map((key) => {
              const value = measurement[key] as number;
              const status = statuses[key] ?? 'no_data';
              const limits = effectiveLimits[key];
              const hasReference = Boolean(limits);
              const side =
                value !== undefined && limits
                  ? value > (limits.warningMax ?? limits.max)
                    ? 'high'
                    : value < (limits.warningMin ?? limits.min)
                      ? 'low'
                      : undefined
                  : undefined;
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
              const Icon = PARAM_UI[key].icon;

              return (
                <View
                  key={key}
                  testID={`param-${key}`}
                  style={[
                    styles.gridCell,
                    { width: gridCellWidth },
                  ]}
                >
                  <Card
                    gap={spacing[1]}
                    accessibilityLabel={`${PARAM_UI[key].label}: ${trimNum(value)}${unitText}. ${badgeLabelFor(status)}.${
                      hasReference
                        ? ` Faixa esperada: ${expectedRange}${unitText}.${positionLabel} ${feedback(status, side)}`
                        : ' Sem faixa de referência configurada para este parâmetro.'
                    }`}
                    // Apenas animação de pressão; toque não navega.
                    onPress={() => {}}
                    style={[
                      { borderColor: colors.border, marginBottom: 0 },
                      { width: '100%' },
                    ]}
                  >
                    <View style={styles.paramBlock}>
                      <View style={styles.paramHeadRow}>
                        <Icon size={14} color={colors.textSecondary} />
                          <Text variant="body" color={colors.textPrimary} style={styles.paramName}>
                          {PARAM_UI[key].label}
                        </Text>
                        <Badge variant="subtle" size="sm">
                          {badgeLabelFor(status)}
                        </Badge>
                      </View>

                      <View style={styles.valueRow}>
                        <Text
                          variant="display"
                          color={colors.textPrimary}
                          style={styles.value}
                        >
                          {trimNum(value)}
                        </Text>
                        {PARAM_UI[key].unit ? (
                          <Text variant="bodySmall" color={colors.textSecondary} style={styles.unit}>
                            {PARAM_UI[key].unit}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  </Card>
                </View>
              );
            })}
          </View>
          </View>
        )}

        {/* Contexto do teste */}
        <View style={styles.infoSection}>
          <ListCard>
            <ListCard.Header>
              <SectionHeader
                title="Informações do teste"
                variant="body"
              />
            </ListCard.Header>
            <ListCard.Body>
              {(() => {
                const rows = [
                  { label: 'Data e horário', value: `${dateLabel} · ${timeLabel}`, group: 'required' },
                  ...(aquarium
                    ? [
                        { label: 'Aquário', value: aquarium.name, group: 'optional' },
                        {
                          label: 'Tipo',
                          value: AQUARIUM_TYPE_LABEL[aquarium.type] ?? aquarium.type,
                          group: 'optional',
                        },
                      ]
                    : []),
                  ...(measurement.notes
                    ? [{ label: 'Observação', value: measurement.notes, group: 'optional', multiline: true }]
                    : []),
                ];
                return rows.map((row, i) => {
                  const prev = rows[i - 1];
                  const showGroupDivider = prev && row.group !== prev.group;
                  return (
                    <InfoRow
                      key={row.label}
                      label={row.label}
                      value={row.value}
                      showDivider={i > 0}
                      showGroupDivider={showGroupDivider}
                      multiline={row.multiline}
                    />
                  );
                });
              })()}
            </ListCard.Body>
          </ListCard>
        </View>
      </ScrollView>
    </Screen>
  );
}

function InfoRow({
  label,
  value,
  showDivider,
  showGroupDivider,
  multiline,
}: {
  label: string;
  value: string;
  showDivider: boolean;
  showGroupDivider?: boolean;
  multiline?: boolean;
}) {
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const isTruncated = multiline && value.length > 120;
  const displayValue = expanded || !isTruncated ? value : `${value.slice(0, 120)}...`;

  return (
    <View
      style={[
        styles.infoRow,
        multiline && styles.infoRowMultiline,
        showGroupDivider && {
          ...styles.infoRowGroupDivider,
          borderTopColor: colors.borderSubtle,
        },
        showDivider && { borderTopWidth: 1, borderTopColor: colors.border },
      ]}
    >
      <Text variant="caption" color={colors.textSecondary} style={styles.infoLabel}>
        {label}
      </Text>
      <View style={styles.infoValueWrap}>
        <Text
          variant="bodySmall"
          color={colors.textPrimary}
          style={[styles.infoValue, multiline && styles.infoValueMultiline]}
          numberOfLines={expanded || !isTruncated ? undefined : 3}
        >
          {displayValue}
        </Text>
        {isTruncated && (
          <Text
            variant="caption"
            color={colors.primary}
            style={styles.infoToggle}
            onPress={() => setExpanded(!expanded)}
          >
            {expanded ? ' ler menos' : ' ler mais'}
          </Text>
        )}
      </View>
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
    gap: spacing[3],
  },
  measurementsGridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  },
  summaryWrap: {
    flexDirection: 'row',
    gap: spacing[4],
    marginBottom: spacing[4],
  },
  summaryItem: {
    flex: 1,
    alignItems: 'flex-start',
    gap: spacing[0.5],
  },
  summaryLabel: {
    fontSize: typography.sizes.xs,
    lineHeight: typography.lineHeights.tight,
  },
  summaryValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  gridCell: {
    minHeight: spacing[16],
  },
  paramHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[1],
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
    fontSize: typography.sizes.md,
  },

  infoSection: {
    marginTop: spacing[5],
    gap: spacing[2],
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[3],
  },
  infoRowGroupDivider: {
    paddingTop: spacing[5],
    borderTopWidth: 1,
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
  infoValueWrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[1],
    flexWrap: 'wrap',
  },
  infoToggle: {
    fontWeight: typography.weights.semibold,
    marginTop: spacing[0.5],
  },
});
