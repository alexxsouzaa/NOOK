import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../src/components/ui/Screen';
import { SectionHeader } from '../src/components/ui/SectionHeader';
import { TopBar } from '../src/components/ui/TopBar';
import { Input } from '../src/components/ui/Input';
import { Button } from '../src/components/ui/Button';
import { Text } from '../src/components/ui/Text';
import { useTheme } from '../src/theme/ThemeContext';
import { useAuth } from '../src/hooks/useAuth';
import { useTopBarScroll } from '../src/hooks/useTopBarScroll';
import { User, Save } from 'reicon-react-native';

export default function EditarPerfilScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { scrolled, onScroll } = useTopBarScroll();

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
      <TopBar title="Editar perfil" scrolled={scrolled} />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={onScroll}
        contentContainerStyle={styles.content}
      >
        <View style={styles.avatar}>
          <View style={[styles.avatarCircle, { backgroundColor: colors.primary }]}>
            <User size={36} color={colors.onPrimary} />
          </View>
        </View>

        <View style={[styles.section, { borderColor: colors.border }]}>
          <SectionHeader title="Dados pessoais" variant="bodySmall" />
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
          <SectionHeader title="Segurança" variant="bodySmall" />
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
          onPress={handleSave}
          loading={saving}
          size="lg"
          style={{ marginTop: 8, width: '100%' }}
        >
          <Save size={18} color={colors.onPrimary} />
          <Text>Salvar alterações</Text>
        </Button>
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
});
