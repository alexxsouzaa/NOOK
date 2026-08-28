import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { Text } from '../src/components/ui/Text';
import { Input } from '../src/components/ui/Input';
import { Button } from '../src/components/ui/Button';
import { useTheme } from '../src/theme/ThemeContext';
import { useAuth } from '../src/hooks/useAuth';
import { User, Save } from 'reicon-react-native';

export default function EditarPerfilScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();

  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setSaving(false);
    router.back();
  };

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar title="Editar perfil" />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.avatar}>
          <View style={[styles.avatarCircle, { backgroundColor: colors.primary }]}>
            <User size={36} color="#FFFFFF" />
          </View>
        </View>

        <View style={[styles.section, { borderColor: colors.border }]}>
          <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
            Dados pessoais
          </Text>
          <Input label="Nome" value={name} onChangeText={setName} placeholder="Seu nome" />
          <Input
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            placeholder="seu@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={[styles.section, { borderColor: colors.border }]}>
          <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
            Segurança
          </Text>
          <Input
            label="Senha atual"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Informe a senha atual"
            secureTextEntry
          />
          <Input
            label="Nova senha"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Mínimo 6 caracteres"
            secureTextEntry
          />
        </View>

        <Button
          title="Salvar alterações"
          onPress={handleSave}
          loading={saving}
          variant="primary"
          size="lg"
          icon={<Save size={18} color="#FFFFFF" />}
          style={{ marginTop: 8, width: '100%' }}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  avatar: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  avatarCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 12,
  },
});
