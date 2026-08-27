import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { Text } from '../src/components/ui/Text';
import { Input } from '../src/components/ui/Input';
import { Button } from '../src/components/ui/Button';
import { Alert } from '../src/components/ui/Alert';
import { Toggle } from '../src/components/ui/Toggle';
import { useTheme } from '../src/theme/ThemeContext';
import { useCreateAquarium } from '../src/hooks/useAquariums';
import { AquariumType } from '../src/types/aquarium';
import { Plus, Camera } from 'lucide-react-native';

const typeOptions: { label: string; value: AquariumType }[] = [
  { label: 'Água doce', value: 'freshwater' },
  { label: 'Marinho', value: 'saltwater' },
  { label: 'Salobra', value: 'brackish' },
];

export default function CriarAquarioScreen() {
  const { colors } = useTheme();
  const createAquarium = useCreateAquarium();

  const [name, setName] = useState('');
  const [volume, setVolume] = useState('');
  const [type, setType] = useState<AquariumType>('freshwater');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [depth, setDepth] = useState('');
  const [hasFilter, setHasFilter] = useState(true);
  const [hasHeater, setHasHeater] = useState(true);
  const [hasLight, setHasLight] = useState(false);
  const [hasCo2, setHasCo2] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    const vol = Number(volume);
    if (!name.trim()) {
      setError('Informe o nome do aquário.');
      return;
    }
    if (!volume.trim() || isNaN(vol) || vol <= 0) {
      setError('Informe um volume válido.');
      return;
    }
    setError(null);
    try {
      await createAquarium.mutateAsync({
        name,
        volume: vol,
        type,
        dimensions:
          width && height && depth
            ? { width: Number(width), height: Number(height), depth: Number(depth) }
            : undefined,
        heater: hasHeater,
        co2: hasCo2,
      });
      router.replace('/aquariums');
    } catch {
      setError('Não foi possível criar o aquário. Tente novamente.');
    }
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
      <TopBar title="Novo aquário" />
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
          <View style={[styles.section, { borderColor: colors.border }]}>
            <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
              Informações básicas
            </Text>

            <Input
              label="Nome do aquário"
              placeholder="Ex: Aquário Nature"
              value={name}
              onChangeText={setName}
            />

            <View style={styles.formRow}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Volume (L)"
                  placeholder="45"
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

            <Text variant="bodySmall" color={colors.textSecondary} style={styles.fieldLabel}>
              Dimensões (cm)
            </Text>
            <View style={styles.formRow}>
              <View style={{ flex: 1 }}>
                <Input
                  label=""
                  placeholder="Largura"
                  value={width}
                  onChangeText={setWidth}
                  keyboardType="numeric"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label=""
                  placeholder="Altura"
                  value={height}
                  onChangeText={setHeight}
                  keyboardType="numeric"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label=""
                  placeholder="Profund."
                  value={depth}
                  onChangeText={setDepth}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          <View style={[styles.section, { borderColor: colors.border }]}>
            <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
              Equipamentos
            </Text>
            {toggleRow('filter', 'Filtro', 'Filtração mecânica/biológica', hasFilter, setHasFilter)}
            {toggleRow('heater', 'Aquecedor', 'Controle de temperatura', hasHeater, setHasHeater)}
            {toggleRow('light', 'Iluminação', 'LED para plantas', hasLight, setHasLight)}
            {toggleRow('co2', 'CO2', 'Injeção de CO2', hasCo2, setHasCo2)}
          </View>

          <View style={[styles.section, { borderColor: colors.border }]}>
            <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
              Foto do aquário
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Adicionar foto"
              onPress={() => {}}
              style={[styles.photoUpload, { borderColor: colors.border }]}
            >
              <Camera size={28} color={colors.textMuted} style={{ marginBottom: 8 }} />
              <Text variant="bodySmall" color={colors.textMuted}>
                Adicionar foto
              </Text>
              <Text variant="caption" color={colors.textFaint}>
                Opcional · JPG ou PNG
              </Text>
            </TouchableOpacity>
          </View>

          <Button
            title="Criar aquário"
            onPress={handleSave}
            loading={createAquarium.isPending}
            variant="primary"
            size="lg"
            icon={<Plus size={18} color="#FFFFFF" />}
            style={{ width: '100%' }}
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
  photoUpload: {
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    padding: 24,
    alignItems: 'center',
  },
});
