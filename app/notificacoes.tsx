import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { Text } from '../src/components/ui/Text';
import { Badge } from '../src/components/ui/Badge';
import { Skeleton } from '../src/components/ui/Skeleton';
import { EmptyState } from '../src/components/ui/EmptyState';
import { useTheme } from '../src/theme/ThemeContext';
import { useAquariums } from '../src/hooks/useAquariums';
import { useRealAlerts } from '../src/hooks/useRealAlerts';
import { useRotinas } from '../src/hooks/useRotinas';
import { useSettings } from '../src/hooks/useSettings';
import { useTopBarScroll } from '../src/hooks/useTopBarScroll';
import { routineLabel, frequencyLabel } from '../src/utils/routineMeta';
import { CheckCircle, AlertTriangle, InfoCircle, BellRing } from 'reicon-react-native';

type Kind = 'parametro' | 'rotina';
type Filter = 'Todas' | 'Alertas' | 'Lembretes' | 'Sistema';

type Notif = {
  key: string;
  type: Kind;
  title: string;
  desc: string;
  time: string;
  read: boolean;
};

function formatRelative(dateStr: string): string {
  const d = new Date(dateStr);
  const diffHours = Math.floor((new Date().getTime() - d.getTime()) / 3600000);
  if (diffHours < 1) return 'Agora';
  if (diffHours < 24) return `há ${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Ontem';
  return `há ${diffDays}d`;
}

function NotifSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={{ padding: 16, gap: 12 }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <View
          key={i}
          style={{
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 14,
            gap: 8,
          }}
        >
          <Skeleton width="55%" height={14} borderRadius={6} />
          <Skeleton width="80%" height={12} borderRadius={6} />
        </View>
      ))}
    </View>
  );
}

const filters: Filter[] = ['Todas', 'Alertas', 'Lembretes', 'Sistema'];

export default function NotificacoesScreen() {
  const { colors } = useTheme();
  const { data: aquariums, isLoading: loadingAquariums } = useAquariums();
  const { alerts, done } = useRealAlerts();
  const { data: routines = [] } = useRotinas();
  const { settings } = useSettings();
  const { scrolled, onScroll } = useTopBarScroll();
  const [filter, setFilter] = useState<Filter>('Todas');
  const [readKeys, setReadKeys] = useState<string[]>([]);

  // Rotinas pendentes com vencimento para hoje
  const today = new Date();
  const dueRoutines = routines.filter((r) => {
    if (r.status === 'concluida') return false;
    const d = new Date(r.nextDate);
    return (
      d.getFullYear() === today.getFullYear() &&
      d.getMonth() === today.getMonth() &&
      d.getDate() === today.getDate()
    );
  });

  const raw: Omit<Notif, 'read'>[] = [
    ...(settings.alertParams
      ? alerts.map((a) => ({
          key: `parametro:${a.aquariumId}:${a.parameter}`,
          type: 'parametro' as Kind,
          title: `${a.parameter} em alerta`,
          desc: `${a.aquarium}: ${a.value}${a.unit} (${a.limitText})`,
          time: formatRelative(a.at),
        }))
      : []),
    ...(settings.taskReminders
      ? dueRoutines.map((r) => ({
          key: `rotina:${r.id}`,
          type: 'rotina' as Kind,
          title: routineLabel(r),
          desc: `${
            (aquariums ?? []).find((a) => a.id === r.aquariumId)?.name ?? 'Aquário'
          } · ${frequencyLabel(r.frequency, r.frequencyDays)}`,
          time: 'Hoje',
        }))
      : []),
  ];

  const notifications: Notif[] = raw.map((n) => ({ ...n, read: readKeys.includes(n.key) }));

  const filterForType: Record<Kind, Filter> = { parametro: 'Alertas', rotina: 'Lembretes' };
  const visible =
    filter === 'Todas'
      ? notifications
      : notifications.filter((n) => filterForType[n.type] === filter);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markRead = (key: string) =>
    setReadKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
  const markAllRead = () => setReadKeys(raw.map((n) => n.key));

  const iconFor = (type: Kind) => {
    switch (type) {
      case 'parametro':
        return <AlertTriangle size={18} color={colors.warning} />;
      case 'rotina':
        return <BellRing size={18} color={colors.primary} />;
      default:
        return <InfoCircle size={18} color={colors.textMuted} />;
    }
  };

  if (loadingAquariums || !done) {
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar title="Notificações" scrolled={scrolled} />
        <NotifSkeleton />
      </Screen>
    );
  }

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar
        title="Notificações"
        scrolled={scrolled}
        action={
          unreadCount > 0
            ? {
                icon: <CheckCircle size={20} color={colors.primary} />,
                label: 'Marcar todas como lidas',
                onPress: markAllRead,
              }
            : undefined
        }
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

      {!aquariums || aquariums.length === 0 ? (
        <EmptyState
          icon={<BellRing size={40} color={colors.textMuted} />}
          title="Nenhum aquário cadastrado"
          message="Cadastre um aquário para receber alertas e lembretes."
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<CheckCircle size={40} color={colors.textMuted} />}
          title="Tudo em dia"
          message="Você está em dia. Alertas e lembretes aparecem aqui."
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={32}
          onScroll={onScroll}
          contentContainerStyle={styles.list}
        >
          {visible.map((n) => (
            <TouchableOpacity
              key={n.key}
              accessibilityRole="button"
              accessibilityLabel={n.title}
              onPress={() => markRead(n.key)}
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
                  { backgroundColor: n.read ? colors.surfaceSecondary : colors.primarySubtle },
                ]}
              >
                {iconFor(n.type)}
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
    minHeight: 48,
    justifyContent: 'center',
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 16,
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
