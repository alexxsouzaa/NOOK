import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { Text } from '../src/components/ui/Text';
import { Toggle } from '../src/components/ui/Toggle';
import { useTheme } from '../src/theme/ThemeContext';
import {
  Moon,
  Bell,
  Calendar,
  Droplets,
  Sliders,
  Ruler,
  Shield,
  Download,
  Info,
  ChevronRight,
} from 'lucide-react-native';

interface SettingsState {
  alertParams: boolean;
  taskReminders: boolean;
  measurementReminder: boolean;
}

export default function ConfiguracoesScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const [settings, setSettings] = useState<SettingsState>({
    alertParams: true,
    taskReminders: true,
    measurementReminder: false,
  });

  const set = (key: keyof SettingsState) => (value: boolean) =>
    setSettings((prev) => ({ ...prev, [key]: value }));

  const renderSectionLabel = (label: string) => (
    <Text variant="caption" color={colors.textMuted} style={styles.sectionLabel}>
      {label}
    </Text>
  );

  const renderRow = (
    key: string,
    icon: React.ReactNode,
    iconBg: string,
    label: string,
    desc: string | undefined,
    trailing: React.ReactNode
  ) => (
    <View key={key} style={[styles.item, { borderBottomColor: colors.borderSubtle }]}>
      <View style={[styles.itemIcon, { backgroundColor: iconBg }]}>{icon}</View>
      <View style={styles.itemText}>
        <Text variant="body" color={colors.textPrimary} style={{ fontWeight: '500' }}>
          {label}
        </Text>
        {desc && (
          <Text variant="caption" color={colors.textMuted} style={{ marginTop: 1 }}>
            {desc}
          </Text>
        )}
      </View>
      {trailing}
    </View>
  );

  const renderNavRow = (
    key: string,
    icon: React.ReactNode,
    iconBg: string,
    label: string,
    desc: string | undefined,
    onPress: () => void,
    value?: string
  ) => (
    <TouchableOpacity
      key={key}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.item, { borderBottomColor: colors.borderSubtle }]}
    >
      <View style={[styles.itemIcon, { backgroundColor: iconBg }]}>{icon}</View>
      <View style={styles.itemText}>
        <Text variant="body" color={colors.textPrimary} style={{ fontWeight: '500' }}>
          {label}
        </Text>
        {desc && (
          <Text variant="caption" color={colors.textMuted} style={{ marginTop: 1 }}>
            {desc}
          </Text>
        )}
      </View>
      {value ? (
        <Text variant="bodySmall" color={colors.textMuted}>
          {value}
        </Text>
      ) : null}
      <ChevronRight size={16} color={colors.textMuted} />
    </TouchableOpacity>
  );

  const rowBase = styles.section;

  return (
    <Screen padding={false}>
      <TopBar title="Configurações" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.group}>
          {renderSectionLabel('Aparência')}
          <View style={[rowBase, { borderColor: colors.border }]}>
            {renderRow(
              'theme',
              <Moon size={16} color={isDark ? colors.primary : colors.primaryDark} />,
              colors.surfaceSecondary,
              'Modo escuro',
              'Alternar tema do aplicativo',
              <Toggle
                value={isDark}
                onValueChange={() => toggleTheme()}
                accessibilityLabel="Alternar tema"
              />
            )}
          </View>
        </View>

        <View style={styles.group}>
          {renderSectionLabel('Notificações')}
          <View style={[rowBase, { borderColor: colors.border }]}>
            {renderRow(
              'notif-params',
              <Bell size={16} color={colors.warning} />,
              colors.warningBg,
              'Alertas de parâmetros',
              'Receber alertas quando parâmetros estiverem fora da faixa',
              <Toggle value={settings.alertParams} onValueChange={set('alertParams')} />
            )}
            {renderRow(
              'notif-tasks',
              <Calendar size={16} color={colors.info} />,
              colors.infoBg,
              'Lembretes de tarefas',
              'Notificar sobre rotinas pendentes',
              <Toggle value={settings.taskReminders} onValueChange={set('taskReminders')} />
            )}
            {renderRow(
              'notif-measure',
              <Droplets size={16} color={colors.primary} />,
              colors.primarySubtle,
              'Lembrete de medição',
              'Lembrar de registrar medições diárias',
              <Toggle
                value={settings.measurementReminder}
                onValueChange={set('measurementReminder')}
              />
            )}
          </View>
        </View>

        <View style={styles.group}>
          {renderSectionLabel('Parâmetros')}
          <View style={[rowBase, { borderColor: colors.border }]}>
            {renderNavRow(
              'limites',
              <Sliders size={16} color={colors.success} />,
              colors.successBg,
              'Limites ideais',
              'Configurar faixas ideais para cada parâmetro',
              () => router.push('/parametros')
            )}
            {renderRow(
              'unidades',
              <Ruler size={16} color={colors.textSecondary} />,
              colors.surfaceSecondary,
              'Unidades de medida',
              'Celsius / Fahrenheit, ppm / mg/L',
              <Text variant="bodySmall" color={colors.textMuted}>
                °C · ppm
              </Text>
            )}
          </View>
        </View>

        <View style={styles.group}>
          {renderSectionLabel('Conta')}
          <View style={[rowBase, { borderColor: colors.border }]}>
            {renderNavRow(
              'privacidade',
              <Shield size={16} color={colors.info} />,
              colors.infoBg,
              'Privacidade',
              undefined,
              () => {}
            )}
            {renderNavRow(
              'exportar',
              <Download size={16} color={colors.success} />,
              colors.successBg,
              'Exportar dados',
              undefined,
              () => {}
            )}
            {renderRow(
              'sobre',
              <Info size={16} color={colors.textSecondary} />,
              colors.surfaceSecondary,
              'Sobre',
              'AquaMonitor v1.0.0',
              <Text variant="bodySmall" color={colors.textMuted}>
                v1.0.0
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  group: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontWeight: '600',
    textTransform: 'none',
    letterSpacing: 0,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  section: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderBottomWidth: 1,
  },
  itemIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  itemText: {
    flex: 1,
  },
});
