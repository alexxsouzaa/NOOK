import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { Heading } from '../../src/components/ui/Heading';
import { Button } from '../../src/components/ui/Button';
import { useTheme } from '../../src/theme/ThemeContext';
import { Droplets } from 'lucide-react-native';

export default function WelcomeScreen() {
  const { colors } = useTheme();

  return (
    <Screen safeArea={false} padding={false}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
        <View
          style={{
            width: 96,
            height: 96,
            borderRadius: 24,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 32,
          }}
        >
          <Droplets size={48} color="#FFFFFF" />
        </View>

        <Heading level={1} align="center">
          Bem-vindo ao AquaMonitor
        </Heading>

        <Text variant="body" color={colors.textSecondary} align="center" style={{ marginTop: 16 }}>
          Monitore seus aquários de forma simples e eficiente. Acompanhe parâmetros, registre
          medições e mantenha seus peixes saudáveis.
        </Text>

        <Button
          title="Começar"
          onPress={() => router.push('/(onboarding)/aquarium-setup')}
          variant="primary"
          size="lg"
          style={{ marginTop: 48, width: '100%' }}
        />
      </View>
    </Screen>
  );
}
