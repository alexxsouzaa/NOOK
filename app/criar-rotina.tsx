import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { TopBar } from '~/components/ui/TopBar';
import { Text } from '~/components/ui/Text';
import { Input } from '~/components/ui/Input';
import { Button } from '~/components/ui/Button';
import { Alert } from '~/components/ui/Alert';
import { useTheme } from '~/theme/ThemeContext';
import { useAquariums } from '~/hooks/useAquariums';
import { useCreateRotina } from '~/hooks/useRotinas';
import { RoutineType } from '~/types/rotina';
import { Plus } from 'lucide-react-native';

const TYPE_OPTIONS: { label: string; value: RoutineType }[] = [
  { label: 'Troca de água', value: 'water' },
  { label: 'Teste', value: 'test' },
  { label: 'Limpeza', value: 'clean' },
  { label: 'Alimentação', value: 'feed' },
  { label: 'Fertilização', value: 'fert' },
];

export default function CriarRotinaScreen() {
  const { colors } = useTheme();
  const { data: aquariums } = useAquariums();
  const createRotina = useCreateRotina();

  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState('');
  const [aquariumId, setAquariumId] = useState<string | null>(null);
  const [type, setType] = useState<RoutineType>('water');
  const [error, setError] = useState<string | null>(null);

  const selectedAqId = aquariumId ?? aquariums?.[0]?.id ?? '';
  const selectedAquarium = aquariums?.find((a) => a.id === selectedAqId);

  const handleSave = async () => {
    if (!name.trim()) {
      setError('Informe o nome da rotina.');
      return;
    }
    if (!frequency.trim()) {
      setError('Informe a frequência (ex.: "7 dias", "diário").');
      return;
    }
    if (!selectedAquarium) {
      setError('Cadastre um aquário antes de criar a rotina.');
      return;
    }
    setError(null);
    try {
      await createRotina.mutateAsync({
        name: name.trim(),
        aquarium: selectedAquarium.name,
        frequency: frequency.trim(),
        nextDate: new Date().toISOString().slice(0, 10),
        status: 'pendente',
        type,
      });
      router.back();
    } catch {
      setError('Não foi possível criar a rotina. Tente novamente.');
    }
  };

  const renderChip = (label: string, active: boolean, onPress: () => void) => (
    <TouchableOpacity
      key={label}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[
        styles.chip,
        { borderColor: colors.border, backgroundColor: colors.surface },
        active && { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
      ]}
    >
      <Text variant="caption" color={active ? '#FFFFFF' : colors.textSecondary}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar title="Nova rotina" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {error ? (
            <Alert
              variant="danger"
              title="Revise o formulário"
              message={error}
              style={{ marginBottom: 12 }}
            />
          ) : null}

          <Input
            label="Nome da rotina"
            placeholder="Ex: Troca de água"
            value={name}
            onChangeText={(v) => {
              setName(v);
              setError(null);
            }}
          />

          <Text variant="bodySmall" color={colors.textSecondary} style={styles.fieldLabel}>
            Tipo
          </Text>
          <View style={styles.wrap}>
            {TYPE_OPTIONS.map((o) => renderChip(o.label, o.value === type, () => setType(o.value)))}
          </View>

          <Text variant="bodySmall" color={colors.textSecondary} style={styles.fieldLabel}>
            Aquário
          </Text>
          {aquariums && aquariums.length > 0 ? (
            <View style={styles.wrap}>
              {aquariums.map((aq) =>
                renderChip(aq.name, aq.id === selectedAqId, () => setAquariumId(aq.id))
              )}
            </View>
          ) : (
            <Text variant="caption" color={colors.textMuted}>
              Nenhum aquário cadastrado. Cadastre um aquário antes de criar a rotina.
            </Text>
          )}

          <View style={{ marginTop: 8 }}>
            <Input
              label="Frequência"
              placeholder='Ex: "diário" ou "7 dias"'
              value={frequency}
              onChangeText={(v) => {
                setFrequency(v);
                setError(null);
              }}
            />
          </View>

          <Button
            title="Criar rotina"
            onPress={handleSave}
            loading={createRotina.isPending}
            variant="primary"
            size="lg"
            icon={<Plus size={18} color="#FFFFFF" />}
            style={{ width: '100%', marginTop: 8 }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  fieldLabel: {
    fontWeight: '500',
    marginBottom: 6,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 9999,
    borderWidth: 1,
    minHeight: 48,
    justifyContent: 'center',
  },
});
