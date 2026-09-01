import React, { useMemo } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { TopBar } from '~/components/ui/TopBar';
import { Text } from '~/components/ui/Text';
import { Badge } from '~/components/ui/Badge';
import { Skeleton } from '~/components/ui/Skeleton';
import { EmptyState } from '~/components/ui/EmptyState';
import { List, ListRow } from '~/components/ui/List';
import { SectionHeader } from '~/components/ui/SectionHeader';
import { RangeBar } from '~/components/ui/RangeBar';
import { TrendChart } from '~/components/ui/TrendChart';
import { useTheme } from '~/theme/ThemeContext';
import { useRotina } from '~/hooks/useRotinas';
import { useRoutineExecutions } from '~/hooks/useRoutineExecutions';
import { useAquariums } from '~/hooks/useAquariums';
import { useMeasurements } from '~/hooks/useMeasurements';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { evaluateParameter, getStatusColor } from '~/utils/parameterRules';
import {
  routineLabel,
  frequencyLabel,
  formatDate,
  isNumericTest,
  testParamKey,
  routineValueUnit,
} from '~/utils/routineMeta';
import { Flask } from 'reicon-react-native';

export default function RotinaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const validId = id || '';
  const { colors, isDark } = useTheme();
  const { data: routine, isLoading: loadingRoutine } = useRotina(validId);
  const { data: executions = [] } = useRoutineExecutions();
  const { data: aquariums = [] } = useAquariums();
  const aquarium = aquariums.find((a) => a.id === routine?.aquariumId);

  const myExecutions = useMemo(
    () =>
      executions
        .filter((e) => e.routineId === validId)
        .sort((a, b) => (a.executedAt > b.executedAt ? -1 : 1)),
    [executions, validId]
  );

  const effectiveLimits = useEffectiveLimits(routine?.aquariumId ?? '');

  const paramKey = routine ? testParamKey(routine.type) : undefined;
  const { data: measurements = [] } = useMeasurements(routine?.aquariumId || '');

  if (loadingRoutine) {
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar title="Detalhes da rotina" />
        <View style={{ padding: 16, gap: 12 }}>
          <Skeleton width="100%" height={80} borderRadius={16} />
          <Skeleton width="100%" height={160} borderRadius={16} />
        </View>
      </Screen>
    );
  }

  if (!routine) {
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar title="Detalhes da rotina" />
        <View style={styles.centered}>
          <Text variant="body" color={colors.textSecondary}>
            Rotina não encontrada.
          </Text>
        </View>
      </Screen>
    );
  }

  // Série numérica da rotina (valores registrados nas execuções).
  const trendData = (isNumericTest(routine.type) ? myExecutions : [])
    .filter((e) => e.value !== undefined)
    .map((e) => ({
      value: e.value as number,
      label: new Date(e.executedAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
      }),
    }))
    .reverse()
    .slice(0, 40);

  // Último valor + status (feedback de faixa) para testes numéricos.
  const lastValueExec = paramKey ? myExecutions.find((e) => e.value !== undefined) : undefined;
  const paramLimits = paramKey ? effectiveLimits[paramKey] : undefined;
  const lastValue = lastValueExec?.value;
  const lastStatus =
    paramKey && paramLimits && lastValue !== undefined
      ? evaluateParameter(lastValue, paramLimits)
      : undefined;
  const lastStatusColor = lastStatus
    ? getStatusColor(lastStatus, isDark ? 'dark' : 'light')
    : colors.textMuted;

  // Cross-reference: medições reais do aquário para o mesmo parâmetro (se teste).
  const paramMeasurements = paramKey
    ? measurements
        .filter((m) => m[paramKey] !== undefined && m[paramKey] !== null)
        .map((m) => ({
          measuredAt: m.measuredAt,
          value: m[paramKey] as number,
        }))
        .sort((a, b) => (a.measuredAt > b.measuredAt ? -1 : 1))
    : [];

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar title={routineLabel(routine)} />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Estado / resumo da rotina */}
        <View style={[styles.summary, { borderColor: colors.border }]}>
          <View style={styles.summaryRow}>
            <Text variant="body" color={colors.textPrimary} style={styles.summaryTitle}>
              {routineLabel(routine)}
            </Text>
            <Badge variant={routine.status === 'concluida' ? 'success' : 'warning'}>
              {routine.status === 'concluida' ? 'Concluída' : 'Pendente'}
            </Badge>
          </View>
          <Text variant="caption" color={colors.textSecondary}>
            {frequencyLabel(routine.frequency, routine.frequencyDays)} · próxima em{' '}
            {formatDate(routine.nextDate)}
          </Text>
          {aquarium ? (
            <Text variant="caption" color={colors.textMuted}>
              Aquário: {aquarium.name}
            </Text>
          ) : null}
        </View>

        {/* Último resultado do teste (com faixa) */}
        {paramKey && lastValue !== undefined && paramLimits ? (
          <View style={styles.valueBlock}>
            <SectionHeader title="Último resultado" variant="bodySmall" />
            <View style={[styles.valueCard, { borderColor: colors.border }]}>
              <View style={styles.valueMainRow}>
                <Text variant="display" color={colors.textPrimary} style={styles.valueNum}>
                  {lastValue}
                </Text>
                {routineValueUnit(routine.type) ? (
                  <Text variant="body" color={colors.textMuted}>
                    {routineValueUnit(routine.type)}
                  </Text>
                ) : null}
              </View>
              {lastStatus ? (
                <Badge variant={statusBadgeVariant(lastStatus)}>{statusLabel(lastStatus)}</Badge>
              ) : null}
              <RangeBar
                value={lastValue}
                min={paramLimits.min}
                max={paramLimits.max}
                idealMin={paramLimits.warningMin ?? paramLimits.min}
                idealMax={paramLimits.warningMax ?? paramLimits.max}
                statusColor={lastStatusColor}
                accessibilityLabel={`Último valor ${lastValue} em relação à faixa.`}
              />
              <Text variant="caption" color={colors.textMuted}>
                Faixa esperada: {paramLimits.warningMin ?? paramLimits.min} –{' '}
                {paramLimits.warningMax ?? paramLimits.max}
                {routineValueUnit(routine.type) ? ` ${routineValueUnit(routine.type)}` : ''}
              </Text>
            </View>
          </View>
        ) : null}

        {/* Evolução (tendência) */}
        {trendData.length >= 2 ? (
          <View style={styles.trendBlock}>
            <SectionHeader title="Evolução" variant="bodySmall" />
            <View style={[styles.trendCard, { borderColor: colors.border }]}>
              <TrendChart
                data={trendData}
                width={300}
                height={80}
                color={colors.primary}
                accessibilityLabel={`Evolução de ${routineLabel(routine)}`}
              />
            </View>
          </View>
        ) : null}

        {/* Cross-reference: medições reais do mesmo parâmetro (testes no aquário) */}
        {paramKey && paramMeasurements.length > 0 ? (
          <View style={styles.refBlock}>
            <SectionHeader title="Medições do aquário" variant="bodySmall" />
            <List>
              {paramMeasurements.slice(0, 5).map((m) => (
                <ListRow
                  key={String(m.measuredAt)}
                  title={`${m.value}${routineValueUnit(routine.type) || ''}`}
                  subtitle={new Date(m.measuredAt).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'short',
                  })}
                  icon={<Flask size={18} color={colors.textMuted} />}
                />
              ))}
            </List>
          </View>
        ) : null}

        {/* Histórico de execuções */}
        <View style={styles.historyBlock}>
          <SectionHeader
            title="Histórico de execuções"
            variant="bodySmall"
            trailing={<Badge variant="neutral">{myExecutions.length}</Badge>}
          />
          {myExecutions.length === 0 ? (
            <EmptyState
              icon={<Flask size={40} color={colors.textMuted} />}
              title="Nenhuma execução registrada"
              message="Quando esta rotina for concluída, o registro aparecerá aqui."
            />
          ) : (
            <List>
              {myExecutions.map((e) => (
                <ListRow
                  key={e.id}
                  title={
                    e.value !== undefined ? `${e.value}${e.unit || ''}` : routineLabel(routine)
                  }
                  subtitle={new Date(e.executedAt).toLocaleString('pt-BR', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                  icon={<Flask size={18} color={colors.textMuted} />}
                />
              ))}
            </List>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

function statusBadgeVariant(status: 'normal' | 'warning' | 'critical' | 'no_data') {
  switch (status) {
    case 'normal':
      return 'success';
    case 'warning':
      return 'warning';
    case 'critical':
      return 'danger';
    default:
      return 'neutral';
  }
}

function statusLabel(status: 'normal' | 'warning' | 'critical' | 'no_data') {
  switch (status) {
    case 'normal':
      return 'Dentro do esperado';
    case 'warning':
      return 'Atenção';
    case 'critical':
      return 'Fora do esperado';
    default:
      return 'Sem referência';
  }
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 20,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summary: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  summaryTitle: {
    fontWeight: '600',
    flexShrink: 1,
  },
  valueBlock: {
    gap: 8,
  },
  valueCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  valueMainRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  valueNum: {
    fontSize: 34,
    fontWeight: '700',
    lineHeight: 40,
  },
  trendBlock: {
    gap: 8,
  },
  trendCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
  },
  refBlock: {
    gap: 8,
  },
  historyBlock: {
    gap: 8,
  },
});
