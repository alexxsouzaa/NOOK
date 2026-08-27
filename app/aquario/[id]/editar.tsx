import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../../src/components/ui/Screen';
import { TopBar } from '../../../src/components/ui/TopBar';
import { Text } from '../../../src/components/ui/Text';
import { Input } from '../../../src/components/ui/Input';
import { Button } from '../../../src/components/ui/Button';
import { Toggle } from '../../../src/components/ui/Toggle';
import { Loading } from '../../../src/components/ui/Loading';
import { ErrorState } from '../../../src/components/ui/ErrorState';
import { useTheme } from '../../../src/theme/ThemeContext';
import { useAquarium, useUpdateAquarium, useDeleteAquarium } from '../../../src/hooks/useAquariums';
import { Aquarium, AquariumType } from '../../../src/types/aquarium';
import { Save, Trash2 } from 'lucide-react-native';

const typeOptions: { label: string; value: AquariumType }[] = [
  { label: 'Água doce', value: 'freshwater' },
  { label: 'Marinho', value: 'saltwater' },
  { label: 'Salobra', value: 'brackish' },
];

export default function EditarAquarioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: aquarium, isLoading, error, refetch } = useAquarium(id || '');

  if (isLoading) return <Loading message="Carregando..." />;
  if (!aquarium || error)
    return <ErrorState message="Erro ao carregar aquário." onRetry={refetch} />;

  return <AquarioForm aquarium={aquarium} aquariumId={id!} />;
}

function AquarioForm({ aquarium, aquariumId }: { aquarium: Aquarium; aquariumId: string }) {
  const { colors } = useTheme();
  const updateAquarium = useUpdateAquarium();
  const deleteAquarium = useDeleteAquarium();

  const [name, setName] = useState(aquarium.name);
  const [volume, setVolume] = useState(String(aquarium.volume));
  const [type, setType] = useState<AquariumType>(aquarium.type);
  const [hasHeater, setHasHeater] = useState(Boolean(aquarium.heater));
  const [hasCo2, setHasCo2] = useState(Boolean(aquarium.co2));

  const handleSave = async () => {
    await updateAquarium.mutateAsync({
      aquariumId,
      data: {
        name,
        volume: Number(volume),
        type,
        heater: hasHeater,
        co2: hasCo2,
      },
    });
    router.back();
  };

  const confirmDelete = () => {
    Alert.alert('Excluir aquário?', 'Esta ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await deleteAquarium.mutateAsync(aquariumId);
          router.replace('/aquariums');
        },
      },
    ]);
  };

  const toggleRow = (
    key: string,
    label: string,
    desc: string,
    value: boolean,
    setter: (v: boolean) => void
  ) => (
    <View key={key} style={[styles.toggleRow, { borderBottomColor: colors.borderSubtle }]}>
      <View style={{ flex: 1 }}>
        <Text variant="body" color={colors.textPrimary} style={{ fontWeight: '500' }}>
          {label}
        </Text>
        <Text variant="caption" color={colors.textMuted}>
          {desc}
        </Text>
      </View>
      <Toggle value={value} onValueChange={setter} accessibilityLabel={label} />
    </View>
  );

  return (
    <Screen padding={false}>
      <TopBar title="Editar aquário" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <View style={[styles.section, { borderColor: colors.border }]}>
            <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
              Informações básicas
            </Text>
            <Input label="Nome do aquário" value={name} onChangeText={setName} />
            <View style={styles.formRow}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Volume (L)"
                  value={volume}
                  onChangeText={setVolume}
                  keyboardType="numeric"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="bodySmall" color={colors.textSecondary} style={styles.fieldLabel}>
                  Tipo
                </Text>
                <View style={[styles.segmentBar, { backgroundColor: colors.surfaceSecondary }]}>
                  {typeOptions.map((opt) => (
                    <TouchableOpacity
                      key={opt.value}
                      accessibilityRole="button"
                      accessibilityLabel={opt.label}
                      onPress={() => setType(opt.value)}
                      style={[
                        styles.segment,
                        {
                          backgroundColor: type === opt.value ? colors.primaryDark : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        variant="caption"
                        color={type === opt.value ? '#FFFFFF' : colors.textSecondary}
                        style={{ fontWeight: type === opt.value ? '600' : '400' }}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </View>

          <View style={[styles.section, { borderColor: colors.border }]}>
            <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
              Equipamentos
            </Text>
            {toggleRow('heater', 'Aquecedor', 'Controle de temperatura', hasHeater, setHasHeater)}
            {toggleRow('co2', 'CO2', 'Injeção de CO2', hasCo2, setHasCo2)}
          </View>

          <Button
            title="Salvar alterações"
            onPress={handleSave}
            loading={updateAquarium.isPending}
            variant="primary"
            size="lg"
            icon={<Save size={18} color="#FFFFFF" />}
            style={{ width: '100%' }}
          />

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Excluir aquário"
            onPress={confirmDelete}
            style={[styles.deleteBtn, { backgroundColor: colors.dangerBg }]}
          >
            <Trash2 size={16} color={colors.dangerText} />
            <Text variant="bodySmall" color={colors.dangerText} style={{ fontWeight: '600' }}>
              Excluir aquário
            </Text>
          </TouchableOpacity>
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
  section: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 12,
  },
  fieldLabel: {
    fontWeight: '500',
    marginBottom: 6,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
  },
  segmentBar: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: 8,
  },
  segment: {
    flex: 1,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 24,
  },
});
