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
import { Envelope, Lock, User } from 'reicon-react-native';

export default function RegisterScreen() {
  const { colors } = useTheme();
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      setError('Preencha todos os campos.');
      return;
    }

    if (password !== confirmPassword) {
      setError('As senhas não conferem.');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await signUp(email, password);
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      const detail =
        message === 'auth/email-already-in-use'
          ? 'Este e-mail já está em uso.'
          : message === 'auth/invalid-email'
            ? 'E-mail inválido.'
            : message === 'auth/weak-password'
              ? 'A senha é muito fraca.'
              : 'Erro ao criar conta. Tente novamente.';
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
          <View style={{ alignItems: 'center', marginBottom: 32 }}>
            <Heading level={2}>Criar Conta</Heading>
            <Text variant="bodySmall" color={colors.textMuted} style={{ marginTop: 8 }}>
              Comece a monitorar seus aquários
            </Text>
          </View>

          {error ? <Alert variant="danger" message={error} /> : null}

          <View style={{ marginTop: error ? 16 : 0 }}>
            <Input
              label="Nome"
              placeholder="Seu nome"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              leftIcon={<User size={20} color={colors.textMuted} />}
            />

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
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              leftIcon={<Lock size={20} color={colors.textMuted} />}
            />

            <Input
              label="Confirmar Senha"
              placeholder="Repita a senha"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              leftIcon={<Lock size={20} color={colors.textMuted} />}
            />

            <Button
              title="Criar conta"
              onPress={handleRegister}
              loading={loading}
              variant="primary"
              size="lg"
              style={{ marginTop: 8 }}
            />

            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 24 }}>
              <Text variant="bodySmall" color={colors.textMuted}>
                Já tem uma conta?{' '}
              </Text>
              <Button
                title="Fazer login"
                onPress={() => router.push('/(auth)/login')}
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
