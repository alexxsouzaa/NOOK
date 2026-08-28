import React from 'react';
import { TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Plus, ArrowLeft2 } from 'reicon-react-native';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { AquariumForm } from '../src/components/aquarium/AquariumForm';
import { useCreateAquarium } from '../src/hooks/useAquariums';
import { useTheme } from '../src/theme/ThemeContext';

export default function CriarAquarioScreen() {
  const create = useCreateAquarium();
  const { colors } = useTheme();

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar
        title="Novo aquário"
        titleSize="lg"
        showBack={false}
        left={
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            onPress={() => router.back()}
            style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
          >
            <ArrowLeft2 size={28} color={colors.textPrimary} />
          </TouchableOpacity>
        }
      />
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
