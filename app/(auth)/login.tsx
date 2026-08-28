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
import { Envelope, Lock } from 'reicon-react-native';

export default function LoginScreen() {
  const { colors } = useTheme();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Preencha todos os campos.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await signIn(email, password);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao fazer login. Tente novamente.';
      const detail =
        message === 'auth/user-not-found'
          ? 'Usuário não encontrado.'
          : message === 'auth/wrong-password'
            ? 'Senha incorreta.'
            : message === 'auth/invalid-email'
              ? 'E-mail inválido.'
              : 'Erro ao fazer login. Tente novamente.';
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen safeArea={false} padding={false}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={{ flex: 1, justifyContent: 'center', padding: 24 }}>
          <View style={{ alignItems: 'center', marginBottom: 32 }}>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                backgroundColor: colors.primary,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <Text variant="h1" color="#FFFFFF">
                A
              </Text>
            </View>
            <Heading level={2}>AquaMonitor</Heading>
            <Text variant="bodySmall" color={colors.textMuted} style={{ marginTop: 8 }}>
              Monitore seus aquários com facilidade
            </Text>
          </View>

          {error ? <Alert variant="danger" message={error} /> : null}

          <View style={{ marginTop: error ? 16 : 0 }}>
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

            <Input
              label="Senha"
              placeholder="Sua senha"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              leftIcon={<Lock size={20} color={colors.textMuted} />}
            />

            <Button
              title="Esqueceu a senha?"
              onPress={() => router.push('/(auth)/forgot-password')}
              variant="ghost"
              size="sm"
              style={{ alignSelf: 'flex-end', marginBottom: 16 }}
            />

            <Button
              title="Entrar"
              onPress={handleLogin}
              loading={loading}
              variant="primary"
              size="lg"
            />

            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 24 }}>
              <Text variant="bodySmall" color={colors.textMuted}>
                Não tem uma conta?{' '}
              </Text>
              <Button
                title="Criar conta"
                onPress={() => router.push('/(auth)/register')}
                variant="ghost"
                size="sm"
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
