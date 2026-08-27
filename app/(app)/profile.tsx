import React, { useEffect, useState } from 'react';
import { View, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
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
  Pencil,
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
  const { colors, isDark } = useTheme();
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

  const initials = (user?.displayName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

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
          <LinearGradient
            colors={
              isDark
                ? (['rgba(14,165,233,0.55)', 'rgba(99,102,241,0.55)'] as const)
                : ([colors.primary, colors.accent] as const)
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.hero}
          >
            <View style={styles.heroContent}>
              <View style={styles.avatarWrap}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials}</Text>
                </View>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Editar perfil"
                  onPress={() => router.push('/editar-perfil')}
                  style={styles.avatarEdit}
                >
                  <Pencil size={12} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
              <Text style={styles.heroName} numberOfLines={1}>
                {user?.displayName || 'Usuário'}
              </Text>
              <Text style={styles.heroEmail} numberOfLines={1}>
                {user?.email || ''}
              </Text>
              {memberSince && (
                <View style={styles.memberChip}>
                  <Calendar size={13} color="#FFFFFF" />
                  <Text style={styles.memberText}>Membro desde {memberSince}</Text>
                </View>
              )}
            </View>
          </LinearGradient>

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
  hero: {
    height: 210,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroContent: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  avatarWrap: {
    width: 88,
    height: 88,
    marginBottom: 12,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '700',
  },
  avatarEdit: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroName: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.01,
  },
  heroEmail: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    marginTop: 2,
  },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0,0,0,0.28)',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 999,
    marginTop: 12,
  },
  memberText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  stats: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    marginHorizontal: 16,
    marginTop: 16,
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
