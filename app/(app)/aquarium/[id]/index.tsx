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
import {
  AnimatedScrollView,
  AnimatedScrollViewTitleWrapper,
  HeaderComponentWrapper,
  HeaderNavBar,
} from '~/components/templates/parallax-header/';
import { useAquarium } from '~/hooks/useAquariums';
import { useMaintenance } from '~/hooks/useMaintenance';
import { formatLiter } from '~/utils/aquariumCapacity';
import { AquariumType } from '~/types/aquarium';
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

const SURFACE = '#131315';
const TEXT_PRIMARY = '#EDEDED';
const TEXT_MUTED = '#9A9AA2';
const ACCENT = '#58A6FF';
const SURFACE_SOFT = '#232327';

function formatDate(date?: Date): string {
  if (!date) return '—';
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatCm(n: number): string {
  return String(Math.round(n * 10) / 10);
}

export default function AquariumDetailScreen(): React.ReactNode {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [reduceMotionEnabled, setReduceMotionEnabled] = React.useState(false);
  const { data: aquarium, isLoading, error, refetch } = useAquarium(id || '');
  const { data: maintenanceItems } = useMaintenance(id!);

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
        icon: <Ruler size={18} color={ACCENT} />,
        label: 'Dimensões',
        value: `${formatCm(dims.length)} × ${formatCm(dims.width)} × ${formatCm(dims.height)} cm`,
      });
    if (aquarium.usableVolume != null)
      characteristics.push({
        icon: <Droplet size={18} color={ACCENT} />,
        label: 'Volume útil',
        value: `${formatLiter(aquarium.usableVolume)} L`,
      });
    if (aquarium.setupDate)
      characteristics.push({
        icon: <Calendar3 size={18} color={ACCENT} />,
        label: 'Montado em',
        value: formatDate(aquarium.setupDate),
      });
    if (aquarium.substrate)
      characteristics.push({
        icon: <Layers size={18} color={ACCENT} />,
        label: 'Substrato',
        value: aquarium.substrate,
      });
    if (aquarium.temperatureTarget != null)
      characteristics.push({
        icon: <Thermometer size={18} color={ACCENT} />,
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
        icon: <Flask size={18} color={ACCENT} />,
        label: 'Parâmetros alvo',
        value: targetParams.join(' · '),
      });
  }

  const pendingCount = maintenanceItems?.filter((m) => !m.isCompleted).length ?? 0;
  const stats = [
    { value: aquarium?.fauna?.length ?? 0, label: 'Fauna' },
    { value: aquarium?.flora?.length ?? 0, label: 'Flora' },
    { value: pendingCount, label: 'Pendências' },
  ];

  const headerImage = aquarium?.photo ? { uri: aquarium.photo } : null;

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
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <Stack.Screen options={{ headerShown: false }} />

      <AnimatedScrollView
        showsVerticalScrollIndicator={false}
        topBarHeight={100}
        disableScale={reduceMotionEnabled}
        renderTopNavBarComponent={() => (
          <HeaderNavBar>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Voltar"
              hitSlop={12}
              onPress={() => router.back()}
            >
              <ArrowLeft size={18} color="white" />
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
              <MoreH size={18} color="white" />
            </TouchableOpacity>
          </HeaderNavBar>
        )}
        renderOveralComponent={() => (
          <AnimatedScrollViewTitleWrapper>
            <></>
          </AnimatedScrollViewTitleWrapper>
        )}
        renderHeaderComponent={() => (
          <HeaderComponentWrapper useGradient={false}>
            {headerImage ? (
              <Image source={headerImage} style={styles.cover} />
            ) : (
              <View style={[styles.cover, styles.coverEmpty]}>
                <ImageIcon size={64} color={TEXT_MUTED} />
              </View>
            )}
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.2)', 'rgba(0,0,0,0.95)']}
              style={styles.coverOverlay}
            />
          </HeaderComponentWrapper>
        )}
      >
        {isLoading ? (
          <View style={styles.content}>
            <View style={styles.meta}>
              <Skeleton width="58%" height={22} borderRadius={8} />
              <Skeleton width="38%" height={14} borderRadius={6} />
            </View>
            <View style={styles.actions}>
              <Skeleton height={44} borderRadius={22} style={styles.pillPrimary} />
              <Skeleton width={44} height={44} borderRadius={22} />
              <Skeleton width={44} height={44} borderRadius={22} />
            </View>
            <View style={styles.list}>
              {ROWS.map((row) => (
                <View key={row} style={styles.row}>
                  <Skeleton width={48} height={48} borderRadius={10} />
                  <View style={styles.rowLines}>
                    <Skeleton width="58%" height={12} borderRadius={6} />
                    <Skeleton width="32%" height={10} borderRadius={6} />
                  </View>
                </View>
              ))}
            </View>
            <View style={styles.tiles}>
              {ROWS.slice(0, 3).map((tile) => (
                <Skeleton key={tile} height={88} borderRadius={16} style={styles.tile} />
              ))}
            </View>
            <Skeleton height={180} borderRadius={24} style={styles.block} />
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
                onPress={() => router.push(`/aquario/${id}/editar`)}
                style={styles.circle}
              >
                <Pen size={20} color="white" />
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Ver manutenções"
                onPress={() => router.push(`/(app)/aquarium/${id}/maintenance`)}
                style={styles.circle}
              >
                <Setting2 size={20} color="white" />
              </TouchableOpacity>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Informações</Text>
              <View style={styles.sectionCard}>
                {characteristics.length === 0 ? (
                  <Text style={styles.emptyText}>Nenhuma característica cadastrada.</Text>
                ) : (
                  <View style={styles.list}>
                    {characteristics.map((c) => (
                      <View key={c.label} style={styles.row}>
                        <View style={styles.thumb}>{c.icon}</View>
                        <View style={styles.rowLines}>
                          <Text style={styles.rowTitle}>{c.label}</Text>
                          <Text style={styles.rowSubtitle}>{c.value}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Fauna</Text>
              <View style={styles.sectionCard}>
                {aquarium.fauna && aquarium.fauna.length > 0 ? (
                  <View style={styles.list}>
                    {aquarium.fauna.map((f, i) => (
                      <View key={i} style={styles.row}>
                        <View style={styles.thumb}>
                          <Drops size={18} color={ACCENT} />
                        </View>
                        <View style={styles.rowLines}>
                          <Text style={styles.rowTitle}>{f.species}</Text>
                          <Text style={styles.rowSubtitle}>
                            {[`${f.quantity}×`, f.notes].filter(Boolean).join(' · ')}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.emptyText}>Nenhum animal cadastrado.</Text>
                )}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Flora</Text>
              <View style={styles.sectionCard}>
                {aquarium.flora && aquarium.flora.length > 0 ? (
                  <View style={styles.list}>
                    {aquarium.flora.map((f, i) => (
                      <View key={i} style={styles.row}>
                        <View style={styles.thumb}>
                          <Leaf size={18} color={ACCENT} />
                        </View>
                        <View style={styles.rowLines}>
                          <Text style={styles.rowTitle}>{f.plant}</Text>
                          <Text style={styles.rowSubtitle}>
                            {[`${f.quantity}×`, f.notes].filter(Boolean).join(' · ')}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.emptyText}>Nenhuma planta cadastrada.</Text>
                )}
              </View>
            </View>

            <View style={styles.tiles}>
              {stats.map((s) => (
                <View key={s.label} style={styles.tile}>
                  <Text style={styles.statValue}>{s.value}</Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
              ))}
            </View>

            <View style={[styles.block, { marginBottom: insets.bottom + 40 }]}>
              <BioloadCard
                volumeLiters={aquarium.volume}
                fauna={aquarium.fauna ?? []}
                type={aquarium.type}
              />
            </View>
          </View>
        )}
      </AnimatedScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  topNavTitle: {
    color: 'white',
    fontSize: 17,
    fontWeight: '600',
  },
  cover: {
    width: '100%',
    height: 400,
  },
  coverEmpty: {
    backgroundColor: SURFACE,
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
    color: TEXT_PRIMARY,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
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
    gap: 10,
  },
  subtitle: {
    color: TEXT_MUTED,
    fontSize: 14,
    fontWeight: '500',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pillPrimary: {
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EDEDED',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: {
    color: '#111114',
    fontSize: 15,
    fontWeight: '600',
  },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: SURFACE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    gap: 12,
  },
  sectionCard: {
    borderRadius: 20,
    backgroundColor: SURFACE,
    padding: 16,
  },
  sectionLabel: {
    color: TEXT_MUTED,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  list: {
    gap: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: SURFACE_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLines: {
    flex: 1,
    gap: 8,
  },
  rowTitle: {
    color: TEXT_PRIMARY,
    fontSize: 15,
    fontWeight: '500',
  },
  rowSubtitle: {
    color: TEXT_MUTED,
    fontSize: 13,
  },
  emptyText: {
    color: TEXT_MUTED,
    fontSize: 14,
  },
  tiles: {
    flexDirection: 'row',
    gap: 12,
  },
  tile: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 16,
    backgroundColor: SURFACE,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  statValue: {
    color: TEXT_PRIMARY,
    fontSize: 22,
    fontWeight: '700',
  },
  statLabel: {
    color: TEXT_MUTED,
    fontSize: 13,
  },
  block: {
    borderRadius: 24,
    backgroundColor: SURFACE,
    marginBottom: 40,
  },
});
