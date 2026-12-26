import React from 'react';
import { View, TouchableOpacity, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { ListCard } from '~/components/ui/ListCard';
import { Text } from '~/components/ui/Text';
import { Skeleton } from '~/components/ui/Skeleton';
import { Button } from '~/components/ui/Button';
import { ErrorState } from '~/components/ui/ErrorState';
import {
  ChevronRight,
  Drops,
  Flask,
  Leaf,
  Filter,
  Settings2,
  Paw,
  Home,
  Inbox,
  IconComponent,
} from 'reicon-react-native';
import { useTheme } from '~/theme/ThemeContext';
import { useMeasurements } from '~/hooks/useMeasurements';
import { useRoutineExecutions } from '~/hooks/useRoutineExecutions';
import { useMaintenance } from '~/hooks/useMaintenance';
import { useLivestock } from '~/hooks/useLivestock';
import { usePlants } from '~/hooks/usePlants';
import { routineLabel, routineIcon } from '~/utils/routineMeta';
import { periodBounds, groupByPeriod } from '~/utils/timeGrouping';
import { Aquarium } from '~/types/aquarium';
import { Maintenance } from '~/types/maintenance';
import { Measurement } from '~/types/measurement';
import { spacing, radius } from '~/theme';

type ParamKey = 'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh' | 'gh' | 'tds';

const PARAM_KEYS: ParamKey[] = [
  'temperature',
  'ph',
  'ammonia',
  'nitrite',
  'nitrate',
  'kh',
  'gh',
  'tds',
];

const PARAM_LABEL: Record<ParamKey, string> = {
  temperature: 'Temperatura',
  ph: 'pH',
  ammonia: 'Amônia',
  nitrite: 'Nitrito',
  nitrate: 'Nitrato',
  kh: 'KH',
  gh: 'GH',
  tds: 'TDS',
};

/** Rótulo do tipo de manutenção (subtítulo quando não há descrição). */
const MAINTENANCE_LABEL: Record<Maintenance['type'], string> = {
  water_change: 'Troca de água',
  filter_cleaning: 'Limpeza do filtro',
  substrate_cleaning: 'Limpeza do substrato',
  glass_cleaning: 'Limpeza do vidro',
  equipment_check: 'Verificação de equipamento',
  other: 'Manutenção',
};

function trimNum(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/** Resumo dos parâmetros presentes numa medição: "pH 7.2 · Nitrato 10 · Amônia 0.3". */
function paramSummary(m: Measurement): string {
  const parts = PARAM_KEYS.filter((k) => m[k] !== undefined && m[k] !== null)
    .slice(0, 3)
    .map((k) => `${PARAM_LABEL[k]} ${trimNum(m[k] as number)}`);
  return parts.length > 0 ? parts.join(' · ') : 'Sem parâmetros registrados';
}

/** Data e hora completas em pt-BR: "26/09 14:30". */
function formatDateTime(ts: number): string {
  const d = new Date(ts);
  const date = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const time = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${date} ${time}`;
}

function maintenanceIcon(type: Maintenance['type']): IconComponent {
  switch (type) {
    case 'water_change':
      return Drops;
    case 'filter_cleaning':
      return Filter;
    case 'substrate_cleaning':
    case 'glass_cleaning':
      return Leaf;
    default:
      return Settings2;
  }
}

type Activity = {
  id: string;
  at: number;
  title: string;
  subtitle?: string;
  icon: IconComponent;
  iconColor: string;
  onPress: () => void;
};

const MAX_ACTIVITIES = 6;

interface RecentActivitiesSectionDetailProps {
  aquarium: Aquarium;
}

export function RecentActivitiesSectionDetail({ aquarium }: RecentActivitiesSectionDetailProps) {
  const { colors } = useTheme();
  const aquariumId = aquarium.id;

  const {
    data: measurements,
    isLoading: loadingMeasurements,
    isError: errorMeasurements,
    refetch: refetchMeasurements,
  } = useMeasurements(aquariumId, 10);
  const {
    data: executions,
    isLoading: loadingExecutions,
    isError: errorExecutions,
    refetch: refetchExecutions,
  } = useRoutineExecutions();
  const {
    data: maintenance,
    isLoading: loadingMaintenance,
    isError: errorMaintenance,
    refetch: refetchMaintenance,
  } = useMaintenance(aquariumId);
  const {
    data: livestock,
    isLoading: loadingLivestock,
    isError: errorLivestock,
    refetch: refetchLivestock,
  } = useLivestock(aquariumId);
  const {
    data: plants,
    isLoading: loadingPlants,
    isError: errorPlants,
    refetch: refetchPlants,
  } = usePlants(aquariumId);

  const activities = React.useMemo<Activity[]>(() => {
    const list: Activity[] = [];

    list.push({
      id: 'aquarium-created',
      at: new Date(aquarium.createdAt).getTime(),
      title: 'Aquário criado',
      subtitle: aquarium.name,
      icon: Home,
      iconColor: colors.primary,
      onPress: () => router.push(`/(app)/aquarium/${aquariumId}`),
    });

    for (const m of measurements ?? []) {
      list.push({
        id: `m-${m.id}`,
        at: new Date(m.measuredAt).getTime(),
        title: 'Medição registrada',
        subtitle: paramSummary(m),
        icon: Flask,
        iconColor: colors.info,
        onPress: () => router.push(`/(app)/aquarium/${aquariumId}/measurement/${m.id}`),
      });
    }

    for (const e of (executions ?? []).filter((x) => x.aquariumId === aquariumId)) {
      const valueLabel =
        e.value !== undefined && e.value !== null
          ? `${trimNum(e.value)}${e.unit ? ` ${e.unit}` : ''}`
          : undefined;
      list.push({
        id: `e-${e.id}`,
        at: new Date(e.executedAt).getTime(),
        title: routineLabel(e),
        subtitle: valueLabel,
        icon: routineIcon(e.type),
        iconColor: colors.success,
        onPress: () => router.push('/(app)/routines'),
      });
    }

    for (const mt of (maintenance ?? []).filter((x) => x.isCompleted)) {
      list.push({
        id: `mt-${mt.id}`,
        at: (mt.completedAt ?? mt.createdAt).getTime(),
        title: mt.title,
        subtitle: mt.description ?? MAINTENANCE_LABEL[mt.type],
        icon: maintenanceIcon(mt.type),
        iconColor: colors.warning,
        onPress: () => router.push(`/(app)/aquarium/${aquariumId}/maintenance`),
      });
    }

    for (const lv of livestock ?? []) {
      list.push({
        id: `lv-${lv.id}`,
        at: new Date(lv.addedAt).getTime(),
        title: 'Espécie adicionada',
        subtitle: `${lv.name}${lv.quantity > 1 ? ` (×${lv.quantity})` : ''}`,
        icon: Paw,
        iconColor: colors.success,
        onPress: () => router.push(`/(app)/aquarium/${aquariumId}`),
      });
    }

    for (const pl of plants ?? []) {
      list.push({
        id: `pl-${pl.id}`,
        at: new Date(pl.addedAt).getTime(),
        title: 'Planta adicionada',
        subtitle: `${pl.name}${pl.quantity > 1 ? ` (×${pl.quantity})` : ''}`,
        icon: Leaf,
        iconColor: colors.success,
        onPress: () => router.push(`/(app)/aquarium/${aquariumId}`),
      });
    }

    return list.sort((a, b) => b.at - a.at).slice(0, MAX_ACTIVITIES);
  }, [measurements, executions, maintenance, livestock, plants, aquarium, aquariumId, colors]);

  const loading =
    loadingMeasurements ||
    loadingExecutions ||
    loadingMaintenance ||
    loadingLivestock ||
    loadingPlants;
  const hasError =
    errorMeasurements || errorExecutions || errorMaintenance || errorLivestock || errorPlants;

  const retryAll = () => {
    refetchMeasurements();
    refetchExecutions();
    refetchMaintenance();
    refetchLivestock();
    refetchPlants();
  };

  const sections = React.useMemo(() => {
    const bounds = periodBounds(new Date());
    return groupByPeriod(activities, bounds, (a) => a.at);
  }, [activities]);

  return (
    <ListCard>
      <ListCard.Header>
        <View style={styles.headerRow}>
          <Text variant="body" style={styles.headerTitle}>
            Atividades recentes
          </Text>
          <Pressable
            onPress={() => router.push('/(app)/history')}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Ver todas"
          >
            <Text variant="caption" style={[styles.actionLabel, { color: colors.textMuted }]}>
              Ver todas
            </Text>
          </Pressable>
        </View>
      </ListCard.Header>

      <ListCard.Body>
        {loading ? (
          <ActivitySkeleton />
        ) : hasError ? (
          <ErrorState
            title="Erro ao carregar atividades"
            message="Não foi possível carregar as atividades recentes."
            onRetry={retryAll}
          />
        ) : activities.length === 0 ? (
          <View style={styles.emptyBlock}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.surfaceSecondary }]}>
              <Inbox size={20} color={colors.textMuted} />
            </View>
            <Text style={[styles.emptyText, { color: colors.textPrimary }]}>
              Nenhuma atividade recente registrada ainda.
            </Text>
            <Text style={[styles.emptyHint, { color: colors.textMuted }]}>
              Registre uma medição ou conclua uma rotina para começar.
            </Text>
            <Button
              onPress={() => router.push(`/(app)/aquarium/${aquariumId}/measurements`)}
              variant="secondary"
              size="sm"
              style={styles.emptyAction}
            >
              <Text>Registrar medição</Text>
            </Button>
          </View>
        ) : (
          sections.map((section) => (
            <View key={section.title} style={styles.sectionGroup}>
              <Text
                variant="caption"
                style={[styles.sectionTitle, { color: colors.textSecondary }]}
              >
                {section.title}
              </Text>
              {section.data.map((activity, i) => {
                const Icon = activity.icon;
                const timeLabel = formatDateTime(activity.at);
                return (
                  <TouchableOpacity
                    key={activity.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${activity.title}${activity.subtitle ? `. ${activity.subtitle}` : ''}. ${timeLabel}. Toque para abrir.`}
                    onPress={activity.onPress}
                    style={[
                      styles.row,
                      i > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
                    ]}
                  >
                    <View style={styles.rowIcon}>
                      <Icon size={16} color={activity.iconColor} />
                    </View>
                    <View style={styles.rowLines}>
                      <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                        {activity.title}
                      </Text>
                      {activity.subtitle ? (
                        <Text style={[styles.rowSubtitle, { color: colors.textMuted }]}>
                          {activity.subtitle}
                        </Text>
                      ) : null}
                    </View>
                    <View style={styles.rowTrailingWrap}>
                      <Text style={[styles.rowTrailing, { color: colors.textMuted }]}>
                        {timeLabel}
                      </Text>
                      <ChevronRight size={14} color={colors.textMuted} />
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))
        )}
      </ListCard.Body>
    </ListCard>
  );
}

function ActivitySkeleton() {
  const { colors } = useTheme();
  return (
    <View style={styles.skeletonList}>
      {[0, 1, 2, 3].map((i) => (
        <View
          key={i}
          style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
        >
          <View style={styles.rowIcon}>
            <Skeleton width={16} height={16} borderRadius={8} />
          </View>
          <View style={styles.rowLines}>
            <Skeleton width="55%" height={13} borderRadius={4} />
            <Skeleton width="35%" height={11} borderRadius={4} />
          </View>
          <Skeleton width={64} height={11} borderRadius={4} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontWeight: '600',
    fontSize: 16,
  },
  actionLabel: {
    fontWeight: '500',
  },
  sectionGroup: {
    gap: 0,
  },
  sectionTitle: {
    fontWeight: '600',
    paddingVertical: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: 12,
  },
  rowIcon: {
    width: 32,
    alignItems: 'center',
  },
  rowLines: {
    flex: 1,
    gap: 3,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  rowSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  rowTrailingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rowTrailing: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    maxWidth: 120,
  },
  emptyBlock: {
    paddingVertical: 12,
    gap: 4,
    alignItems: 'center',
  },
  emptyIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[1],
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
    textAlign: 'center',
  },
  emptyHint: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  emptyAction: {
    alignSelf: 'center',
    marginTop: spacing[2],
  },
  skeletonList: {
    paddingVertical: 4,
  },
});
