import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { BlurredScreen } from '~/components/navigation/blurTarget';
import { Text } from '~/components/ui/Text';
import { TopBar } from '~/components/ui/TopBar';
import { Button } from '~/components/ui/Button';
import { useTheme } from '~/theme/ThemeContext';

export default function EditarPerfilScreen() {
  const { colors } = useTheme();

  return (
    <BlurredScreen>
      <Screen padding={false} safeArea={false}>
        <TopBar title="Editar perfil" showBack={true} />
        <ScrollView contentContainerStyle={styles.container}>
          <Text variant="body" color={colors.textMuted}>
            Tela de edição de perfil em construção.
          </Text>
          <Button onPress={() => router.back()} style={{ marginTop: 24 }}>
            <Text>Voltar</Text>
          </Button>
        </ScrollView>
      </Screen>
    </BlurredScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    gap: 16,
  },
});
