import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Plus, Check } from 'reicon-react-native';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { Text } from '../src/components/ui/Text';
import { Button } from '../src/components/ui/Button';
import { Card, CardContent } from '../src/components/ui/Card';
import { List, ListRow } from '../src/components/ui/List';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../src/components/ui/Select';
import { AquariumForm } from '../src/components/aquarium/AquariumForm';
import { Sheet } from '../src/components/ui/Sheet';
import { useCreateAquarium } from '../src/hooks/useAquariums';
import { useBulkCreateRotinas } from '../src/hooks/useRotinas';
import { useTopBarScroll } from '../src/hooks/useTopBarScroll';
import { useTheme } from '../src/theme/ThemeContext';
import { spacing } from '../src/theme';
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
      <TopBar
        title="Novo aquário"
        subtitle="Preencha os dados do novo tanque"
        titleSize="lg"
        scrolled={scrolled}
        onBack={() => router.navigate('/(app)/aquariums')}
      />
      <AquariumForm
        initial={null}
        submitLabel="Criar aquário"
        submitIcon={<Plus size={18} color={colors.onPrimary} />}
        loading={create.isPending}
        onScrollChange={setScrolled}
        onSubmit={(data) =>
          create.mutate(data, {
            onSuccess: (created) => onCreated(created.id),
          })
        }
      />

      <Sheet
        visible={showSuggestions}
        onClose={() => finish(false)}
        title="Configurar rotinas padrão?"
        maxHeight="80%"
      >
        <View style={styles.sheet}>
          <Text variant="bodySmall" color={colors.textSecondary} style={styles.subtitle}>
            Marque as rotinas e ajuste a frequência de cada uma.
          </Text>
          <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
            <List>
              {DEFAULT_ROUTINE_SUGGESTIONS.map((s) => {
                const active = selected.has(s.key);
                const freq = frequencyFor(s.key, s.frequency);
                return (
                  <View key={s.key}>
                    <ListRow
                      title={s.label}
                      subtitle={`Frequência: ${frequencyLabel(freq)}`}
                      onPress={() => toggle(s.key)}
                      accessibilityLabel={`${s.label}. Frequência ${frequencyLabel(freq)}`}
                      trailing={
                        <View
                          style={[
                            styles.check,
                            {
                              borderColor: active ? colors.primary : colors.borderStrong,
                              backgroundColor: active ? colors.primary : 'transparent',
                            },
                          ]}
                        >
                          {active ? <Check size={13} color={colors.onPrimary} /> : null}
                        </View>
                      }
                    />
                    {active ? (
                      <View style={styles.freqWrap}>
                        <Select
                          value={ROUTINE_FREQUENCY_OPTIONS.find((o) => o.value === freq)}
                          onValueChange={(opt) =>
                            opt &&
                            setFreqOverrides((prev) => ({
                              ...prev,
                              [s.key]: opt.value as RoutineFrequency,
                            }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Frequência" />
                          </SelectTrigger>
                          <SelectContent>
                            {ROUTINE_FREQUENCY_OPTIONS.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value} label={opt.label}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </List>
          </ScrollView>
          <Card style={{ padding: spacing[4] }}>
            <CardContent style={{ gap: spacing[2] }}>
              <Button
                title="Criar rotinas selecionadas"
                variant="primary"
                size="lg"
                style={{ width: '100%' }}
                loading={bulkCreate.isPending}
                onPress={() => finish(true)}
              />
              <Button
                title="Agora não"
                variant="ghost"
                size="md"
                style={{ width: '100%' }}
                onPress={() => finish(false)}
              />
            </CardContent>
          </Card>
        </View>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sheet: {
    padding: 20,
    paddingBottom: 28,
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
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  freqWrap: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
});
