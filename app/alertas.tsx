import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { Text } from '../src/components/ui/Text';
import { Badge } from '../src/components/ui/Badge';
import { EmptyState } from '../src/components/ui/EmptyState';
import { useTheme } from '../src/theme/ThemeContext';
import { AlertTriangle, XCircle, CheckCircle, Thermometer } from 'lucide-react-native';

type AlertItem = {
  id: number;
  aquarium: string;
  parameter: string;
  value: number;
  unit: string;
  limit: string;
  severity: 'danger' | 'warning';
  time: string;
  acknowledged: boolean;
};

const initialAlerts: AlertItem[] = [
  {
    id: 1,
    aquarium: 'Aquário Marinho',
    parameter: 'Temperatura',
    value: 25.8,
    unit: '°C',
    limit: 'limite: 25.5°C',
    severity: 'warning',
    time: 'Há 2h',
    acknowledged: false,
  },
  {
    id: 2,
    aquarium: 'Aquário Nature',
    parameter: 'Amônia',
    value: 0.4,
    unit: 'ppm',
    limit: 'máximo: 0.5 ppm',
    severity: 'warning',
    time: 'Há 1d',
    acknowledged: false,
  },
  {
    id: 3,
    aquarium: 'Aquário Nature',
    parameter: 'pH',
    value: 8.9,
    unit: '',
    limit: 'faixa: 6.5 – 8.4',
    severity: 'danger',
    time: 'Há 3d',
    acknowledged: false,
  },
];

export default function AlertasScreen() {
  const { colors, isDark } = useTheme();
  const [alerts, setAlerts] = useState(initialAlerts);

  const active = alerts.filter((a) => !a.acknowledged);
  const resolved = alerts.filter((a) => a.acknowledged);

  const acknowledge = (id: number) =>
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)));

  const renderAlert = (a: AlertItem) => {
    const color = a.severity === 'danger' ? colors.danger : colors.warning;
    const textColor =
      a.severity === 'danger'
        ? isDark
          ? colors.danger
          : colors.dangerText
        : isDark
          ? colors.warning
          : colors.warningText;

    return (
      <View
        key={a.id}
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <View style={styles.cardHeader}>
          <View
            style={[
              styles.icon,
              { backgroundColor: a.severity === 'danger' ? colors.dangerBg : colors.warningBg },
            ]}
          >
            {a.severity === 'danger' ? (
              <XCircle size={20} color={color} />
            ) : (
              <AlertTriangle size={20} color={color} />
            )}
          </View>
          <View style={styles.cardTitleBlock}>
            <Text variant="bodySmall" color={colors.textPrimary} style={{ fontWeight: '600' }}>
              {a.aquarium}
            </Text>
            <Text variant="caption" color={colors.textMuted}>
              {a.time}
            </Text>
          </View>
          {a.severity === 'danger' ? (
            <Badge variant="danger">Crítico</Badge>
          ) : (
            <Badge variant="warning">Atenção</Badge>
          )}
        </View>

        <View style={styles.paramRow}>
          <Text variant="bodySmall" color={colors.textSecondary} style={{ fontWeight: '500' }}>
            {a.parameter}
          </Text>
          <Text style={[styles.value, { color: textColor, fontFamily: 'monospace' }]}>
            {a.value}
            {a.unit}
          </Text>
        </View>
        <Text variant="caption" color={colors.textMuted}>
          {a.limit}
        </Text>

        {!a.acknowledged && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Reconhecer alerta"
            onPress={() => acknowledge(a.id)}
            style={[styles.ackBtn, { borderColor: colors.border }]}
          >
            <CheckCircle size={16} color={colors.primary} />
            <Text variant="caption" color={colors.primary} style={{ fontWeight: '600' }}>
              Reconhecer
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <Screen padding={false}>
      <TopBar title="Alertas" />

      {alerts.length === 0 ? (
        <EmptyState
          icon={<AlertTriangle size={40} color={colors.textMuted} />}
          title="Nenhum alerta"
          message="Quando um parâmetro sair da faixa ideal, os alertas aparecem aqui."
        />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={styles.section}>
            <Text variant="caption" color={colors.textMuted} style={styles.sectionLabel}>
              Ativos ({active.length})
            </Text>
            {active.length === 0 ? (
              <View style={styles.empty}>
                <Thermometer size={28} color={colors.textMuted} />
                <Text variant="bodySmall" color={colors.textMuted} style={{ marginTop: 8 }}>
                  Nenhum alerta ativo
                </Text>
              </View>
            ) : (
              active.map(renderAlert)
            )}
          </View>

          {resolved.length > 0 && (
            <View style={styles.section}>
              <Text variant="caption" color={colors.textMuted} style={styles.sectionLabel}>
                Reconhecidos ({resolved.length})
              </Text>
              {resolved.map(renderAlert)}
            </View>
          )}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontWeight: '600',
    textTransform: 'none',
    letterSpacing: 0,
    marginBottom: 8,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 8,
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitleBlock: {
    flex: 1,
  },
  paramRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  value: {
    fontSize: 18,
    fontWeight: '700',
  },
  ackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 4,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 28,
  },
});
