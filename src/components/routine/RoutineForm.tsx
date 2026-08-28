import React, { useState } from 'react';
import { View, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Drops } from 'reicon-react-native';
import { Input } from '../ui/Input';
import { Select, SelectOption } from '../ui/Select';
import { Button } from '../ui/Button';
import { Text } from '../ui/Text';
import { EmptyState } from '../ui/EmptyState';
import { useTheme } from '../../theme/ThemeContext';
import { useAquariums } from '../../hooks/useAquariums';
import { Routine, RoutineInput, RoutineType, RoutineFrequency } from '../../types/rotina';
import {
  ROUTINE_TYPE_OPTIONS,
  ROUTINE_FREQUENCY_OPTIONS,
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
  const { data: aquariums, isLoading } = useAquariums();

  const todayISO = toISODate(new Date());
  const [aquariumId, setAquariumId] = useState(initial?.aquariumId ?? '');
  const [type, setType] = useState<RoutineType>(initial?.type ?? 'water_change');
  const [customName, setCustomName] = useState(initial?.customTypeName ?? '');
  const [frequency, setFrequency] = useState<RoutineFrequency>(initial?.frequency ?? 'weekly');
  const [frequencyDays, setFrequencyDays] = useState(
    initial?.frequencyDays != null ? String(initial.frequencyDays) : '1'
  );
  const [startDate] = useState(initial?.startDate ?? todayISO);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (aquariums && aquariums.length === 0) {
    return (
      <ScrollView contentContainerStyle={styles.emptyWrap}>
        <EmptyState
          icon={<Drops size={40} color={colors.textMuted} />}
          title="Nenhum aquário cadastrado"
          message="Cadastre um aquário para começar a criar rotinas de manutenção."
        />
        <Button
          title="Criar aquário"
          onPress={() => router.push('/criar-aquario')}
          variant="primary"
          size="lg"
          style={{ width: '100%' }}
        />
      </ScrollView>
    );
  }

  const aquariumOptions: SelectOption[] = (aquariums ?? []).map((a) => ({
    label: a.name,
    value: a.id,
  }));

  const handleSubmit = () => {
    const e: Record<string, string> = {};
    if (!aquariumId) e.aquarium = 'Selecione o aquário.';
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
      contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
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
        label="Aquário"
        value={aquariumId}
        options={aquariumOptions}
        onChange={setAquariumId}
        placeholder="Selecione o aquário"
        error={errors.aquarium}
      />

      <Select
        label="Tipo de rotina"
        value={type}
        options={ROUTINE_TYPE_OPTIONS}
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
        <Text variant="bodySmall" color={colors.textSecondary}>
          Próxima execução
        </Text>
        <Text variant="h4" color={colors.textPrimary}>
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
    gap: 2,
    marginTop: 12,
  },
  notice: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginTop: 12,
  },
});
