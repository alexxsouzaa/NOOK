import React from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { Text } from '../src/components/ui/Text';
import { Toggle } from '../src/components/ui/Toggle';
import { useTheme } from '../src/theme/ThemeContext';
import { useSettings } from '../src/hooks/useSettings';
import {
  Moon,
  Bell,
  Calendar,
  Drops,
  Sliders,
  Ruler,
  InfoCircle,
  ChevronRight,
} from 'reicon-react-native';

export default function ConfiguracoesScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const { settings, update } = useSettings();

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
    onPress: () => void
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
      <ChevronRight size={16} color={colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar title="Configurações" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.group}>
          {renderSectionLabel('Aparência')}
          <View style={[styles.section, { borderColor: colors.border }]}>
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
          <View style={[styles.section, { borderColor: colors.border }]}>
            {renderRow(
              'notif-params',
              <Bell size={16} color={colors.warning} />,
              colors.warningBg,
              'Alertas de parâmetros',
              'Mostrar alertas quando parâmetros saírem da faixa',
              <Toggle
                value={settings.alertParams}
                onValueChange={(v) => update({ alertParams: v })}
                accessibilityLabel="Alertas de parâmetros"
              />
            )}
            {renderRow(
              'notif-tasks',
              <Calendar size={16} color={colors.info} />,
              colors.infoBg,
              'Lembretes de tarefas',
              'Notificar sobre rotinas pendentes',
              <Toggle
                value={settings.taskReminders}
                onValueChange={(v) => update({ taskReminders: v })}
                accessibilityLabel="Lembretes de tarefas"
              />
            )}
            {renderRow(
              'notif-measure',
              <Drops size={16} color={colors.primary} />,
              colors.primarySubtle,
              'Lembrete de medição',
              'Lembrar de registrar medições diárias',
              <Toggle
                value={settings.measurementReminder}
                onValueChange={(v) => update({ measurementReminder: v })}
                accessibilityLabel="Lembrete de medição"
              />
            )}
          </View>
        </View>

        <View style={styles.group}>
          {renderSectionLabel('Parâmetros')}
          <View style={[styles.section, { borderColor: colors.border }]}>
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
              'Unidade de temperatura',
              'Como a temperatura é exibida no app',
              <View style={[styles.segment, { borderColor: colors.border }]}>
                {(['celsius', 'fahrenheit'] as const).map((u) => {
                  const active = settings.temperatureUnit === u;
                  return (
                    <TouchableOpacity
                      key={u}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => update({ temperatureUnit: u })}
                      style={[styles.segmentBtn, active && { backgroundColor: colors.primaryDark }]}
                    >
                      <Text
                        variant="caption"
                        color={active ? '#FFFFFF' : colors.textSecondary}
                        style={{ fontWeight: active ? '600' : '400' }}
                      >
                        {u === 'celsius' ? '°C' : '°F'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        </View>

        <View style={styles.group}>
          {renderSectionLabel('Conta')}
          <View style={[styles.section, { borderColor: colors.border }]}>
            {renderRow(
              'sobre',
              <InfoCircle size={16} color={colors.textSecondary} />,
              colors.surfaceSecondary,
              'Sobre',
              'AquaMonitor',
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
  segment: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 8,
    padding: 2,
    gap: 2,
  },
  segmentBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 6,
    alignItems: 'center',
    minWidth: 44,
  },
});
