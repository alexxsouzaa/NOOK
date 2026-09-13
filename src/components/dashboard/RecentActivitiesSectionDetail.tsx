import React from 'react';
import { View, TouchableOpacity, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { ListCard } from '../ui/ListCard';
import { Text } from '../ui/Text';
import { Skeleton } from '../ui/Skeleton';
import { spacing, radius } from '../../theme';
import {
  ChevronRight,
  Drops,
  Flask,
  Leaf,
  Filter,
  Settings2,
  IconComponent,
} from 'reicon-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useMeasurements } from '../../hooks/useMeasurements';
import { useRoutineExecutions } from '../../hooks/useRoutineExecutions';
import { useMaintenance } from '../../hooks/useMaintenance';
import { routineLabel, routineIcon } from '../../utils/routineMeta';
import { Aquarium } from '../../types/aquarium';
import { Maintenance } from '../../types/maintenance';
import { Measurement } from '../../types/measurement';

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

/** Tempo relativo em pt-BR ("agora mesmo", "há 5 min", "há 2 h", "ontem"...). */
function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diff = Date.now() - then;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'agora mesmo';
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'ontem';
  if (days < 7) return `há ${days} dias`;
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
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
  onPress: () => void;
};

const MAX_ACTIVITIES = 6;

interface RecentActivitiesSectionDetailProps {
  aquarium: Aquarium;
}

export function RecentActivitiesSectionDetail({ aquarium }: RecentActivitiesSectionDetailProps) {
  const { colors } = useTheme();
  const aquariumId = aquarium.id;

  const { data: measurements, isLoading: loadingMeasurements } = useMeasurements(aquariumId, 10);
  const { data: executions, isLoading: loadingExecutions } = useRoutineExecutions();
  const { data: maintenance, isLoading: loadingMaintenance } = useMaintenance(aquariumId);

  const activities = React.useMemo<Activity[]>(() => {
    const list: Activity[] = [];

    for (const m of measurements ?? []) {
      list.push({
        id: `m-${m.id}`,
        at: new Date(m.measuredAt).getTime(),
        title: 'Medição registrada',
        subtitle: paramSummary(m),
        icon: Flask,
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
        onPress: () => router.push('/(app)/rotinas'),
      });
    }

    for (const mt of (maintenance ?? []).filter((x) => x.isCompleted)) {
      list.push({
        id: `mt-${mt.id}`,
        at: (mt.completedAt ?? mt.createdAt).getTime(),
        title: mt.title,
        icon: maintenanceIcon(mt.type),
        onPress: () => router.push(`/(app)/aquarium/${aquariumId}/maintenance`),
      });
    }

    return list.sort((a, b) => b.at - a.at).slice(0, MAX_ACTIVITIES);
  }, [measurements, executions, maintenance, aquariumId]);

  const loading = loadingMeasurements || loadingExecutions || loadingMaintenance;

  return (
    <ListCard>
      <ListCard.Header>
        <View style={styles.headerRow}>
          <Text variant="body" style={styles.headerTitle}>
            Atividades recentes
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.actionPill,
              { backgroundColor: colors.secondary },
              pressed && styles.actionPillPressed,
            ]}
            onPress={() => router.push('/(app)/history')}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Ver todas"
          >
            <Text variant="caption" style={[styles.actionLabel, { color: colors.textMuted }]}>
              Ver todas
            </Text>
            <View style={[styles.actionCircle, { backgroundColor: colors.textPrimary }]}>
              <ChevronRight size={12} color={colors.background} />
            </View>
          </Pressable>
        </View>
      </ListCard.Header>

      <ListCard.Body>
        {loading ? (
          <View style={styles.skeletonList}>
            {[0, 1, 2].map((i) => (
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
              </View>
            ))}
          </View>
        ) : activities.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Nenhuma atividade recente registrada ainda.
          </Text>
        ) : (
          activities.map((activity, i) => {
            const Icon = activity.icon;
            return (
              <TouchableOpacity
                key={activity.id}
                accessibilityRole="button"
                accessibilityLabel={`${activity.title}${activity.subtitle ? `. ${activity.subtitle}` : ''}. ${relativeTime(new Date(activity.at).toISOString())}. Toque para abrir.`}
                onPress={activity.onPress}
                style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
              >
                <View style={styles.rowIcon}>
                  <Icon size={16} color={colors.textMuted} />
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
                    {relativeTime(new Date(activity.at).toISOString())}
                  </Text>
                  <ChevronRight size={14} color={colors.textMuted} />
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ListCard.Body>
    </ListCard>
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
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1.5],
    borderRadius: radius.full,
    paddingVertical: spacing[1],
    paddingLeft: spacing[3],
    paddingRight: spacing[1],
  },
  actionPillPressed: {
    opacity: 0.85,
  },
  actionLabel: {
    fontWeight: '500',
  },
  actionCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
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
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  rowSubtitle: {
    fontSize: 13,
    lineHeight: 20,
  },
  rowTrailingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rowTrailing: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 20,
    paddingVertical: 12,
  },
  skeletonList: {
    paddingVertical: 4,
  },
});
