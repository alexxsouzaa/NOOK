import React, { useState } from 'react';
import { View, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/hooks/useAuth';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { Heading } from '../../src/components/ui/Heading';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { Alert } from '../../src/components/ui/Alert';
import { useTheme } from '../../src/theme/ThemeContext';
import { Envelope, ArrowLeft } from 'reicon-react-native';

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleResetPassword = async () => {
    if (!email) {
      setError('Informe seu e-mail.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      const detail =
        message === 'auth/user-not-found'
          ? 'Usuário não encontrado.'
          : message === 'auth/invalid-email'
            ? 'E-mail inválido.'
            : 'Erro ao enviar e-mail. Tente novamente.';
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen safeArea={false} padding={false}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={{ flex: 1, justifyContent: 'center', padding: 24 }}>
          <Button
            onPress={() => router.back()}
            variant="ghost"
            size="sm"
            style={{ alignSelf: 'flex-start', marginBottom: 24 }}
          >
            <ArrowLeft size={16} color={colors.primary} />
            <Text>Voltar</Text>
          </Button>

          <Heading level={2}>Esqueceu a senha?</Heading>
          <Text variant="bodySmall" color={colors.textMuted} style={{ marginTop: 8 }}>
            Informe seu e-mail para receber um link de redefinição de senha.
          </Text>

          {error ? <Alert variant="danger" message={error} style={{ marginTop: 16 }} /> : null}
          {sent ? (
            <Alert
              variant="success"
              title="E-mail enviado!"
              message="Verifique sua caixa de entrada e siga as instruções."
              style={{ marginTop: 16 }}
            />
          ) : null}

          <View style={{ marginTop: 16 }}>
            <Input
              label="E-mail"
              placeholder="seu@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              leftIcon={<Envelope size={20} color={colors.textMuted} />}
            />

            <Button
              onPress={handleResetPassword}
              loading={loading}
              size="lg"
              style={{ marginTop: 8 }}
            >
              <Text>Enviar link de redefinição</Text>
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
