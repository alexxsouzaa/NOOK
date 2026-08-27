import React, { useEffect, useState } from 'react';
import { View, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/hooks/useAuth';
import { useAquariums } from '../../src/hooks/useAquariums';
import * as measurementRepo from '../../src/services/repositories/measurementRepository';
import { Screen } from '../../src/components/ui/Screen';
import { BlurredScreen } from '../../src/components/navigation/blurTarget';
import { Text } from '../../src/components/ui/Text';
import { Heading } from '../../src/components/ui/Heading';
import { Skeleton } from '../../src/components/ui/Skeleton';
import { useTheme } from '../../src/theme/ThemeContext';
import {
  User,
  Settings,
  Bell,
  BellRing,
  Sliders,
  LogOut,
  ChevronRight,
  Calendar,
} from 'lucide-react-native';

type MenuItem = {
  icon: React.ReactNode;
  label: string;
  onPress?: () => void;
  danger?: boolean;
  badge?: string;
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

export default function ProfileScreen() {
  const { colors } = useTheme();
  const { user, logout } = useAuth();
  const { data: aquariums, isLoading: loadingAquariums } = useAquariums();
  const [stats, setStats] = useState<{ measurements: number; loaded: boolean }>({
    measurements: 0,
    loaded: false,
  });
  const [lastMeasurement, setLastMeasurement] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !aquariums || aquariums.length === 0) return;
    let active = true;
    (async () => {
      let total = 0;
      let last: Date | null = null;
      for (const aq of aquariums) {
        const ms = await measurementRepo.getMeasurements(user.uid, aq.id);
        total += ms.length;
        for (const m of ms) if (!last || m.measuredAt > last) last = m.measuredAt;
      }
      if (active) {
        setStats({ measurements: total, loaded: true });
        setLastMeasurement(last ? last.toISOString() : null);
      }
    })();
    return () => {
      active = false;
    };
  }, [user, aquariums]);

  const handleLogout = () => {
    Alert.alert('Sair da conta?', 'Você precisará fazer login novamente para acessar seus dados.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => logout() },
    ]);
  };

  const accountItems: MenuItem[] = [
    {
      icon: <User size={16} color={colors.primary} />,
      label: 'Editar perfil',
      onPress: () => router.push('/editar-perfil'),
    },
    {
      icon: <Settings size={16} color={colors.textSecondary} />,
      label: 'Configurações',
      onPress: () => router.push('/configuracoes'),
    },
    {
      icon: <Sliders size={16} color={colors.success} />,
      label: 'Limites ideais',
      onPress: () => router.push('/parametros'),
    },
    {
      icon: <Bell size={16} color={colors.warning} />,
      label: 'Notificações',
      onPress: () => router.push('/notificacoes'),
    },
    {
      icon: <BellRing size={16} color={colors.danger} />,
      label: 'Alertas',
      onPress: () => router.push('/alertas'),
    },
  ];

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })
    : null;

  const statValue = (v: number) => (stats.loaded ? String(v) : '—');

  if (loadingAquariums || (aquariums && aquariums.length > 0 && !stats.loaded)) {
    return (
      <BlurredScreen>
        <Screen>
          <View style={{ gap: 12 }}>
            <Skeleton width={110} height={28} borderRadius={8} />
            <Skeleton width={72} height={72} borderRadius={36} style={{ alignSelf: 'center' }} />
            <Skeleton width="60%" height={16} borderRadius={6} style={{ alignSelf: 'center' }} />
            <Skeleton width="100%" height={80} borderRadius={12} />
            <Skeleton width="100%" height={120} borderRadius={12} />
          </View>
        </Screen>
      </BlurredScreen>
    );
  }

  return (
    <BlurredScreen>
      <Screen padding={false}>
        <View style={{ paddingHorizontal: 16 }}>
          <Heading level={2}>Perfil</Heading>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <View style={styles.header}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <User size={32} color="#FFFFFF" />
            </View>
            <Text variant="h3" color={colors.textPrimary}>
              {user?.displayName || 'Usuário'}
            </Text>
            <Text variant="bodySmall" color={colors.textSecondary}>
              {user?.email || ''}
            </Text>
            {memberSince && (
              <View style={styles.member}>
                <Calendar size={14} color={colors.textMuted} />
                <Text variant="caption" color={colors.textMuted}>
                  Membro desde {memberSince}
                </Text>
              </View>
            )}
          </View>

          <View
            style={[styles.stats, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <View style={[styles.stat, { borderRightColor: colors.border }]}>
              <Text variant="h3" color={colors.primary}>
                {aquariums?.length ?? 0}
              </Text>
              <Text variant="caption" color={colors.textMuted} style={styles.statLabel}>
                Aquários
              </Text>
            </View>
            <View style={[styles.stat, { borderRightColor: colors.border }]}>
              <Text variant="h3" color={colors.primary}>
                {statValue(stats.measurements)}
              </Text>
              <Text variant="caption" color={colors.textMuted} style={styles.statLabel}>
                Medições
              </Text>
            </View>
            <View style={styles.stat}>
              <Text variant="h3" color={colors.primary}>
                {lastMeasurement ? formatRelative(lastMeasurement) : '—'}
              </Text>
              <Text variant="caption" color={colors.textMuted} style={styles.statLabel}>
                Última
              </Text>
            </View>
          </View>

          <View style={styles.menu}>
            <Text variant="caption" color={colors.textMuted} style={styles.menuLabel}>
              Conta
            </Text>
            <View
              style={[
                styles.menuList,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {accountItems.map((item, i) => (
                <TouchableOpacity
                  key={item.label}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  onPress={item.onPress}
                  style={[
                    styles.menuItem,
                    i < accountItems.length - 1 && { borderBottomColor: colors.borderSubtle },
                  ]}
                >
                  <View style={[styles.menuIcon, { backgroundColor: colors.surfaceSecondary }]}>
                    {item.icon}
                  </View>
                  <Text variant="body" color={colors.textPrimary} style={styles.menuText}>
                    {item.label}
                  </Text>
                  {item.badge && (
                    <View style={[styles.menuBadge, { backgroundColor: colors.primary }]}>
                      <Text variant="caption" color="#FFFFFF">
                        {item.badge}
                      </Text>
                    </View>
                  )}
                  <ChevronRight size={16} color={colors.textMuted} />
                </TouchableOpacity>
              ))}
            </View>

            <Text
              variant="caption"
              color={colors.textMuted}
              style={[styles.menuLabel, { marginTop: 24 }]}
            >
              Sessão
            </Text>
            <View
              style={[
                styles.menuList,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Sair da conta"
                onPress={handleLogout}
                style={styles.menuItem}
              >
                <View style={[styles.menuIcon, { backgroundColor: colors.dangerBg }]}>
                  <LogOut size={16} color={colors.danger} />
                </View>
                <Text variant="body" color={colors.danger} style={styles.menuText}>
                  Sair da conta
                </Text>
                <ChevronRight size={16} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </Screen>
    </BlurredScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 16,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  member: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  stats: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    marginHorizontal: 16,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    padding: 14,
    borderRightWidth: 1,
    borderRightColor: 'transparent',
  },
  statLabel: {
    textTransform: 'none',
    letterSpacing: 0,
    marginTop: 2,
  },
  menu: {
    padding: 16,
  },
  menuLabel: {
    fontWeight: '600',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  menuList: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  menuIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    flex: 1,
  },
  menuBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
  },
});
