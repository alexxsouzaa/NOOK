import React from 'react';
import { View, ActivityIndicator, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Save, Trash2 } from 'reicon-react-native';
import { Screen } from '../../../src/components/ui/Screen';
import { TopBar } from '../../../src/components/ui/TopBar';
import { AquariumForm } from '../../../src/components/aquarium/AquariumForm';
import { useAquarium, useUpdateAquarium, useDeleteAquarium } from '../../../src/hooks/useAquariums';
import { useTopBarScroll } from '../../../src/hooks/useTopBarScroll';
import { useTheme } from '../../../src/theme/ThemeContext';

export default function EditarAquarioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { scrolled, setScrolled } = useTopBarScroll();
  const { data: aquarium, isLoading } = useAquarium(id || '');
  const update = useUpdateAquarium();
  const remove = useDeleteAquarium();

  if (isLoading) {
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar title="Editar aquário" scrolled={scrolled} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      </Screen>
    );
  }

  const confirmDelete = () =>
    Alert.alert('Excluir aquário', 'Tem certeza? Essa ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () =>
          remove.mutate(id!, {
            onSuccess: () => router.replace('/(app)/aquariums'),
          }),
      },
    ]);

  const headerDelete = {
    icon: <Trash2 size={20} color={colors.danger} />,
    label: 'Excluir aquário',
    onPress: confirmDelete,
  };

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar title="Editar aquário" scrolled={scrolled} action={headerDelete} />
      <AquariumForm
        initial={aquarium ?? null}
        submitLabel="Salvar alterações"
        submitIcon={<Save size={18} color={colors.onPrimary} />}
        loading={update.isPending}
        onScrollChange={setScrolled}
        onSubmit={(data) =>
          update.mutate({ aquariumId: id!, data }, { onSuccess: () => router.back() })
        }
      />
    </Screen>
  );
}
