import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Save } from 'reicon-react-native';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { RoutineForm } from '../src/components/routine/RoutineForm';
import { useRotina, useUpdateRotina } from '../src/hooks/useRotinas';
import { useTheme } from '../src/theme/ThemeContext';

export default function EditarRotinaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { data: rotina, isLoading } = useRotina(id || '');
  const update = useUpdateRotina();

  if (isLoading) {
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar title="Editar rotina" />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      </Screen>
    );
  }

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar title="Editar rotina" />
      <RoutineForm
        initial={rotina ?? null}
        submitLabel="Salvar alterações"
        submitIcon={<Save size={18} color={colors.onPrimary} />}
        loading={update.isPending}
        onSubmit={(data) =>
          update.mutate({ rotinaId: id!, data }, { onSuccess: () => router.back() })
        }
      />
    </Screen>
  );
}
