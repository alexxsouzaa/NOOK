import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { Text } from '../src/components/ui/Text';
import { Badge } from '../src/components/ui/Badge';
import { EmptyState } from '../src/components/ui/EmptyState';
import { useTheme } from '../src/theme/ThemeContext';
import { CheckCheck, AlertTriangle, Info, CheckCircle, BellRing } from 'lucide-react-native';

type NotificationItem = {
  id: number;
  type: 'parametro' | 'rotina' | 'manutencao' | 'sistema';
  title: string;
  desc: string;
  time: string;
  read: boolean;
};

type Filter = 'Todas' | 'Alertas' | 'Lembretes' | 'Sistema';

const initialNotifications: NotificationItem[] = [
  {
    id: 1,
    type: 'parametro',
    title: 'Temperatura acima do limite',
    desc: 'Aquário Marinho: 25.8°C (limite: 25.5°C)',
    time: 'Há 2h',
    read: false,
  },
  {
    id: 2,
    type: 'rotina',
    title: 'Troca de água prevista para hoje',
    desc: 'Aquário Nature',
    time: 'Há 4h',
    read: false,
  },
  {
    id: 3,
    type: 'manutencao',
    title: 'Filtro precisa de limpeza',
    desc: 'Última limpeza: há 14 dias',
    time: 'Ontem',
    read: true,
  },
  {
    id: 4,
    type: 'sistema',
    title: 'Dados sincronizados',
    desc: 'Todas as medições foram salvas',
    time: 'Ontem',
    read: true,
  },
];

const filters: Filter[] = ['Todas', 'Alertas', 'Lembretes', 'Sistema'];

const filterForType = {
  parametro: 'Alertas',
  manutencao: 'Alertas',
  rotina: 'Lembretes',
  sistema: 'Sistema',
} as const;

export default function NotificacoesScreen() {
  const { colors } = useTheme();
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState<Filter>('Todas');

  const visible =
    filter === 'Todas'
      ? notifications
      : notifications.filter((n) => filterForType[n.type] === filter);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markRead = (id: number) =>
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

  const markAllRead = () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

  const iconFor = (type: NotificationItem['type'], unread: boolean) => {
    const color = unread ? colors.primary : colors.textMuted;
    switch (type) {
      case 'parametro':
        return <AlertTriangle size={18} color={colors.warning} />;
      case 'rotina':
        return <BellRing size={18} color={colors.primary} />;
      case 'manutencao':
        return <AlertTriangle size={18} color={colors.warning} />;
      case 'sistema':
        return <CheckCircle size={18} color={colors.success} />;
      default:
        return <Info size={18} color={color} />;
    }
  };

  return (
    <Screen padding={false}>
      <TopBar
        title="Notificações"
        action={{
          icon: <CheckCheck size={20} color={colors.primary} />,
          label: 'Marcar todas como lidas',
          onPress: markAllRead,
        }}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            accessibilityRole="button"
            accessibilityLabel={`Filtrar por ${f}`}
            accessibilityState={{ selected: filter === f }}
            style={[
              styles.chip,
              { borderColor: colors.border, backgroundColor: colors.surface },
              filter === f && {
                backgroundColor: colors.primaryDark,
                borderColor: colors.primaryDark,
              },
            ]}
            onPress={() => setFilter(f)}
          >
            <Text variant="caption" color={filter === f ? '#FFFFFF' : colors.textSecondary}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {visible.length === 0 ? (
        <EmptyState
          icon={<BellRing size={40} color={colors.textMuted} />}
          title="Nenhuma notificação"
          message="Você está em dia. Alertas e lembretes aparecem aqui."
        />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
          {visible.map((n) => (
            <TouchableOpacity
              key={n.id}
              accessibilityRole="button"
              accessibilityLabel={n.title}
              onPress={() => markRead(n.id)}
              style={[
                styles.item,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
                !n.read && { borderLeftWidth: 3, borderLeftColor: colors.primary },
              ]}
            >
              <View
                style={[
                  styles.itemIcon,
                  {
                    backgroundColor: n.read ? colors.surfaceSecondary : colors.primarySubtle,
                  },
                ]}
              >
                {iconFor(n.type, !n.read)}
              </View>
              <View style={styles.itemContent}>
                <Text variant="bodySmall" color={colors.textPrimary} style={{ fontWeight: '600' }}>
                  {n.title}
                </Text>
                <Text variant="caption" color={colors.textSecondary}>
                  {n.desc}
                </Text>
                <Text variant="caption" color={colors.textMuted} style={{ marginTop: 4 }}>
                  {n.time}
                </Text>
              </View>
              {!n.read && <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />}
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {unreadCount > 0 && (
        <View style={styles.footer}>
          <Badge variant="default">
            {unreadCount} não lida{unreadCount > 1 ? 's' : ''}
          </Badge>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexGrow: 0,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
    marginRight: 8,
    minHeight: 40,
    justifyContent: 'center',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  itemIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  itemContent: {
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    flexShrink: 0,
  },
  footer: {
    padding: 16,
    alignItems: 'center',
  },
});
