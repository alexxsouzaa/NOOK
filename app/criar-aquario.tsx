import React from 'react';
import { router } from 'expo-router';
import { Plus } from 'reicon-react-native';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { AquariumForm } from '../src/components/aquarium/AquariumForm';
import { useCreateAquarium } from '../src/hooks/useAquariums';

export default function CriarAquarioScreen() {
  const create = useCreateAquarium();

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar title="Novo aquário" titleSize="lg" />
      <AquariumForm
        initial={null}
        submitLabel="Criar aquário"
        submitIcon={<Plus size={18} color="#FFFFFF" />}
        loading={create.isPending}
        onSubmit={(data) =>
          create.mutate(data, {
            onSuccess: () => router.replace('/(app)/aquariums'),
          })
        }
      />
    </Screen>
  );
}
