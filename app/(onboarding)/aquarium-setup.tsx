import React, { useState } from 'react';
import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateAquarium } from '../../src/hooks/useAquariums';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { Heading } from '../../src/components/ui/Heading';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { Alert } from '../../src/components/ui/Alert';
import { useTheme } from '../../src/theme/ThemeContext';
import { aquariumSchema, AquariumFormData } from '../../src/schemas/aquariumSchema';

export default function AquariumSetupScreen() {
  const { colors } = useTheme();
  const createAquarium = useCreateAquarium();
  const [error, setError] = useState('');

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AquariumFormData>({
    resolver: zodResolver(aquariumSchema),
    defaultValues: {
      name: '',
      volume: 0,
      type: 'freshwater',
    },
  });

  const onSubmit = async (data: AquariumFormData) => {
    setError('');
    try {
      await createAquarium.mutateAsync(data);
      router.replace('/(app)');
    } catch {
      setError('Erro ao criar aquário. Tente novamente.');
    }
  };

  return (
    <Screen safeArea={false} padding={false}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={{ padding: 24 }}>
          <Heading level={2}>Crie seu primeiro aquário</Heading>
          <Text
            variant="bodySmall"
            color={colors.textMuted}
            style={{ marginTop: 8, marginBottom: 24 }}
          >
            Informe os dados básicos do seu aquário.
          </Text>

          {error ? <Alert variant="danger" message={error} /> : null}

          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Nome do aquário"
                placeholder="Ex: Meu Aquário"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.name?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="volume"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Volume (litros)"
                placeholder="Ex: 100"
                value={value ? String(value) : ''}
                onChangeText={(text: string) => onChange(Number(text))}
                onBlur={onBlur}
                keyboardType="numeric"
                error={errors.volume?.message}
              />
            )}
          />

          <Button
            title="Criar aquário"
            onPress={handleSubmit(onSubmit)}
            loading={createAquarium.isPending}
            variant="primary"
            size="lg"
            style={{ marginTop: 16, width: '100%' }}
          />

          <Button
            title="Pular por agora"
            onPress={() => router.replace('/(app)')}
            variant="ghost"
            size="md"
            style={{ marginTop: 8 }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
