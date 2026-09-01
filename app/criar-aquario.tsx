import React, { useState } from 'react';
import { View, Modal, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Plus, Check } from 'reicon-react-native';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { Text } from '../src/components/ui/Text';
import { Button } from '../src/components/ui/Button';
import { Select } from '../src/components/ui/Select';
import { AquariumForm } from '../src/components/aquarium/AquariumForm';
import { useCreateAquarium } from '../src/hooks/useAquariums';
import { useBulkCreateRotinas } from '../src/hooks/useRotinas';
import { useTopBarScroll } from '../src/hooks/useTopBarScroll';
import { useTheme } from '../src/theme/ThemeContext';
import type { RoutineFrequency } from '../src/types/rotina';
import {
  DEFAULT_ROUTINE_SUGGESTIONS,
  ROUTINE_FREQUENCY_OPTIONS,
  frequencyLabel,
  suggestionToRoutineInput,
} from '../src/utils/routineMeta';

export default function CriarAquarioScreen() {
  const { colors } = useTheme();
  const create = useCreateAquarium();
  const bulkCreate = useBulkCreateRotinas();
  const { scrolled, setScrolled } = useTopBarScroll();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [pendingAquariumId, setPendingAquariumId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(DEFAULT_ROUTINE_SUGGESTIONS.map((s) => s.key))
  );
  // Frequência sobrescrita por sugestão (chave -> RoutineFrequency); fallback = a padrão da sugestão.
  const [freqOverrides, setFreqOverrides] = useState<Record<string, RoutineFrequency>>({});

  const onCreated = (aquariumId: string) => {
    setPendingAquariumId(aquariumId);
    setSelected(new Set(DEFAULT_ROUTINE_SUGGESTIONS.map((s) => s.key)));
    setFreqOverrides({});
    setShowSuggestions(true);
  };

  const toggle = (key: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const frequencyFor = (key: string, fallback?: RoutineFrequency): RoutineFrequency =>
    freqOverrides[key] ?? fallback ?? 'weekly';

  const finish = async (apply: boolean) => {
    const aquariumId = pendingAquariumId;
    setShowSuggestions(false);
    if (apply && aquariumId) {
      const chosens = DEFAULT_ROUTINE_SUGGESTIONS.filter((s) => selected.has(s.key)).map((s) =>
        suggestionToRoutineInput(s, aquariumId, frequencyFor(s.key, s.frequency))
      );
      if (chosens.length > 0) bulkCreate.mutate(chosens);
    }
    router.replace('/(app)/aquariums');
  };

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar title="Novo aquário" scrolled={scrolled} />
      <AquariumForm
        initial={null}
        submitLabel="Criar aquário"
        submitIcon={<Plus size={18} color="#FFFFFF" />}
        loading={create.isPending}
        onScrollChange={setScrolled}
        onSubmit={(data) =>
          create.mutate(data, {
            onSuccess: (created) => onCreated(created.id),
          })
        }
      />

      <Modal
        visible={showSuggestions}
        transparent
        animationType="fade"
        onRequestClose={() => finish(false)}
      >
        <SafeAreaView style={{ flex: 1 }}>
          <TouchableOpacity
            style={[styles.overlay, { backgroundColor: colors.overlay }]}
            activeOpacity={1}
            onPress={() => finish(false)}
            accessibilityLabel="Fechar"
          />
          <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
            <View style={[styles.handle, { backgroundColor: colors.borderStrong }]} />
            <Text variant="h3" color={colors.textPrimary} style={styles.title}>
              Configurar rotinas padrão?
            </Text>
            <Text variant="bodySmall" color={colors.textSecondary} style={styles.subtitle}>
              Marque as rotinas e ajuste a frequência de cada uma.
            </Text>
            <ScrollView contentContainerStyle={styles.list}>
              {DEFAULT_ROUTINE_SUGGESTIONS.map((s) => {
                const active = selected.has(s.key);
                const freq = frequencyFor(s.key, s.frequency);
                return (
                  <View
                    key={s.key}
                    style={[
                      styles.option,
                      { borderColor: active ? colors.primary : colors.border },
                    ]}
                  >
                    <TouchableOpacity
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: active }}
                      onPress={() => toggle(s.key)}
                      style={styles.optionMain}
                    >
                      <View
                        style={[
                          styles.check,
                          { borderColor: active ? colors.primary : colors.borderStrong },
                          active && { backgroundColor: colors.primary },
                        ]}
                      >
                        {active && <Check size={14} color="#FFFFFF" />}
                      </View>
                      <View style={styles.optionInfo}>
                        <Text variant="body" color={colors.textPrimary} style={styles.optionLabel}>
                          {s.label}
                        </Text>
                        <Text variant="caption" color={colors.textMuted}>
                          {frequencyLabel(freq)}
                        </Text>
                      </View>
                    </TouchableOpacity>
                    {active && (
                      <Select
                        value={freq}
                        options={ROUTINE_FREQUENCY_OPTIONS}
                        onChange={(v) =>
                          setFreqOverrides((prev) => ({ ...prev, [s.key]: v as RoutineFrequency }))
                        }
                        containerStyle={styles.freqSelect}
                      />
                    )}
                  </View>
                );
              })}
            </ScrollView>
            <Button
              title="Criar rotinas selecionadas"
              variant="primary"
              size="lg"
              style={{ width: '100%' }}
              loading={bulkCreate.isPending}
              onPress={() => finish(true)}
            />
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => finish(false)}
              style={styles.skip}
            >
              <Text variant="bodySmall" color={colors.textSecondary}>
                Agora não
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 28,
    maxHeight: '80%',
  },
  handle: {
    width: 32,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  list: {
    gap: 8,
    paddingBottom: 12,
  },
  option: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  optionMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionInfo: {
    flex: 1,
    gap: 1,
  },
  optionLabel: {
    fontWeight: '600',
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  freqSelect: {
    alignSelf: 'stretch',
  },
  skip: {
    alignSelf: 'center',
    marginTop: 12,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
});
