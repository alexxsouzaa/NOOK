import React, { useMemo, useRef } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Image as RNImage,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen } from '~/components/ui/Screen';
import { Text } from '~/components/ui/Text';
import { TopBar } from '~/components/ui/TopBar';
import { Fab } from '~/components/ui/Fab';
import { EmptyState } from '~/components/ui/EmptyState';
import { Skeleton } from '~/components/ui/Skeleton';
import { ErrorState } from '~/components/ui/ErrorState';
import { Badge } from '~/components/ui/Badge';
import type { BadgeVariant } from '~/components/ui/Badge';
import { StatusBadge } from '~/components/ui/StatusBadge';
import { List, ListRow } from '~/components/ui/List';
import { useTheme } from '~/theme/ThemeContext';
import { radius, spacing, motion } from '~/theme';
import { useAquarium } from '~/hooks/useAquariums';
import { useMeasurements } from '~/hooks/useMeasurements';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { evaluateAllParameters } from '~/utils/parameterRules';
import { AquariumType } from '~/types/aquarium';
import { Measurement, ParameterLimits, ParameterStatus } from '~/types/measurement';
import {
  Pen,
  ArrowLeft2,
  Drops,
  Leaf,
  Ruler,
  Calendar3,
  Droplet,
  Layers,
  Flask,
  Thermometer,
  TestTube,
  Image,
} from 'reicon-react-native';
import { formatLiter } from '~/utils/aquariumCapacity';

/** Chaves numéricas da medição exibidas na seção Parâmetros. */
type NumericMeasurementKey =
  'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh' | 'gh' | 'tds';

const TYPE_LABEL: Record<AquariumType, string> = {
  freshwater: 'Água doce',
  saltwater: 'Marinho',
  brackish: 'Salobra',
  paludarium: 'Paludário',
  riparium: 'Ripário',
  vivarium: 'Vivário',
};

/** Altura máxima da área de foto no topo (cheia, atrás da barra de status). */
const HERO_HEIGHT = 340;
/** Altura mínima da foto — o painel nunca cobre totalmente a imagem ao expandir. */
const COLLAPSED_HERO = 120;
/** Distância de scroll em que o colapso da foto termina. Quanto
 *  o painel para de crescer e só o conteúdo interno continua rolando. */
export const COLLAPSE_EXTENT = HERO_HEIGHT - COLLAPSED_HERO;
/** Sobreposição do painel sobre a foto (iguais ao raio superior do painel). */
const HERO_OVERLAP = radius.xl;
const PANEL_RADIUS = radius.xl;

function formatDate(date?: Date): string {
  if (!date) return '—';
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatCm(n: number): string {
  return String(Math.round(n * 10) / 10);
}

function statusMeta(status: string): { label: string; tone: BadgeVariant } {
  switch (status) {
    case 'estavel':
      return { label: 'Estável', tone: 'success' };
    case 'atencao':
      return { label: 'Atenção', tone: 'warning' };
    case 'critico':
      return { label: 'Crítico', tone: 'danger' };
    default:
      return { label: 'Sem medições', tone: 'neutral' };
  }
}

function evaluateOverall(measurement: Measurement | null, limits: Record<string, ParameterLimits>) {
  if (!measurement) return 'sem_dados';
  const statuses = evaluateAllParameters(measurement, limits);
  const values = Object.values(statuses);
  if (values.includes('critical')) return 'critico';
  if (values.includes('warning')) return 'atencao';
  return 'estavel';
}

function DetailSkeleton() {
  const { colors } = useTheme();
  return (
    <Screen padding={false} safeArea={false}>
      <View style={[styles.hero, { backgroundColor: colors.primarySubtle, height: HERO_HEIGHT }]} />
      <ScrollView
        style={styles.skeletonScroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.panel, { backgroundColor: colors.surface }]}>
          <Skeleton width="55%" height={22} borderRadius={6} />
          <Skeleton width="40%" height={14} borderRadius={6} style={{ marginTop: spacing[2] }} />
          <View style={[styles.divider, { borderTopColor: colors.borderSubtle }]} />
          <View style={styles.group}>
            <Skeleton width="35%" height={16} borderRadius={6} />
            <Skeleton width="100%" height={14} borderRadius={6} style={{ marginTop: spacing[3] }} />
            <Skeleton width="60%" height={14} borderRadius={6} style={{ marginTop: spacing[2] }} />
          </View>
          <View style={styles.group}>
            <Skeleton width="35%" height={16} borderRadius={6} />
            <Skeleton height={56} borderRadius={radius.sm} style={{ marginTop: spacing[2] }} />
            <Skeleton height={56} borderRadius={radius.sm} style={{ marginTop: spacing[2] }} />
            <Skeleton height={56} borderRadius={radius.sm} style={{ marginTop: spacing[2] }} />
          </View>
        </View>
      </ScrollView>
      <TopBar title="" style={styles.topBar} />
    </Screen>
  );
}

export default function AquariumDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { data: aquarium, isLoading, error, refetch } = useAquarium(id || '');
  const { data: measurements } = useMeasurements(id!, 5);
  const effectiveLimits = useEffectiveLimits(id!);
  const scrollY = useMemo(() => new Animated.Value(0), []);
  const topBarProgress = useMemo(() => new Animated.Value(1), []);
  const scrollRef = useRef<ScrollView | null>(null);
  const lastOffset = useRef(0);
  const topBarHidden = useRef(false);

  const heroHeight = scrollY.interpolate({
    inputRange: [0, COLLAPSE_EXTENT],
    outputRange: [HERO_HEIGHT, COLLAPSED_HERO],
    extrapolate: 'clamp',
  });

  const topBarTranslate = topBarProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-120, 0],
    extrapolate: 'clamp',
  });

  const topBarOpacity = topBarProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    scrollY.setValue(y);
    const goingDown = y > lastOffset.current + 2;
    const goingUp = lastOffset.current - y > 2;
    lastOffset.current = y;
    if (goingDown && !topBarHidden.current) {
      topBarHidden.current = true;
      Animated.timing(topBarProgress, {
        toValue: 0,
        duration: motion.duration.normal,
        easing: motion.easing.exit,
        useNativeDriver: true,
      }).start();
    } else if (goingUp && topBarHidden.current) {
      topBarHidden.current = false;
      Animated.timing(topBarProgress, {
        toValue: 1,
        duration: motion.duration.normal,
        easing: motion.easing.standard,
        useNativeDriver: true,
      }).start();
    }
  };

  /** Efeito "ímã": ao soltar o scroll, se estiver na zona de abertura
   *  (< metade do colapso), gruda de volta no topo (imagem cheia). */
  const snapPanel = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    if (y < COLLAPSE_EXTENT * 0.5) {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  };

  if (isLoading) {
    return <DetailSkeleton />;
  }
  if (!aquarium || error) {
    return <ErrorState message="Erro ao carregar aquário." onRetry={refetch} />;
  }

  const latest = measurements?.[0] ?? null;
  const overall = evaluateOverall(latest, effectiveLimits);
  const meta = statusMeta(overall);

  const dims = aquarium.dimensions;
  const volumeTotal = formatLiter(aquarium.volume);

  const characteristics: { icon: React.ReactNode; label: string; value: string }[] = [];
  if (dims)
    characteristics.push({
      icon: <Ruler size={16} color={colors.textSecondary} />,
      label: 'Dimensões',
      value: `${formatCm(dims.length)} × ${formatCm(dims.width)} × ${formatCm(dims.height)} cm`,
    });
  if (aquarium.usableVolume != null)
    characteristics.push({
      icon: <Droplet size={16} color={colors.textSecondary} />,
      label: 'Volume útil',
      value: `${formatLiter(aquarium.usableVolume)} L`,
    });
  if (aquarium.setupDate)
    characteristics.push({
      icon: <Calendar3 size={16} color={colors.textSecondary} />,
      label: 'Montado em',
      value: formatDate(aquarium.setupDate),
    });
  if (aquarium.substrate)
    characteristics.push({
      icon: <Layers size={16} color={colors.textSecondary} />,
      label: 'Substrato',
      value: aquarium.substrate,
    });
  if (aquarium.temperatureTarget != null)
    characteristics.push({
      icon: <Thermometer size={16} color={colors.textSecondary} />,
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
      icon: <Flask size={16} color={colors.textSecondary} />,
      label: 'Parâmetros alvo',
      value: targetParams.join(' · '),
    });

  const equipItems: { name: string; icon: React.ReactNode }[] = [];
  if (aquarium.co2)
    equipItems.push({ name: 'CO₂', icon: <Drops size={16} color={colors.primary} /> });
  if (aquarium.heater)
    equipItems.push({ name: 'Aquecedor', icon: <Thermometer size={16} color={colors.primary} /> });
  if (aquarium.filtration)
    equipItems.push({
      name: aquarium.filtration,
      icon: <Drops size={16} color={colors.primary} />,
    });
  if (aquarium.lighting)
    equipItems.push({ name: aquarium.lighting, icon: <Drops size={16} color={colors.primary} /> });

  // Parâmetros — última medição do aquário, mesmos itens de lista das demais seções.
  const params: {
    key: string;
    label: string;
    value: string;
    status: ParameterStatus;
    icon: React.ReactNode;
  }[] = [];
  const paramMeta: Record<
    string,
    { label: string; unit: string; Icon: typeof Thermometer; key: NumericMeasurementKey }
  > = {
    temperature: { key: 'temperature', label: 'Temperatura', unit: '°C', Icon: Thermometer },
    ph: { key: 'ph', label: 'pH', unit: '', Icon: Flask },
    ammonia: { key: 'ammonia', label: 'Amônia', unit: 'ppm', Icon: Drops },
    nitrite: { key: 'nitrite', label: 'Nitrito', unit: 'ppm', Icon: Drops },
    nitrate: { key: 'nitrate', label: 'Nitrato', unit: 'ppm', Icon: Drops },
    kh: { key: 'kh', label: 'KH', unit: 'dKH', Icon: TestTube },
    gh: { key: 'gh', label: 'GH', unit: 'dGH', Icon: TestTube },
    tds: { key: 'tds', label: 'TDS', unit: 'ppm', Icon: Drops },
  };
  if (latest) {
    const statuses = evaluateAllParameters(latest, effectiveLimits);
    for (const meta of Object.values(paramMeta)) {
      const value = latest[meta.key];
      if (value === undefined || value === null) continue;
      const k = meta.key;
      const display =
        k === 'ph'
          ? value.toFixed(1)
          : k === 'ammonia' || k === 'nitrite'
            ? value.toFixed(2)
            : k === 'nitrate' || k === 'tds'
              ? String(Math.round(value))
              : value.toFixed(1);
      params.push({
        key: k,
        label: meta.label,
        value: `${display}${meta.unit ? ` ${meta.unit}` : ''}`,
        status: statuses[k],
        icon: <meta.Icon size={16} color={colors.primary} />,
      });
    }
  }

  const headerBack = (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel="Voltar"
      onPress={() => router.navigate('/(app)/aquariums')}
      style={[styles.topBarBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <ArrowLeft2 size={20} color={colors.textSecondary} />
    </TouchableOpacity>
  );

  const headerRight = (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel="Editar aquário"
      onPress={() => router.push(`/aquario/${id}/editar`)}
      style={[styles.topBarBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <Pen size={20} color={colors.textSecondary} />
    </TouchableOpacity>
  );

  return (
    <Screen padding={false} safeArea={false}>
      <Animated.View
        pointerEvents="none"
        style={[styles.hero, { backgroundColor: colors.primarySubtle, height: heroHeight }]}
      >
        {aquarium.photo ? (
          <RNImage source={{ uri: aquarium.photo }} style={styles.heroImage} resizeMode="cover" />
        ) : (
          <View
            style={[
              styles.heroBadge,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Image size={44} color={colors.textMuted} />
          </View>
        )}
      </Animated.View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onScrollEndDrag={snapPanel}
        onMomentumScrollEnd={snapPanel}
      >
        <View style={[styles.panel, { backgroundColor: colors.surface }]}>
          <View style={styles.panelHeader}>
            <View style={{ flex: 1 }}>
              <Text variant="h2" color={colors.textPrimary} numberOfLines={1}>
                {aquarium.name}
              </Text>
              <Text variant="bodySmall" color={colors.textMuted} style={styles.panelSubtitle}>
                {TYPE_LABEL[aquarium.type]} · {volumeTotal} L
              </Text>
            </View>
            <Badge variant={meta.tone}>{meta.label}</Badge>
          </View>

          <View style={[styles.divider, { borderTopColor: colors.borderSubtle }]} />

          <View style={styles.group}>
            <Text variant="caption" color={colors.textMuted} style={styles.sectionLabel}>
              Informações
            </Text>
            {characteristics.length === 0 ? (
              <Text variant="bodySmall" color={colors.textMuted}>
                Nenhuma característica cadastrada.
              </Text>
            ) : (
              <List>
                {characteristics.map((c) => (
                  <ListRow
                    key={c.label}
                    icon={c.icon}
                    iconBg={colors.surfaceSecondary}
                    title={c.label}
                    subtitle={c.value}
                  />
                ))}
              </List>
            )}
          </View>

          <View style={styles.group}>
            <Text variant="caption" color={colors.textMuted} style={styles.sectionLabel}>
              Parâmetros
            </Text>
            {params.length === 0 ? (
              <Text variant="bodySmall" color={colors.textMuted}>
                Nenhuma medição registrada.
              </Text>
            ) : (
              <List>
                {params.map((p) => (
                  <ListRow
                    key={p.key}
                    icon={p.icon}
                    iconBg={colors.primarySubtle}
                    title={p.label}
                    subtitle={p.value}
                    trailing={<StatusBadge status={p.status} size="sm" />}
                  />
                ))}
              </List>
            )}
          </View>

          <View style={styles.group}>
            <Text variant="caption" color={colors.textMuted} style={styles.sectionLabel}>
              Equipamentos
            </Text>
            {equipItems.length === 0 ? (
              <EmptyState
                icon={<Thermometer size={36} color={colors.textMuted} />}
                title="Nenhum equipamento configurado"
                message="Cadastre os equipamentos deste aquário para acompanhar por aqui."
              />
            ) : (
              <List>
                {equipItems.map((e) => (
                  <ListRow
                    key={e.name}
                    icon={e.icon}
                    iconBg={colors.primarySubtle}
                    title={e.name}
                    subtitle="Ativo"
                  />
                ))}
              </List>
            )}
          </View>

          <View style={styles.group}>
            <Text variant="caption" color={colors.textMuted} style={styles.sectionLabel}>
              Fauna
            </Text>
            {aquarium.fauna && aquarium.fauna.length > 0 ? (
              <List>
                {aquarium.fauna.map((f, i) => (
                  <ListRow
                    key={i}
                    icon={<Drops size={16} color={colors.primary} />}
                    iconBg={colors.primarySubtle}
                    title={f.species}
                    subtitle={`${f.quantity}×`}
                  />
                ))}
              </List>
            ) : (
              <EmptyState
                icon={<Drops size={24} color={colors.textMuted} />}
                title="Nenhum animal cadastrado"
              />
            )}
          </View>

          <View style={styles.group}>
            <Text variant="caption" color={colors.textMuted} style={styles.sectionLabel}>
              Flora
            </Text>
            {aquarium.flora && aquarium.flora.length > 0 ? (
              <List>
                {aquarium.flora.map((f, i) => (
                  <ListRow
                    key={i}
                    icon={<Leaf size={16} color={colors.success} />}
                    iconBg={colors.successBg}
                    title={f.plant}
                    subtitle={`${f.quantity}×`}
                  />
                ))}
              </List>
            ) : (
              <EmptyState
                icon={<Leaf size={24} color={colors.textMuted} />}
                title="Nenhuma planta cadastrada"
              />
            )}
          </View>
        </View>
      </ScrollView>

      <Animated.View
        style={[
          styles.topBar,
          {
            transform: [{ translateY: topBarTranslate }],
            opacity: topBarOpacity,
          },
        ]}
        pointerEvents="auto"
      >
        <TopBar
          title=""
          showBack={false}
          left={headerBack}
          right={headerRight}
          style={{ backgroundColor: 'transparent', paddingHorizontal: 0 }}
        />
      </Animated.View>

      <Fab
        onPress={() => router.push(`/(app)/aquarium/${id}/measurements`)}
        accessibilityLabel="Nova medição"
        bottom={insets.bottom + spacing[4]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  skeletonScroll: {
    flex: 1,
  },
  content: {
    paddingTop: HERO_HEIGHT,
    flexGrow: 1,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    paddingHorizontal: spacing[4],
  },
  hero: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroBadge: {
    width: 84,
    height: 84,
    borderRadius: radius['2xl'],
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panel: {
    marginTop: -HERO_OVERLAP,
    borderTopLeftRadius: PANEL_RADIUS,
    borderTopRightRadius: PANEL_RADIUS,
    flexGrow: 1,
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: 96,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[4],
  },
  panelSubtitle: {
    marginTop: 4,
    fontWeight: '500',
  },
  divider: {
    borderTopWidth: 1,
    marginTop: spacing[5],
    marginBottom: spacing[4],
  },
  group: {
    marginBottom: spacing[5],
  },
  sectionLabel: {
    fontWeight: '600',
    textTransform: 'none',
    letterSpacing: 0,
    marginBottom: spacing[2],
  },
  topBarBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
