import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { Text } from '../src/components/ui/Text';
import { Input } from '../src/components/ui/Input';
import { Button } from '../src/components/ui/Button';
import { useTheme } from '../src/theme/ThemeContext';
import { useAuth } from '../src/hooks/useAuth';
import { User, Camera, Save } from 'lucide-react-native';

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
    <Screen padding={false}>
      <TopBar title="Editar perfil" />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.avatar}>
          <View style={[styles.avatarWrap, { backgroundColor: 'transparent' }]}>
            <View style={[styles.avatarCircle, { backgroundColor: colors.primary }]}>
              <User size={36} color="#FFFFFF" />
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Alterar foto"
              onPress={() => {}}
              style={[
                styles.cameraBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Camera size={14} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Alterar foto">
            <Text variant="bodySmall" color={colors.primary} style={{ marginTop: 10 }}>
              Alterar foto
            </Text>
          </TouchableOpacity>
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
            placeholder="Mínimo de caracteres"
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
          style={{ marginTop: 8 }}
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
  avatarWrap: {
    width: 84,
    height: 84,
  },
  avatarCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBtn: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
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
