import React from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { Text } from '../src/components/ui/Text';
import { Toggle } from '../src/components/ui/Toggle';
import { List, ListRow } from '../src/components/ui/List';
import { useTheme } from '../src/theme/ThemeContext';
import { radius } from '../src/theme';
import { useSettings } from '../src/hooks/useSettings';
import { useTopBarScroll } from '../src/hooks/useTopBarScroll';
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
  const { scrolled, onScroll } = useTopBarScroll();

  const renderSectionLabel = (label: string) => (
    <Text variant="caption" color={colors.textMuted} style={styles.sectionLabel}>
      {label}
    </Text>
  );

  const renderNavRow = (
    key: string,
    icon: React.ReactNode,
    iconBg: string,
    label: string,
    desc: string | undefined,
    onPress: () => void
  ) => (
    <ListRow
      key={key}
      icon={icon}
      iconBg={iconBg}
      title={label}
      subtitle={desc}
      onPress={onPress}
      accessibilityLabel={label}
      trailing={<ChevronRight size={16} color={colors.textMuted} />}
    />
  );

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar title="Configurações" scrolled={scrolled} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={onScroll}
        contentContainerStyle={styles.content}
      >
        <View style={styles.group}>
          {renderSectionLabel('Aparência')}
          <List>
            <ListRow
              icon={<Moon size={16} color={isDark ? colors.primary : colors.primaryDark} />}
              iconBg={colors.surfaceSecondary}
              title="Modo escuro"
              subtitle="Alternar tema do aplicativo"
              trailing={
                <Toggle
                  value={isDark}
                  onValueChange={() => toggleTheme()}
                  accessibilityLabel="Alternar tema"
                />
              }
            />
          </List>
        </View>

        <View style={styles.group}>
          {renderSectionLabel('Notificações')}
          <List>
            <ListRow
              icon={<Bell size={16} color={colors.warning} />}
              iconBg={colors.warningBg}
              title="Alertas de parâmetros"
              subtitle="Mostrar alertas quando parâmetros saírem da faixa"
              trailing={
                <Toggle
                  value={settings.alertParams}
                  onValueChange={(v) => update({ alertParams: v })}
                  accessibilityLabel="Alertas de parâmetros"
                />
              }
            />
            <ListRow
              icon={<Calendar size={16} color={colors.info} />}
              iconBg={colors.infoBg}
              title="Lembretes de tarefas"
              subtitle="Notificar sobre rotinas pendentes"
              trailing={
                <Toggle
                  value={settings.taskReminders}
                  onValueChange={(v) => update({ taskReminders: v })}
                  accessibilityLabel="Lembretes de tarefas"
                />
              }
            />
            <ListRow
              icon={<Drops size={16} color={colors.primary} />}
              iconBg={colors.primarySubtle}
              title="Lembrete de medição"
              subtitle="Lembrar de registrar medições diárias"
              trailing={
                <Toggle
                  value={settings.measurementReminder}
                  onValueChange={(v) => update({ measurementReminder: v })}
                  accessibilityLabel="Lembrete de medição"
                />
              }
            />
          </List>
        </View>

        <View style={styles.group}>
          {renderSectionLabel('Parâmetros')}
          <List>
            {renderNavRow(
              'limites',
              <Sliders size={16} color={colors.success} />,
              colors.successBg,
              'Limites ideais',
              'Configurar faixas ideais para cada parâmetro',
              () => router.push('/parametros')
            )}
            <ListRow
              icon={<Ruler size={16} color={colors.textSecondary} />}
              iconBg={colors.surfaceSecondary}
              title="Unidade de temperatura"
              subtitle="Como a temperatura é exibida no app"
              trailing={
                <View style={[styles.segment, { borderColor: colors.border }]}>
                  {(['celsius', 'fahrenheit'] as const).map((u) => {
                    const active = settings.temperatureUnit === u;
                    return (
                      <TouchableOpacity
                        key={u}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        onPress={() => update({ temperatureUnit: u })}
                        style={[
                          styles.segmentBtn,
                          active && { backgroundColor: colors.primaryDark },
                        ]}
                      >
                        <Text
                          variant="caption"
                          color={active ? colors.onPrimary : colors.textSecondary}
                          style={{ fontWeight: active ? '600' : '400' }}
                        >
                          {u === 'celsius' ? '°C' : '°F'}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              }
            />
          </List>
        </View>

        <View style={styles.group}>
          {renderSectionLabel('Conta')}
          <List>
            <ListRow
              icon={<InfoCircle size={16} color={colors.textSecondary} />}
              iconBg={colors.surfaceSecondary}
              title="Sobre"
              subtitle="AquaMonitor"
              trailing={
                <Text variant="bodySmall" color={colors.textMuted}>
                  v1.0.0
                </Text>
              }
            />
          </List>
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
    borderRadius: radius.xs,
    alignItems: 'center',
    minWidth: 44,
  },
});
