import React, { useCallback, useState } from 'react';
import {
  View,
  Text as RNText,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen } from '~/components/ui/Screen';
import { BlurredScreen } from '~/components/navigation/blurTarget';
import { Text } from '~/components/ui/Text';
import { Button } from '~/components/ui/Button';
import { Skeleton } from '~/components/ui/Skeleton';
import { useTheme } from '~/theme/ThemeContext';
import { useAquariums } from '~/hooks/useAquariums';
import { useMeasurements } from '~/hooks/useMeasurements';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { evaluateAllParameters } from '~/utils/parameterRules';
import { Aquarium, AquariumType } from '~/types/aquarium';
import { Measurement, ParameterStatus, ParameterLimits } from '~/types/measurement';
import {
  Fish,
  Plus,
  ChevronRight,
  Clock3,
  Check,
  AlertTriangle,
  XCircle,
  Sun,
  Moon,
} from 'lucide-react-native';

const TYPE_LABEL: Record<AquariumType, string> = {
  freshwater: 'Água Doce',
  saltwater: 'Marinho',
  brackish: 'Salobra',
  paludarium: 'Paludário',
  riparium: 'Ripário',
  vivarium: 'Vivário',
};

function formatRelative(date?: Date): string {
  if (!date) return 'nunca';
  const diffHours = Math.floor((new Date().getTime() - date.getTime()) / 3600000);
  if (diffHours < 1) return 'agora';
  if (diffHours < 24) return `há ${diffHours}h`;
  const days = Math.floor(diffHours / 24);
  if (days === 1) return 'Ontem';
  return `há ${days}d`;
}

function statusMeta(status: string) {
  switch (status) {
    case 'estavel':
      return { label: 'Estável', tone: 'success' as const };
    case 'atencao':
      return { label: 'Atenção', tone: 'warning' as const };
    case 'critico':
      return { label: 'Crítico', tone: 'danger' as const };
    default:
      return { label: 'Sem medições', tone: 'neutral' as const };
  }
}

function statusIcon(status: ParameterStatus | undefined) {
  if (status === 'critical') return <XCircle size={11} color="#FFFFFF" />;
  if (status === 'warning') return <AlertTriangle size={11} color="#FFFFFF" />;
  return <Check size={11} color="#FFFFFF" />;
}

function coverGradient(
  type: AquariumType,
  hasCo2: boolean,
  colors: ReturnType<typeof useTheme>['colors']
) {
  if (type === 'saltwater' || type === 'brackish')
    return [colors.info, colors.primaryDark] as const;
  if (hasCo2) return [colors.success, colors.primaryDark] as const;
  return [colors.primary, colors.primaryDark] as const;
}

function ParamChip({
  label,
  value,
  status,
}: {
  label: string;
  value?: number;
  status: ParameterStatus | undefined;
}) {
  const { colors } = useTheme();
  const tone =
    status === 'critical' ? colors.danger : status === 'warning' ? colors.warning : colors.success;
  return (
    <View style={[styles.param, { backgroundColor: colors.surfaceSecondary }]}>
      <View style={styles.paramHead}>
        {statusIcon(status)}
        <RNText style={[styles.paramLabel, { color: colors.textMuted }]}>{label}</RNText>
      </View>
      <View style={styles.paramValueRow}>
        <RNText
          style={[styles.paramValue, { color: value === undefined ? colors.textMuted : tone }]}
        >
          {value === undefined ? '—' : String(value)}
        </RNText>
        {value !== undefined && (
          <RNText style={[styles.paramUnit, { color: colors.textMuted }]}>
            {label === 'Temp' ? '°C' : label === 'pH' ? '' : 'ppm'}
          </RNText>
        )}
      </View>
    </View>
  );
}

function AquariumCardItem({ aquarium, onPress }: { aquarium: Aquarium; onPress: () => void }) {
  const { colors } = useTheme();
  const { data: latestMeasurements } = useMeasurements(aquarium.id, 1);
  const effectiveLimits = useEffectiveLimits(aquarium.id);
  const latest = latestMeasurements?.[0] ?? null;

  const statuses = latest ? evaluateAllParameters(latest, effectiveLimits) : null;
  const overall = evaluateOverall(latest, effectiveLimits);
  const meta = statusMeta(overall);
  const tone =
    meta.tone === 'success'
      ? colors.success
      : meta.tone === 'warning'
        ? colors.warning
        : meta.tone === 'danger'
          ? colors.danger
          : colors.textMuted;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      accessibilityRole="link"
      accessibilityLabel={`Ver detalhes de ${aquarium.name}`}
      onPress={onPress}
      style={[styles.aqCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <LinearGradient
        colors={coverGradient(aquarium.type, Boolean(aquarium.co2), colors)}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cover}
      >
        <View style={[styles.typeChip, { backgroundColor: 'rgba(15,23,42,0.45)' }]}>
          <RNText style={styles.typeChipText}>{TYPE_LABEL[aquarium.type]}</RNText>
        </View>
        <View style={styles.coverIcon}>
          <Fish size={22} color="#FFFFFF" />
        </View>
        <View style={styles.coverBadge}>
          <View style={[styles.badge, { borderColor: 'rgba(255,255,255,0.18)' }]}>
            <View style={[styles.badgeDot, { backgroundColor: tone }]} />
            <RNText style={[styles.badgeText, { color: '#FFFFFF' }]}>{meta.label}</RNText>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.body}>
        <RNText style={[styles.name, { color: colors.textPrimary }]}>{aquarium.name}</RNText>
        <RNText style={[styles.meta, { color: colors.textMuted }]} numberOfLines={1}>
          {aquarium.volume} litros
        </RNText>

        <View style={styles.params}>
          <ParamChip label="Temp" value={latest?.temperature} status={statuses?.temperature} />
          <ParamChip label="pH" value={latest?.ph} status={statuses?.ph} />
          <ParamChip label="NH3" value={latest?.ammonia} status={statuses?.ammonia} />
        </View>
      </View>

      <View style={[styles.footer, { borderTopColor: colors.borderSubtle }]}>
        <View style={styles.footerText}>
          <Clock3 size={12} color={colors.textMuted} />
          <RNText style={[styles.footerCaption, { color: colors.textMuted }]}>
            Última medição: {latest ? formatRelative(latest.measuredAt) : 'nenhuma ainda'}
          </RNText>
        </View>
        <ChevronRight size={15} color={colors.textMuted} />
      </View>
    </TouchableOpacity>
  );
}

function evaluateOverall(measurement: Measurement | null, limits: Record<string, ParameterLimits>) {
  if (!measurement) return 'sem_dados';
  const statuses = evaluateAllParameters(measurement, limits);
  const values = Object.values(statuses);
  if (values.includes('critical')) return 'critico';
  if (values.includes('warning')) return 'atencao';
  return 'estavel';
}

function CardSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={[styles.aqCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.cover, { backgroundColor: colors.surfaceSecondary }]} />
      <View style={styles.skBody}>
        <Skeleton width="55%" height={16} borderRadius={6} />
        <Skeleton width="35%" height={12} borderRadius={6} />
        <View style={styles.params}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[styles.param, { backgroundColor: colors.surfaceSecondary, height: 54 }]}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

export default function AquariumsScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const { data: aquariums, isLoading, isRefetching, refetch } = useAquariums();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const subtitle =
    !aquariums || aquariums.length === 0
      ? 'Gerencie seus tanques'
      : aquariums.length === 1
        ? '1 tanque'
        : `${aquariums.length} tanques`;

  const header = (
    <View style={styles.header}>
      <View style={styles.headerText}>
        <Text variant="h4" color={colors.textPrimary}>
          Aquários
        </Text>
        <Text variant="caption" color={colors.textMuted} style={{ marginTop: 4 }}>
          {subtitle}
        </Text>
      </View>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
        onPress={toggleTheme}
        style={[styles.themeBtn, { backgroundColor: colors.surfaceSecondary }]}
      >
        {isDark ? (
          <Sun size={18} color={colors.textSecondary} />
        ) : (
          <Moon size={18} color={colors.textSecondary} />
        )}
      </TouchableOpacity>
    </View>
  );

  const empty = (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.primary }]}>
        <Fish size={30} color="#FFFFFF" />
      </View>
      <Text variant="h3" color={colors.textPrimary} align="center">
        Nenhum aquário cadastrado
      </Text>
      <Text variant="bodySmall" color={colors.textMuted} align="center" style={styles.emptyDesc}>
        Adicione seu primeiro tanque para acompanhar parâmetros, rotinas e manutenções.
      </Text>
      <Button
        title="Criar primeiro aquário"
        onPress={() => router.push('/criar-aquario')}
        variant="primary"
        icon={<Plus size={18} color="#FFFFFF" />}
      />
    </View>
  );

  const addCard = (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel="Adicionar aquário"
      onPress={() => router.push('/criar-aquario')}
      style={[styles.addCard, { borderColor: colors.border }]}
    >
      <View style={[styles.addIcon, { backgroundColor: colors.primary }]}>
        <Plus size={18} color="#FFFFFF" />
      </View>
      <RNText style={[styles.addText, { color: colors.textSecondary }]}>Adicionar aquário</RNText>
    </TouchableOpacity>
  );

  const listLabel = (
    <RNText style={[styles.listLabel, { color: colors.textMuted }]}>Seus tanques</RNText>
  );

  return (
    <BlurredScreen>
      <Screen>
        {header}
        {isLoading ? (
          <View style={styles.list}>
            {listLabel}
            <CardSkeleton />
            <CardSkeleton />
          </View>
        ) : !aquariums || aquariums.length === 0 ? (
          empty
        ) : (
          <FlatList
            data={aquariums}
            keyExtractor={(a) => a.id}
            renderItem={({ item }) => (
              <AquariumCardItem
                aquarium={item}
                onPress={() => router.push(`/(app)/aquarium/${item.id}`)}
              />
            )}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={listLabel}
            ListFooterComponent={addCard}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            refreshControl={
              <RefreshControl
                refreshing={refreshing || isRefetching}
                onRefresh={onRefresh}
                tintColor={colors.primary}
              />
            }
            showsVerticalScrollIndicator={false}
          />
        )}
      </Screen>
    </BlurredScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 12,
  },
  headerText: {
    minWidth: 0,
    flex: 1,
  },
  themeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingHorizontal: 16,
    gap: 12,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 110,
  },
  listLabel: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'none',
    marginBottom: 8,
  },
  aqCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cover: {
    height: 116,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  typeChip: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 9999,
  },
  typeChipText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '500',
  },
  coverIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverBadge: {
    flexShrink: 0,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 9999,
    borderWidth: 1,
    backgroundColor: 'rgba(15,23,42,0.35)',
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  body: {
    padding: 12,
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.01,
  },
  meta: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
    marginBottom: 10,
  },
  params: {
    flexDirection: 'row',
    gap: 8,
  },
  param: {
    flex: 1,
    borderRadius: 8,
    padding: 8,
  },
  paramHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginBottom: 2,
  },
  paramLabel: {
    fontSize: 10,
    fontWeight: '500',
  },
  paramValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
  },
  paramValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  paramUnit: {
    fontSize: 9,
    fontWeight: '500',
  },
  footer: {
    borderTopWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerText: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  footerCaption: {
    fontSize: 11,
  },
  addCard: {
    marginTop: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 16,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  addIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    fontSize: 14,
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 48,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyDesc: {
    marginTop: 8,
    marginBottom: 20,
    maxWidth: 260,
  },
  skBody: {
    padding: 12,
    gap: 8,
  },
});
