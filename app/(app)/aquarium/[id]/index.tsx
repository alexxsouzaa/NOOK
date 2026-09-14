import React from 'react';
import {
  AccessibilityInfo,
  Alert,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Skeleton } from '~/components/ui/Skeleton';
import { ErrorState } from '~/components/ui/ErrorState';
import { BioloadCard } from '~/components/ui/BioloadCard';
import { Card, CardHeader } from '~/components/ui/Card';
import { TaskListCard } from '~/components/dashboard/TaskListCard';
import type { TaskItemData } from '~/components/dashboard/TaskListCard';
import {
  AnimatedScrollView,
  AnimatedScrollViewTitleWrapper,
  HeaderComponentWrapper,
  HeaderNavBar,
} from '~/components/templates/parallax-header/';
import { useAquarium } from '~/hooks/useAquariums';
import { useMeasurements } from '~/hooks/useMeasurements';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { useRotinas } from '~/hooks/useRotinas';
import { formatLiter } from '~/utils/aquariumCapacity';
import { evaluateAllParameters } from '~/utils/parameterRules';
import {
  routineLabel,
  routineCategory,
  CATEGORY_ICONS,
  formatDate as formatRoutineDate,
  isCriticalRoutine,
} from '~/utils/routineMeta';
import { AquariumType } from '~/types/aquarium';
import type { Measurement, ParameterLimits } from '~/types/measurement';
import { useTheme } from '~/theme/ThemeContext';
import type { ColorTheme } from '~/theme/colors';
import {
  ArrowLeft,
  MoreH,
  Pen,
  Drops,
  Leaf,
  Ruler,
  Droplet,
  Calendar3,
  Layers,
  Flask,
  Thermometer,
  Image as ImageIcon,
  Setting2,
} from 'reicon-react-native';

const TYPE_LABEL: Record<AquariumType, string> = {
  freshwater: 'Água doce',
  saltwater: 'Marinho',
  brackish: 'Salobra',
  paludarium: 'Paludário',
  riparium: 'Ripário',
  vivarium: 'Vivário',
};

const ROWS = [1, 2, 3, 4, 5];

const COVER_PLACEHOLDER = '#131315';
const COVER_PLACEHOLDER_ICON = '#76767E';

const PARAM_KEYS = [
  'temperature',
  'ph',
  'ammonia',
  'nitrite',
  'nitrate',
  'kh',
  'gh',
  'tds',
] as const;

function healthMeta(colors: ColorTheme): Record<string, { label: string; color: string }> {
  return {
    estavel: { label: 'Estável', color: colors.success },
    atencao: { label: 'Atenção', color: colors.warning },
    critico: { label: 'Crítico', color: colors.danger },
    sem_dados: { label: 'Sem medições', color: colors.textMuted },
  };
}

function evaluateOverall(measurement: Measurement | null, limits: Record<string, ParameterLimits>) {
  if (!measurement) return 'sem_dados';
  const statuses = evaluateAllParameters(measurement, limits);
  const values = Object.values(statuses);
  if (values.includes('critical')) return 'critico';
  if (values.includes('warning')) return 'atencao';
  return 'estavel';
}

function formatDate(date?: Date): string {
  if (!date) return '—';
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatCm(n: number): string {
  return String(Math.round(n * 10) / 10);
}

/** Indicação de vencimento de uma rotina ("Hoje", "Amanhã", "Em Xd", "Xd atrasado"). */
function routineDue(
  nextDate: string,
  critical: boolean,
  colors: ColorTheme
): { text: string; color: string } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(nextDate);
  const diffDays = Math.ceil((d.getTime() - today.getTime()) / 86400000);
  if (diffDays < 0)
    return {
      text: `${Math.abs(diffDays)}d atrasado`,
      color: critical ? colors.danger : colors.warning,
    };
  if (diffDays === 0) return { text: 'Hoje', color: colors.warning };
  if (diffDays === 1) return { text: 'Amanhã', color: colors.textSecondary };
  return { text: `Em ${diffDays}d`, color: colors.textMuted };
}

export default function AquariumDetailScreen(): React.ReactNode {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const [reduceMotionEnabled, setReduceMotionEnabled] = React.useState(false);
  const { data: aquarium, isLoading, error, refetch } = useAquarium(id || '');
  const { data: measurements } = useMeasurements(id!, 1);
  const effectiveLimits = useEffectiveLimits(id!);

  const latest = measurements?.[0] ?? null;
  const health = healthMeta(colors)[evaluateOverall(latest, effectiveLimits)];
  const measuredParams = latest ? PARAM_KEYS.filter((k) => latest[k] != null).length : 0;
  const temperature = latest?.temperature != null ? `${latest.temperature.toFixed(1)}°C` : '—';

  const styles = React.useMemo(() => createStyles(colors), [colors]);

  // Próximas tarefas: rotinas pendentes deste aquário, mais próximas primeiro.
  const { data: routines = [] } = useRotinas();
  const pendingRoutines = routines
    .filter((r) => r.aquariumId === id && r.status === 'pendente')
    .sort((a, b) => new Date(a.nextDate).getTime() - new Date(b.nextDate).getTime());
  const upcoming = pendingRoutines.slice(0, 3);
  const hasMore = pendingRoutines.length > 3;

  const upcomingTasks: TaskItemData[] = upcoming.map((r) => {
    const CatIcon = CATEGORY_ICONS[routineCategory(r.type)];
    const due = routineDue(r.nextDate, isCriticalRoutine(r.type), colors);
    return {
      id: r.id,
      title: routineLabel(r),
      subtitle: (
        <Text style={[styles.taskDue, { color: due.color }]}>
          {formatRoutineDate(r.nextDate)} · {due.text}
        </Text>
      ),
      icon: <CatIcon size={18} color={colors.primary} />,
      iconBg: colors.primarySubtle,
      onPress: () => router.push(`/rotina?id=${r.id}`),
    };
  });

  React.useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReduceMotionEnabled(enabled);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const characteristics: { icon: React.ReactNode; label: string; value: string }[] = [];
  if (aquarium) {
    const dims = aquarium.dimensions;
    if (dims)
      characteristics.push({
        icon: <Ruler size={16} color={colors.textMuted} />,
        label: 'Dimensões',
        value: `${formatCm(dims.length)} × ${formatCm(dims.width)} × ${formatCm(dims.height)} cm`,
      });
    if (aquarium.usableVolume != null)
      characteristics.push({
        icon: <Droplet size={16} color={colors.textMuted} />,
        label: 'Volume útil',
        value: `${formatLiter(aquarium.usableVolume)} L`,
      });
    if (aquarium.setupDate)
      characteristics.push({
        icon: <Calendar3 size={16} color={colors.textMuted} />,
        label: 'Montado em',
        value: formatDate(aquarium.setupDate),
      });
    if (aquarium.substrate)
      characteristics.push({
        icon: <Layers size={16} color={colors.textMuted} />,
        label: 'Substrato',
        value: aquarium.substrate,
      });
    if (aquarium.temperatureTarget != null)
      characteristics.push({
        icon: <Thermometer size={16} color={colors.textMuted} />,
        label: 'Temperatura alvo',
        value: `${aquarium.temperatureTarget}°C`,
      });
    const targetParams = [
      aquarium.phTarget != null ? `pH ${aquarium.phTarget}` : null,
      aquarium.khTarget != null ? `KH ${aquarium.khTarget}` : null,
      aquarium.ghTarget != null ? `GH ${aquarium.ghTarget}` : null,
    ].filter((v): v is string => v != null);
    if (targetParams.length > 0)
      characteristics.push({
        icon: <Flask size={16} color={colors.textMuted} />,
        label: 'Parâmetros alvo',
        value: targetParams.join(' · '),
      });
  }

  const headerImage = aquarium?.photo ? { uri: aquarium.photo } : null;

  const overlayColors: [string, string, string] = isDark
    ? ['transparent', 'rgba(8, 8, 8, 0.1)', 'rgba(8, 8, 8)']
    : ['transparent', 'rgba(255, 255, 255, 0.06)', 'rgb(243, 243, 243)'];

  const openMoreOptions = () => {
    if (!id) return;
    Alert.alert('Ações do aquário', undefined, [
      { text: 'Editar aquário', onPress: () => router.push(`/aquario/${id}/editar`) },
      { text: 'Ver manutenções', onPress: () => router.push(`/(app)/aquarium/${id}/maintenance`) },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />
      <Stack.Screen options={{ headerShown: false }} />

      <AnimatedScrollView
        showsVerticalScrollIndicator={false}
        topBarHeight={100}
        disableScale={reduceMotionEnabled}
        renderOveralComponent={() => (
          <AnimatedScrollViewTitleWrapper>
            <></>
          </AnimatedScrollViewTitleWrapper>
        )}
        renderHeaderComponent={() => (
          <HeaderComponentWrapper useGradient={false}>
            {headerImage ? (
              <Image
                source={headerImage}
                style={styles.cover}
                accessible
                accessibilityLabel={aquarium ? `Foto de ${aquarium.name}` : 'Foto do aquário'}
              />
            ) : (
              <View style={[styles.cover, styles.coverEmpty]}>
                <ImageIcon size={64} color={COVER_PLACEHOLDER_ICON} />
              </View>
            )}
            <LinearGradient
              colors={overlayColors}
              locations={[0, 0.7, 1]}
              style={styles.coverOverlay}
            />
          </HeaderComponentWrapper>
        )}
      >
        {isLoading ? (
          <View style={styles.content}>
            <View style={styles.meta}>
              <Skeleton width="55%" height={20} borderRadius={4} />
              <Skeleton width="32%" height={12} borderRadius={4} />
            </View>
            <View style={styles.actions}>
              <Skeleton height={36} borderRadius={8} style={styles.pillPrimary} />
              <Skeleton width={36} height={36} borderRadius={18} />
              <Skeleton width={36} height={36} borderRadius={18} />
            </View>
            <Card>
              <CardHeader style={styles.infoCardHeader}>
                <Skeleton width="26%" height={11} borderRadius={4} />
              </CardHeader>
              {ROWS.slice(0, 3).map((row, i) => (
                <View key={row} style={[styles.row, i > 0 && styles.rowBorder]}>
                  <View style={styles.rowIcon}>
                    <Skeleton width={16} height={16} borderRadius={8} />
                  </View>
                  <View style={styles.rowLines}>
                    <Skeleton width="58%" height={13} borderRadius={4} />
                    <Skeleton width="34%" height={11} borderRadius={4} />
                  </View>
                </View>
              ))}
            </Card>
            <Card>
              <CardHeader style={styles.infoCardHeader}>
                <Skeleton width="26%" height={11} borderRadius={4} />
              </CardHeader>
              {ROWS.slice(0, 3).map((row, i) => (
                <View key={row} style={[styles.row, i > 0 && styles.rowBorder]}>
                  <View style={styles.rowIcon}>
                    <Skeleton width={16} height={16} borderRadius={8} />
                  </View>
                  <View style={styles.rowLines}>
                    <Skeleton width="58%" height={13} borderRadius={4} />
                    <Skeleton width="34%" height={11} borderRadius={4} />
                  </View>
                </View>
              ))}
            </Card>
            <Card>
              <CardHeader style={styles.infoCardHeader}>
                <Skeleton width="26%" height={11} borderRadius={4} />
              </CardHeader>
              {ROWS.slice(0, 3).map((row, i) => (
                <View key={row} style={[styles.row, i > 0 && styles.rowBorder]}>
                  <View style={styles.rowIcon}>
                    <Skeleton width={16} height={16} borderRadius={8} />
                  </View>
                  <View style={styles.rowLines}>
                    <Skeleton width="58%" height={13} borderRadius={4} />
                    <Skeleton width="34%" height={11} borderRadius={4} />
                  </View>
                </View>
              ))}
            </Card>
            <View style={styles.cards}>
              {ROWS.slice(0, 3).map((c) => (
                <Skeleton key={c} height={84} borderRadius={16} style={styles.card} />
              ))}
            </View>
            <Skeleton height={150} borderRadius={12} />
          </View>
        ) : !aquarium || error ? (
          <View style={styles.content}>
            <ErrorState message="Erro ao carregar aquário." onRetry={refetch} />
          </View>
        ) : (
          <View style={styles.content}>
            <View style={styles.meta}>
              <Text style={styles.title} numberOfLines={2}>
                {aquarium.name}
              </Text>
              <Text style={styles.subtitle}>
                {TYPE_LABEL[aquarium.type]} · {formatLiter(aquarium.volume)} L
              </Text>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Nova medição"
                onPress={() => router.push(`/(app)/aquarium/${id}/measurements`)}
                style={styles.pillPrimary}
              >
                <Text style={styles.pillText}>Nova medição</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Editar aquário"
                hitSlop={8}
                onPress={() => router.push(`/aquario/${id}/editar`)}
                style={styles.circle}
              >
                <Pen size={18} color={colors.textPrimary} />
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Ver manutenções"
                hitSlop={8}
                onPress={() => router.push(`/(app)/aquarium/${id}/maintenance`)}
                style={styles.circle}
              >
                <Setting2 size={18} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <Card>
              <CardHeader style={styles.infoCardHeader}>
                <Text style={styles.sectionLabel}>Informações</Text>
              </CardHeader>
              {characteristics.length === 0 ? (
                <Text style={styles.emptyText}>Nenhuma característica cadastrada.</Text>
              ) : (
                characteristics.map((c, i) => (
                  <View key={c.label} style={[styles.row, i > 0 && styles.rowBorder]}>
                    <View style={styles.rowIcon}>{c.icon}</View>
                    <View style={styles.rowLines}>
                      <Text style={styles.valueText}>{c.value}</Text>
                      <Text style={styles.labelCaption}>{c.label}</Text>
                    </View>
                  </View>
                ))
              )}
            </Card>

            <Card>
              <CardHeader style={styles.infoCardHeader}>
                <View style={styles.sectionTitleRow}>
                  <Text style={styles.sectionLabel}>Fauna</Text>
                  {aquarium.fauna && aquarium.fauna.length > 0 ? (
                    <View style={styles.countBadge}>
                      <Text style={styles.countBadgeText}>{aquarium.fauna.length}</Text>
                    </View>
                  ) : null}
                </View>
              </CardHeader>
              {aquarium.fauna && aquarium.fauna.length > 0 ? (
                aquarium.fauna.map((f, i) => (
                  <View key={i} style={[styles.row, i > 0 && styles.rowBorder]}>
                    <View style={styles.rowIcon}>
                      <Drops size={16} color={colors.textMuted} />
                    </View>
                    <View style={styles.rowLines}>
                      <Text style={styles.rowTitle}>{f.species}</Text>
                      {f.notes ? <Text style={styles.rowSubtitle}>{f.notes}</Text> : null}
                    </View>
                    <Text style={styles.rowTrailing}>{f.quantity}×</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyText}>Nenhum animal cadastrado ainda.</Text>
              )}
            </Card>

            <Card>
              <CardHeader style={styles.infoCardHeader}>
                <View style={styles.sectionTitleRow}>
                  <Text style={styles.sectionLabel}>Flora</Text>
                  {aquarium.flora && aquarium.flora.length > 0 ? (
                    <View style={styles.countBadge}>
                      <Text style={styles.countBadgeText}>{aquarium.flora.length}</Text>
                    </View>
                  ) : null}
                </View>
              </CardHeader>
              {aquarium.flora && aquarium.flora.length > 0 ? (
                aquarium.flora.map((f, i) => (
                  <View key={i} style={[styles.row, i > 0 && styles.rowBorder]}>
                    <View style={styles.rowIcon}>
                      <Leaf size={16} color={colors.textMuted} />
                    </View>
                    <View style={styles.rowLines}>
                      <Text style={styles.rowTitle}>{f.plant}</Text>
                      {f.notes ? <Text style={styles.rowSubtitle}>{f.notes}</Text> : null}
                    </View>
                    <Text style={styles.rowTrailing}>{f.quantity}×</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyText}>Nenhuma planta cadastrada ainda.</Text>
              )}
            </Card>

            <View style={styles.cards}>
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Saúde</Text>
                <View style={styles.cardHealthRow}>
                  <View style={[styles.cardDot, { backgroundColor: health.color }]} />
                  <Text
                    style={[styles.cardHealthValue, { color: health.color }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.7}
                  >
                    {health.label}
                  </Text>
                </View>
              </View>
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Parâmetros</Text>
                <Text style={styles.cardValue}>{measuredParams}</Text>
                <Text style={styles.cardHint}>medidos</Text>
              </View>
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Temperatura</Text>
                <Text style={styles.cardValue}>{temperature}</Text>
              </View>
            </View>

            <TaskListCard
              title="Próximas tarefas"
              tasks={upcomingTasks}
              actionLabel={hasMore ? 'Ver todas' : undefined}
              onPressAction={hasMore ? () => router.push('/(app)/rotinas') : undefined}
              emptyLabel="Nenhuma tarefa pendente."
            />

            <View style={{ marginBottom: insets.bottom + 32 }}>
              <BioloadCard
                volumeLiters={aquarium.volume}
                fauna={aquarium.fauna ?? []}
                type={aquarium.type}
              />
            </View>
          </View>
        )}
      </AnimatedScrollView>

      <HeaderNavBar
        headerHeight={100}
        intensity={50}
        tint={isDark ? 'systemUltraThinMaterialDark' : 'systemUltraThinMaterialLight'}
      >
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          hitSlop={12}
          onPress={() => router.back()}
        >
          <ArrowLeft size={18} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.topNavTitle} numberOfLines={1}>
          {aquarium?.name ?? ''}
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Mais opções"
          hitSlop={12}
          onPress={openMoreOptions}
        >
          <MoreH size={18} color={colors.textPrimary} />
        </TouchableOpacity>
      </HeaderNavBar>
    </View>
  );
}

function createStyles(colors: ColorTheme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    topNavTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: '600',
    },
    cover: {
      width: '100%',
      height: 400,
    },
    coverEmpty: {
      backgroundColor: COVER_PLACEHOLDER,
      alignItems: 'center',
      justifyContent: 'center',
    },
    coverOverlay: {
      position: 'absolute',
      top: 0,
      width: '100%',
      height: 400,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 24,
      fontWeight: '900',
      letterSpacing: -0.4,
      lineHeight: 28,
    },
    content: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 24,
      paddingBottom: 0,
      gap: 24,
    },
    meta: {
      gap: 6,
    },
    subtitle: {
      color: colors.textMuted,
      fontSize: 14,
      fontWeight: '500',
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    pillPrimary: {
      height: 36,
      borderRadius: 24,
      backgroundColor: colors.primary,
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pillText: {
      color: colors.onPrimary,
      fontSize: 14,
      fontWeight: '600',
    },
    circle: {
      width: 36,
      height: 36,
      borderRadius: 24,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    infoCardHeader: {
      marginBottom: 8,
    },
    sectionTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    sectionLabel: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: '600',
      letterSpacing: 0.6,
      textTransform: 'uppercase',
    },
    countBadge: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: 6,
      paddingHorizontal: 7,
      paddingVertical: 2,
    },
    countBadgeText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
    },
    rowBorder: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    rowIcon: {
      width: 20,
      alignItems: 'center',
    },
    rowLines: {
      flex: 1,
      gap: 3,
    },
    rowTitle: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 20,
    },
    valueText: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 20,
      fontVariant: ['tabular-nums'],
    },
    labelCaption: {
      color: colors.textMuted,
      fontSize: 13,
      lineHeight: 20,
    },
    rowSubtitle: {
      color: colors.textMuted,
      fontSize: 13,
      lineHeight: 20,
    },
    rowTrailing: {
      color: colors.textMuted,
      fontSize: 13,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    taskDue: {
      fontSize: 12,
      lineHeight: 16,
    },
    emptyText: {
      color: colors.textMuted,
      fontSize: 13,
      lineHeight: 20,
      paddingVertical: 12,
    },
    cards: {
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: 12,
    },
    card: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 14,
      paddingVertical: 14,
      gap: 8,
    },
    cardLabel: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: '600',
      letterSpacing: 0.6,
      textTransform: 'uppercase',
    },
    cardHealthRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    cardDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    cardHealthValue: {
      flex: 1,
      fontSize: 16,
      fontWeight: '700',
    },
    cardValue: {
      color: colors.textPrimary,
      fontSize: 22,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    cardHint: {
      color: colors.textMuted,
      fontSize: 12,
    },
  });
}
