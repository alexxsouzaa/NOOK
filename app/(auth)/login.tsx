import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/hooks/useAuth';
import { useTheme } from '../../src/theme/ThemeContext';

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
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="always">
        <View style={{ alignItems: 'center', marginBottom: 28 }}>
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <Text style={styles.logoText}>A</Text>
          </View>
          <Text style={[styles.heading, { color: colors.textPrimary }]}>AquaMonitor</Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>
            Monitore seus aquários com facilidade
          </Text>
        </View>

        {error ? (
          <View style={[styles.errorBox, { backgroundColor: colors.danger }]}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <TextInput
          style={[styles.input, { color: colors.textPrimary, borderColor: colors.border }]}
          placeholder="E-mail"
          placeholderTextColor={colors.textMuted}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          accessibilityLabel="E-mail"
        />
        <TextInput
          style={[styles.input, { color: colors.textPrimary, borderColor: colors.border }]}
          placeholder="Senha"
          placeholderTextColor={colors.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          accessibilityLabel="Senha"
        />

        <Pressable
          style={({ pressed }) => [styles.forgot, pressed && styles.pressed]}
          onPress={() => router.push('/(auth)/forgot-password')}
          accessibilityRole="button"
          accessibilityLabel="Esqueceu a senha?"
        >
          <Text style={[styles.forgotLabel, { color: colors.primary }]}>Esqueceu a senha?</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.loginBtn,
            { backgroundColor: colors.primary },
            (loading || pressed) && styles.pressed,
            loading && styles.disabled,
          ]}
          onPress={handleLogin}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="Entrar"
        >
          {loading ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={[styles.loginLabel, { color: colors.onPrimary }]}>Entrar</Text>
          )}
        </Pressable>

        <View style={styles.registerWrap}>
          <Text style={[styles.registerText, { color: colors.textMuted }]}>
            Não tem uma conta?{' '}
          </Text>
          <Pressable
            style={({ pressed }) => [styles.registerBtn, pressed && styles.pressed]}
            onPress={() => router.push('/(auth)/register')}
            accessibilityRole="button"
            accessibilityLabel="Criar conta"
          >
            <Text style={[styles.registerPress, { color: colors.primary }]}>Criar conta</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logoText: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '800',
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
  },
  sub: {
    fontSize: 13,
    marginTop: 6,
  },
  errorBox: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  errorText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    marginTop: 12,
    backgroundColor: 'transparent',
  },
  forgot: {
    alignSelf: 'flex-end',
    marginTop: 12,
    paddingVertical: 6,
  },
  forgotLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  loginBtn: {
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  loginLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  registerWrap: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  registerText: {
    fontSize: 13,
  },
  registerBtn: {
    paddingVertical: 4,
  },
  registerPress: {
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.6,
  },
});
