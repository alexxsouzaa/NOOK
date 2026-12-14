import React, { useEffect, useState } from 'react';
import { View, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../src/hooks/useAuth';
import { useAquariums } from '../../src/hooks/useAquariums';
import * as measurementRepo from '../../src/services/repositories/measurementRepository';
import * as limitsRepo from '../../src/services/repositories/parameterLimitsRepository';
import { getEffectiveLimits } from '../../src/services/repositories/parameterLimitsRepository';
import { evaluateAllParameters } from '../../src/utils/parameterRules';
import { Screen } from '../../src/components/ui/Screen';
import { BlurredScreen } from '../../src/components/navigation/blurTarget';
import { Text } from '../../src/components/ui/Text';
import { Skeleton } from '../../src/components/ui/Skeleton';
import { useTheme } from '../../src/theme/ThemeContext';
import { radius } from '../../src/theme';
import {
  User,
  Settings,
  Bell,
  BellRing,
  Sliders,
  Logout,
  ChevronRight,
  Calendar,
  Pen,
  Drops,
  Activity,
} from 'reicon-react-native';

type MenuItem = {
  icon: React.ReactNode;
  label: string;
  onPress?: () => void;
  danger?: boolean;
};

type Health = { estavel: number; atencao: number; critico: number; semDados: number };

function ProfileSkeleton() {
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Skeleton width={200} height={22} borderRadius={8} />
      <Skeleton width="100%" height={140} borderRadius={16} />
      <Skeleton width="100%" height={120} borderRadius={16} />
      <Skeleton width="100%" height={120} borderRadius={16} />
    </View>
  );
}

export default function ProfileScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const { data: aquariums, isLoading: loadingAquariums } = useAquariums();
  const [stats, setStats] = useState<{ measurements: number; loaded: boolean }>({
    measurements: 0,
    loaded: false,
  });
  const [health, setHealth] = useState<Health>({
    estavel: 0,
    atencao: 0,
    critico: 0,
    semDados: 0,
  });

  useEffect(() => {
    if (!user || !aquariums || aquariums.length === 0) return;
    let active = true;
    (async () => {
      let total = 0;
      let last: Date | null = null;
      const h: Health = { estavel: 0, atencao: 0, critico: 0, semDados: 0 };
      for (const aq of aquariums) {
        const ms = await measurementRepo.getMeasurements(user.uid, aq.id);
        total += ms.length;
        for (const m of ms) if (!last || m.measuredAt > last) last = m.measuredAt;
        const latest = ms[0];
        if (!latest) {
          h.semDados += 1;
          continue;
        }
        const overrides = await limitsRepo.getAquariumLimits(user.uid, aq.id);
        const statuses = evaluateAllParameters(latest, getEffectiveLimits(overrides));
        const vals = Object.values(statuses);
        if (vals.includes('critical')) h.critico += 1;
        else if (vals.includes('warning')) h.atencao += 1;
        else h.estavel += 1;
      }
      if (active) {
        setStats({ measurements: total, loaded: true });
        setHealth(h);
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
      onPress: () => router.push('/(app)/editar-perfil'),
    },
    {
      icon: <Settings size={16} color={colors.textSecondary} />,
      label: 'Configurações',
      onPress: () => router.push('/(app)/configuracoes'),
    },
    {
      icon: <Sliders size={16} color={colors.success} />,
      label: 'Limites ideais',
      onPress: () => router.push('/(app)/parametros'),
    },
    {
      icon: <Bell size={16} color={colors.warning} />,
      label: 'Notificações',
      onPress: () => router.push('/(app)/notificacoes'),
    },
    {
      icon: <BellRing size={16} color={colors.danger} />,
      label: 'Alertas',
      onPress: () => router.push('/(app)/alertas'),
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

  const totalAquariums = aquariums?.length ?? 0;
  const healthPercent = totalAquariums ? Math.round((health.estavel / totalAquariums) * 100) : 0;
  const statValue = (v: number) => (stats.loaded ? String(v) : '—');
  const heroColors = isDark
    ? (['rgba(14,165,233,0.6)', 'rgba(99,102,241,0.6)'] as const)
    : ([colors.primary, colors.accent] as const);

  const healthPills = [
    { key: 'estavel', label: 'Estável', value: health.estavel, color: colors.success },
    { key: 'atencao', label: 'Atenção', value: health.atencao, color: colors.warning },
    { key: 'critico', label: 'Crítico', value: health.critico, color: colors.danger },
    { key: 'semDados', label: 'Sem medições', value: health.semDados, color: colors.textMuted },
  ];

  if (loadingAquariums || (aquariums && aquariums.length > 0 && !stats.loaded)) {
    return (
      <BlurredScreen>
        <Screen>
          <ProfileSkeleton />
        </Screen>
      </BlurredScreen>
    );
  }

  return (
    <BlurredScreen>
      <Screen padding={false} safeArea={false}>
        <StatusBar style={scrolled ? (isDark ? 'light' : 'dark') : 'light'} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={32}
          onScroll={({ nativeEvent }) => {
            const y = nativeEvent.contentOffset.y;
            setScrolled(y > 80);
          }}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <LinearGradient
            colors={heroColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.hero, { height: 150 + insets.top, paddingTop: insets.top }]}
          >
            <View style={styles.heroHeader}>
              <Text style={styles.heroTitle}>Perfil</Text>
            </View>
            <Drops size={90} color="rgba(255,255,255,0.18)" style={styles.heroWatermark} />
          </LinearGradient>

          <View
            style={[
              styles.profileCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.avatarWrap}>
              <View style={styles.avatar}>
                <Text style={[styles.avatarText, { color: colors.primary }]}>{initials}</Text>
              </View>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Editar perfil"
                onPress={() => router.push('/(app)/editar-perfil')}
                style={[styles.avatarEdit, { backgroundColor: colors.primary }]}
              >
                <Pen size={13} color={colors.onPrimary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
              {user?.displayName || 'Usuário'}
            </Text>
            <Text style={[styles.email, { color: colors.textMuted }]} numberOfLines={1}>
              {user?.email || ''}
            </Text>
            {memberSince && (
              <View style={[styles.memberChip, { backgroundColor: colors.surfaceSecondary }]}>
                <Calendar size={13} color={colors.textMuted} />
                <Text variant="caption" color={colors.textMuted}>
                  Membro desde {memberSince}
                </Text>
              </View>
            )}

            <View style={[styles.statsRow, { borderTopColor: colors.borderSubtle }]}>
              <View style={styles.stat}>
                <Text variant="h3" color={colors.primary}>
                  {totalAquariums}
                </Text>
                <Text variant="caption" color={colors.textMuted} style={styles.statLabel}>
                  Aquários
                </Text>
              </View>
              <View style={[styles.stat, { borderLeftColor: colors.borderSubtle }]}>
                <Text variant="h3" color={colors.primary}>
                  {statValue(stats.measurements)}
                </Text>
                <Text variant="caption" color={colors.textMuted} style={styles.statLabel}>
                  Medições
                </Text>
              </View>
              <View style={[styles.stat, { borderLeftColor: colors.borderSubtle }]}>
                <Text variant="h3" color={colors.success}>
                  {totalAquariums ? `${healthPercent}%` : '—'}
                </Text>
                <Text variant="caption" color={colors.textMuted} style={styles.statLabel}>
                  Saúde
                </Text>
              </View>
            </View>
          </View>

          {totalAquariums > 0 && (
            <View
              style={[
                styles.healthCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.healthHeader}>
                <Activity size={15} color={colors.primary} />
                <Text variant="bodySmall" color={colors.textPrimary} style={{ fontWeight: '600' }}>
                  Saúde dos aquários
                </Text>
              </View>
              <View style={styles.healthPills}>
                {healthPills.map((p) => (
                  <View
                    key={p.key}
                    style={[styles.healthPill, { backgroundColor: colors.surfaceSecondary }]}
                  >
                    <View style={[styles.healthDot, { backgroundColor: p.color }]} />
                    <Text
                      variant="caption"
                      color={colors.textSecondary}
                      style={{ fontWeight: '500' }}
                    >
                      {p.label}
                    </Text>
                    <Text
                      variant="caption"
                      color={colors.textPrimary}
                      style={{ fontWeight: '700' }}
                    >
                      {p.value}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={styles.menu}>
            <Text variant="caption" color={colors.textMuted} style={styles.menuLabel}>
              Conta
            </Text>
            <View
              style={[
                styles.menuList,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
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
                  <View style={[styles.menuIcon, { backgroundColor: colors.primarySubtle }]}>
                    {item.icon}
                  </View>
                  <Text variant="body" color={colors.textPrimary} style={styles.menuText}>
                    {item.label}
                  </Text>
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
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Sair da conta"
                onPress={handleLogout}
                style={styles.menuItem}
              >
                <View style={[styles.menuIcon, { backgroundColor: colors.dangerBg }]}>
                  <Logout size={16} color={colors.danger} />
                </View>
                <Text variant="body" color={colors.danger} style={styles.menuText}>
                  Sair da conta
                </Text>
                <ChevronRight size={16} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          </View>

          <Text variant="caption" color={colors.textFaint} style={styles.footer}>
            AquaMonitor v1.0.0
          </Text>
        </ScrollView>
      </Screen>
    </BlurredScreen>
  );
}

const styles = StyleSheet.create({
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.01,
  },
  hero: {
    height: 150,
    position: 'relative',
  },
  heroWatermark: {
    position: 'absolute',
    right: -6,
    bottom: -12,
  },
  profileCard: {
    marginTop: -40,
    marginHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingBottom: 8,
    alignItems: 'center',
  },
  avatarWrap: {
    width: 72,
    height: 72,
    marginTop: -36,
    position: 'relative',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '700',
  },
  avatarEdit: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 8,
    letterSpacing: -0.01,
  },
  email: {
    fontSize: 14,
    marginTop: 2,
  },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    marginTop: 12,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 20,
    borderTopWidth: 1,
    paddingTop: 16,
    paddingBottom: 8,
    alignSelf: 'stretch',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    borderLeftWidth: 1,
    borderLeftColor: 'transparent',
  },
  statLabel: {
    textTransform: 'none',
    letterSpacing: 0,
    marginTop: 2,
  },
  healthCard: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  healthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  healthPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  healthPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  healthDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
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
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    flex: 1,
  },
  footer: {
    textAlign: 'center',
    paddingVertical: 12,
  },
});
