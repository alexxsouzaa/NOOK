import React from 'react';
import { View, ActivityIndicator, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Save, Trash2 } from 'reicon-react-native';
import { Screen } from '../../../src/components/ui/Screen';
import { TopBar } from '../../../src/components/ui/TopBar';
import { Button } from '../../../src/components/ui/Button';
import { AquariumForm } from '../../../src/components/aquarium/AquariumForm';
import { useAquarium, useUpdateAquarium, useDeleteAquarium } from '../../../src/hooks/useAquariums';
import { useTheme } from '../../../src/theme/ThemeContext';

export default function EditarAquarioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { data: aquarium, isLoading } = useAquarium(id || '');
  const update = useUpdateAquarium();
  const remove = useDeleteAquarium();

  if (isLoading) {
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar title="Editar aquário" />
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

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar title="Editar aquário" />
      <AquariumForm
        initial={aquarium ?? null}
        submitLabel="Salvar alterações"
        submitIcon={<Save size={18} color="#FFFFFF" />}
        loading={update.isPending}
        onSubmit={(data) =>
          update.mutate({ aquariumId: id!, data }, { onSuccess: () => router.back() })
        }
      />
      <View style={{ paddingHorizontal: 16, paddingBottom: 24, marginTop: 4 }}>
        <Button
          variant="outline"
          title="Excluir aquário"
          icon={<Trash2 size={16} color={colors.danger} />}
          onPress={confirmDelete}
          textStyle={{ color: colors.danger }}
          disabled={remove.isPending}
          loading={remove.isPending}
        />
      </View>
    </Screen>
  );
}
