import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Drops } from 'reicon-react-native';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Text } from '../ui/Text';
import { EmptyState } from '../ui/EmptyState';
import { useTheme } from '../../theme/ThemeContext';
import { useSelectedAquarium } from '../../hooks/useSelectedAquarium';
import { Routine, RoutineInput, RoutineType, RoutineFrequency } from '../../types/rotina';
import {
  ROUTINE_GROUPED_OPTIONS,
  ROUTINE_FREQUENCY_OPTIONS,
  CATEGORY_LABELS,
  CATEGORY_ICONS,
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

      <View style={styles.groupLabel}>
        <Text variant="bodySmall" color={colors.textSecondary}>
          Tipo de rotina
        </Text>
      </View>
      {ROUTINE_GROUPED_OPTIONS.map((group) => {
        const CatIcon = CATEGORY_ICONS[group.category];
        return (
          <View key={group.category} style={styles.typeGroup}>
            <View style={styles.typeGroupHeader}>
              <CatIcon size={14} color={colors.textMuted} />
              <Text variant="caption" color={colors.textMuted}>
                {CATEGORY_LABELS[group.category]}
              </Text>
            </View>
            <View style={styles.typeChips}>
              {group.options.map((o) => {
                const active = type === o.value;
                return (
                  <TouchableOpacity
                    key={o.value}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    onPress={() => setType(o.value as RoutineType)}
                    style={[
                      styles.typeChip,
                      {
                        backgroundColor: active ? colors.primary : colors.surfaceSecondary,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      variant="caption"
                      style={{ color: active ? '#FFFFFF' : colors.textPrimary }}
                    >
                      {o.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );
      })}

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

      <View style={styles.groupLabel}>
        <Text variant="bodySmall" color={colors.textSecondary}>
          Frequência
        </Text>
      </View>
      <View style={styles.typeChips}>
        {ROUTINE_FREQUENCY_OPTIONS.map((o) => {
          const active = frequency === o.value;
          return (
            <TouchableOpacity
              key={o.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              onPress={() => setFrequency(o.value as RoutineFrequency)}
              style={[
                styles.typeChip,
                {
                  backgroundColor: active ? colors.primary : colors.surfaceSecondary,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text variant="caption" style={{ color: active ? '#FFFFFF' : colors.textPrimary }}>
                {o.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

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
            <Text variant="caption" style={styles.freqBadgeText}>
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
    color: '#FFFFFF',
    fontWeight: '600',
  },
  notice: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginTop: 12,
  },
  groupLabel: {
    marginTop: 8,
  },
  typeGroup: {
    gap: 6,
    marginBottom: 6,
  },
  typeGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  typeChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeChip: {
    borderRadius: 9999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
});
