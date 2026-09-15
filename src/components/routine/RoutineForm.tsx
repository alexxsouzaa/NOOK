import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Drops } from 'reicon-react-native';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { Text } from '../ui/Text';
import { EmptyState } from '../ui/EmptyState';
import { useTheme } from '../../theme/ThemeContext';
import { useSelectedAquarium } from '../../hooks/useSelectedAquarium';
import { Routine, RoutineInput, RoutineType, RoutineFrequency } from '../../types/rotina';
import {
  ROUTINE_TYPE_OPTIONS,
  ROUTINE_FREQUENCY_OPTIONS,
  ROUTINE_TYPE_GROUPS,
  frequencyLabel,
  nextExecutionDate,
  toISODate,
  formatDate,
} from '../../utils/routineMeta';

interface RoutineFormProps {
  initial?: Routine | null;
  onSubmit: (data: RoutineInput) => void;
  submitLabel: string;
  submitIcon?: React.ReactNode;
  loading?: boolean;
}

export function RoutineForm({
  initial,
  onSubmit,
  submitLabel,
  submitIcon,
  loading,
}: RoutineFormProps) {
  const { colors } = useTheme();
  const { selectedId } = useSelectedAquarium();

  const todayISO = toISODate(new Date());
  const [type, setType] = useState<RoutineType>(initial?.type ?? 'water_change');
  const [customName, setCustomName] = useState(initial?.customTypeName ?? '');
  const [frequency, setFrequency] = useState<RoutineFrequency>(initial?.frequency ?? 'weekly');
  const [frequencyDays, setFrequencyDays] = useState(
    initial?.frequencyDays != null ? String(initial.frequencyDays) : '1'
  );
  const [startDate] = useState(initial?.startDate ?? todayISO);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);

  // O aquário vem do contexto global: na edição mantém-se o vínculo original da
  // rotina; na criação usa-se o aquário atualmente ativo no Dashboard.
  const aquariumId = initial?.aquariumId ?? selectedId ?? '';

  if (!aquariumId) {
    return (
      <ScrollView contentContainerStyle={styles.emptyWrap}>
        <EmptyState
          icon={<Drops size={40} color={colors.textMuted} />}
          title="Selecione um aquário"
          message="Selecione um aquário no Dashboard para criar ou editar uma rotina."
        />
      </ScrollView>
    );
  }

  const handleSubmit = () => {
    const e: Record<string, string> = {};
    if (type === 'custom' && !customName.trim())
      e.customName = 'Informe o nome da rotina personalizada.';
    if (frequency === 'custom') {
      const n = Number(frequencyDays);
      if (!Number.isInteger(n) || n < 1)
        e.frequencyDays = 'Informe um número inteiro de dias maior ou igual a 1.';
    }
    if (Object.keys(e).length > 0) {
      setErrors(e);
      setNotice('Revise os campos destacados.');
      return;
    }
    setErrors({});
    setNotice(null);

    const days = frequency === 'custom' ? Number(frequencyDays) : undefined;
    onSubmit({
      aquariumId,
      type,
      customTypeName: type === 'custom' ? customName.trim() || undefined : undefined,
      frequency,
      frequencyDays: days,
      nextDate: nextExecutionDate(startDate, frequency, days),
      startDate,
      status: initial?.status ?? 'pendente',
    });
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={styles.formBody}
    >
      {notice ? (
        <View
          style={[styles.notice, { borderColor: colors.danger, backgroundColor: colors.dangerBg }]}
        >
          <Text variant="bodySmall" color={colors.dangerText}>
            {notice}
          </Text>
        </View>
      ) : null}

      <Select
        label="Tipo de rotina"
        value={type}
        options={ROUTINE_TYPE_OPTIONS}
        groups={ROUTINE_TYPE_GROUPS}
        onChange={(v) => setType(v as RoutineType)}
        placeholder="Selecione o tipo"
        error={errors.type}
      />

      {type === 'custom' ? (
        <>
          <Input
            label="Nome da rotina"
            value={customName}
            onChangeText={setCustomName}
            placeholder="Ex.: Limpar tronco"
          />
          {errors.customName ? (
            <Text variant="caption" color={colors.dangerText}>
              {errors.customName}
            </Text>
          ) : null}
        </>
      ) : null}

      <Select
        label="Frequência"
        value={frequency}
        options={ROUTINE_FREQUENCY_OPTIONS}
        onChange={(v) => setFrequency(v as RoutineFrequency)}
        placeholder="Selecione a frequência"
        error={errors.frequency}
      />

      {frequency === 'custom' ? (
        <>
          <View style={styles.freqRow}>
            <View style={{ flex: 1 }}>
              <Input
                label="Repetir a cada"
                value={frequencyDays}
                onChangeText={setFrequencyDays}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.daysBox}>
              <Text variant="body" color={colors.textSecondary}>
                dias
              </Text>
            </View>
          </View>
          {errors.frequencyDays ? (
            <Text variant="caption" color={colors.dangerText}>
              {errors.frequencyDays}
            </Text>
          ) : null}
        </>
      ) : null}

      <View
        style={[
          styles.nextBox,
          { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
        ]}
      >
        <View style={styles.nextTop}>
          <Text variant="bodySmall" color={colors.textSecondary}>
            Próxima execução
          </Text>
          <View
            style={[
              styles.freqBadge,
              { backgroundColor: colors.primary, borderColor: colors.primary },
            ]}
          >
            <Text variant="caption" style={styles.freqBadgeText} color={colors.onPrimary}>
              {frequencyLabel(
                frequency,
                frequency === 'custom' ? Number(frequencyDays) : undefined
              )}
            </Text>
          </View>
        </View>
        <Text variant="h4" color={colors.textPrimary} style={styles.nextDate}>
          {formatDate(
            nextExecutionDate(
              startDate,
              frequency,
              frequency === 'custom' ? Number(frequencyDays) : undefined
            )
          )}
        </Text>
        <Text variant="caption" color={colors.textFaint}>
          Data inicial: {formatDate(startDate)}
        </Text>
      </View>

      <Button
        title={submitLabel}
        onPress={handleSubmit}
        loading={loading}
        variant="primary"
        size="lg"
        icon={submitIcon}
        style={{ marginTop: 8 }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    flexGrow: 1,
    padding: 16,
    gap: 12,
  },
  formBody: {
    padding: 16,
    paddingBottom: 28,
  },
  freqRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  daysBox: {
    paddingBottom: 14,
  },
  nextBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 4,
    marginTop: 12,
  },
  nextTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  nextDate: {
    marginTop: 2,
  },
  freqBadge: {
    borderRadius: 9999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  freqBadgeText: {
    fontWeight: '600',
  },
  notice: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginTop: 12,
  },
});
