import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { Text } from '~/components/ui/Text';
import { Button } from '~/components/ui/Button';
import { TextArea } from '~/components/ui/TextArea';
import { Alert } from '~/components/ui/Alert';
import { TopBar } from '~/components/ui/TopBar';
import { useTheme } from '~/theme/ThemeContext';
import { radius } from '~/theme';
import { useAquarium } from '~/hooks/useAquariums';
import { useCreateMaintenance } from '~/hooks/useMaintenance';
import { useTopBarScroll } from '~/hooks/useTopBarScroll';
import { maintenanceSchema, MAINTENANCE_TYPES } from '~/schemas/maintenanceSchema';
import { Maintenance } from '~/types/maintenance';
import { CheckCircle, Setting2 } from 'reicon-react-native';

function maskDate(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function parseDateBR(v: string): Date | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v.trim());
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return Number.isNaN(d.getTime()) ? null : d;
}

export default function NewMaintenanceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { data: aquarium } = useAquarium(id!);
  const createMaintenance = useCreateMaintenance();
  const { scrolled, onScroll } = useTopBarScroll();

  const [title, setTitle] = useState('');
  const [type, setType] = useState<Maintenance['type']>('water_change');
  const [description, setDescription] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSave = async () => {
    const payload: Record<string, unknown> = {
      aquariumId: id!,
      title: title.trim(),
      type,
    };
    if (description.trim()) payload.description = description.trim();
    const parsedDate = parseDateBR(scheduledDate);
    if (parsedDate) payload.scheduledAt = parsedDate;
    if (scheduledDate.trim() && !parsedDate) {
      setFormError('Data inválida. Use o formato dd/mm/aaaa.');
      return;
    }

    const result = maintenanceSchema.safeParse(payload);
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? 'Dados inválidos. Revise os campos.');
      return;
    }

    try {
      await createMaintenance.mutateAsync(result.data);
      router.back();
    } catch {
      setFormError('Não foi possível salvar a manutenção. Tente novamente.');
    }
  };

  return (
    <Screen safeArea={false} padding={false}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TopBar
          title="Nova manutenção"
          scrolled={scrolled}
          onBack={() => router.navigate(`/(app)/aquarium/${id}`)}
        />

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={32}
          onScroll={onScroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.contextCard, { backgroundColor: colors.surface }]}>
            <Text variant="h4" color={colors.textPrimary}>
              {aquarium?.name || 'Aquário'}
            </Text>
            <Text variant="caption" color={colors.textMuted}>
              Registre uma manutenção para este aquário.
            </Text>
          </View>

          <Text variant="bodySmall" color={colors.textMuted} style={styles.label}>
            Tipo de manutenção
          </Text>
          <View style={styles.typeGrid}>
            {MAINTENANCE_TYPES.map(([key, label]) => {
              const active = key === type;
              return (
                <TouchableOpacity
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={label}
                  accessibilityState={{ selected: active }}
                  onPress={() => setType(key)}
                  style={[
                    styles.typeChip,
                    {
                      backgroundColor: active ? colors.primarySubtle : colors.surfaceSecondary,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Setting2 size={14} color={active ? colors.primary : colors.textMuted} />
                  <Text
                    variant="caption"
                    color={active ? colors.primary : colors.textSecondary}
                    style={{ fontWeight: active ? '600' : '400' }}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.field}>
            <Text variant="bodySmall" color={colors.textMuted} style={styles.label}>
              Título *
            </Text>
            <TextInput
              style={[styles.input, { color: colors.textPrimary, borderColor: colors.border }]}
              value={title}
              onChangeText={(v) => {
                setTitle(v);
                setFormError(null);
              }}
              placeholder="Ex: Troca de água semanal"
              placeholderTextColor={colors.textFaint}
              maxLength={80}
            />
          </View>

          <View style={styles.field}>
            <TextArea
              label="Descrição (opcional)"
              value={description}
              onChangeText={(v) => {
                setDescription(v);
                setFormError(null);
              }}
              placeholder="Detalhes sobre a manutenção..."
              maxLength={500}
            />
          </View>

          <View style={styles.field}>
            <Text variant="bodySmall" color={colors.textMuted} style={styles.label}>
              Data agendada (opcional)
            </Text>
            <TextInput
              style={[styles.input, { color: colors.textPrimary, borderColor: colors.border }]}
              value={scheduledDate}
              onChangeText={(v) => {
                setScheduledDate(maskDate(v));
                setFormError(null);
              }}
              placeholder="dd/mm/aaaa"
              placeholderTextColor={colors.textFaint}
              keyboardType="number-pad"
              maxLength={10}
            />
          </View>

          {formError ? (
            <Alert
              variant="danger"
              title="Não foi possível salvar"
              message={formError}
              style={{ marginTop: 4 }}
            />
          ) : null}

          <View style={{ height: 8 }} />
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: colors.borderSubtle }]}>
          <Button
            title="Salvar manutenção"
            onPress={handleSave}
            loading={createMaintenance.isPending}
            disabled={!title.trim()}
            variant="primary"
            size="lg"
            icon={<CheckCircle size={18} color={colors.onPrimary} />}
            style={{ width: '100%' }}
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 28,
  },
  contextCard: {
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  label: {
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  field: {
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.field,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  footer: {
    padding: 16,
    paddingBottom: 24,
    borderTopWidth: 1,
  },
});
