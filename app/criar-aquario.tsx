import React, { useState } from 'react';
import { View, Modal, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Plus, Check } from 'reicon-react-native';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { Text } from '../src/components/ui/Text';
import { Button } from '../src/components/ui/Button';
import { AquariumForm } from '../src/components/aquarium/AquariumForm';
import { useCreateAquarium } from '../src/hooks/useAquariums';
import { useBulkCreateRotinas } from '../src/hooks/useRotinas';
import { useTopBarScroll } from '../src/hooks/useTopBarScroll';
import { useTheme } from '../src/theme/ThemeContext';
import { DEFAULT_ROUTINE_SUGGESTIONS, suggestionToRoutineInput } from '../src/utils/routineMeta';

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

  const onCreated = (aquariumId: string) => {
    // Oferece a configuração das rotinas padrão antes de seguir.
    setPendingAquariumId(aquariumId);
    setSelected(new Set(DEFAULT_ROUTINE_SUGGESTIONS.map((s) => s.key)));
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

  const finish = async (apply: boolean) => {
    const aquariumId = pendingAquariumId;
    setShowSuggestions(false);
    if (apply && aquariumId) {
      const chosens = DEFAULT_ROUTINE_SUGGESTIONS.filter((s) => selected.has(s.key)).map((s) =>
        suggestionToRoutineInput(s, aquariumId)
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
              Sugerimos um conjunto de rotinas para começar. Desmarque as que não desejar.
            </Text>
            <ScrollView contentContainerStyle={styles.list}>
              {DEFAULT_ROUTINE_SUGGESTIONS.map((s) => {
                const active = selected.has(s.key);
                return (
                  <TouchableOpacity
                    key={s.key}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: active }}
                    onPress={() => toggle(s.key)}
                    style={[
                      styles.option,
                      { borderColor: active ? colors.primary : colors.border },
                    ]}
                  >
                    <View style={styles.optionInfo}>
                      <Text variant="body" color={colors.textPrimary} style={styles.optionLabel}>
                        {s.label}
                      </Text>
                      {s.description ? (
                        <Text variant="caption" color={colors.textMuted}>
                          {s.description}
                        </Text>
                      ) : null}
                    </View>
                    <View
                      style={[
                        styles.check,
                        { borderColor: active ? colors.primary : colors.borderStrong },
                        active && { backgroundColor: colors.primary },
                      ]}
                    >
                      {active && <Check size={14} color="#FFFFFF" />}
                    </View>
                  </TouchableOpacity>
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
    maxHeight: '75%',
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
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
  skip: {
    alignSelf: 'center',
    marginTop: 12,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
});
