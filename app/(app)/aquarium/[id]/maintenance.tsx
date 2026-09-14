import React, { useMemo, useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { Text } from '~/components/ui/Text';
import { TopBar } from '~/components/ui/TopBar';
import { Fab } from '~/components/ui/Fab';
import { Chip } from '~/components/ui/Chip';
import { Badge } from '~/components/ui/Badge';
import type { BadgeVariant } from '~/components/ui/Badge';
import { Skeleton } from '~/components/ui/Skeleton';
import { EmptyState } from '~/components/ui/EmptyState';
import { ErrorState } from '~/components/ui/ErrorState';
import { List, ListRow } from '~/components/ui/List';
import { SectionHeader } from '~/components/ui/SectionHeader';
import { Sheet } from '~/components/ui/Sheet';
import { useTheme } from '~/theme/ThemeContext';
import { useAquarium } from '~/hooks/useAquariums';
import { useMaintenance, useUpdateMaintenance, useDeleteMaintenance } from '~/hooks/useMaintenance';
import { MAINTENANCE_TYPE_LABEL } from '~/schemas/maintenanceSchema';
import { Maintenance } from '~/types/maintenance';
import { useTopBarScroll } from '~/hooks/useTopBarScroll';
import {
  Setting2,
  Droplet,
  Filter,
  Layers,
  Frame,
  ArrowRight2,
  Check,
  Trash,
} from 'reicon-react-native';

type FilterType = 'all' | Maintenance['type'];

const TYPE_ICONS: Record<Maintenance['type'], typeof Setting2> = {
  water_change: Droplet,
  filter_cleaning: Filter,
  substrate_cleaning: Layers,
  glass_cleaning: Frame,
  equipment_check: Setting2,
  other: Setting2,
};

type StatusFilter = 'all' | 'pending' | 'completed';

const STATUS_FILTERS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'Todas' },
  { key: 'pending', label: 'Pendentes' },
  { key: 'completed', label: 'Concluídas' },
];

function formatDate(date?: Date): string {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

function formatDateTime(date?: Date): string {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  const dateStr = d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${dateStr} às ${timeStr}`;
}

function sectionLabel(date: Date): string {
  const now = new Date();
  const startD = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const days = Math.round((todayStart - startD) / 86400000);
  if (days === 0) return 'Hoje';
  if (days === 1) return 'Ontem';
  if (days < 7) return 'Esta semana';
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
}

function groupByPeriod(items: Maintenance[]): { title: string; data: Maintenance[] }[] {
  const sections: { title: string; data: Maintenance[] }[] = [];
  for (const item of items) {
    const refDate = item.completedAt ?? item.scheduledAt ?? item.createdAt;
    const title = sectionLabel(refDate instanceof Date ? refDate : new Date(refDate));
    const last = sections[sections.length - 1];
    if (last && last.title === title) last.data.push(item);
    else sections.push({ title, data: [item] });
  }
  return sections;
}

function MaintenanceListItem({ item, onPress }: { item: Maintenance; onPress: () => void }) {
  const { colors } = useTheme();
  const Icon = TYPE_ICONS[item.type] ?? Setting2;
  const badgeVariant: BadgeVariant = item.isCompleted ? 'success' : 'warning';
  const badgeLabel = item.isCompleted ? 'Concluída' : 'Pendente';
  const dateText = item.completedAt
    ? `Concluída em ${formatDate(item.completedAt)}`
    : item.scheduledAt
      ? `Agendada para ${formatDate(item.scheduledAt)}`
      : '';

  return (
    <ListRow
      icon={<Icon size={18} color={colors.textMuted} />}
      iconBg={colors.surfaceSecondary}
      title={item.title}
      subtitle={
        <Text variant="caption" color={colors.textSecondary}>
          {MAINTENANCE_TYPE_LABEL[item.type]}
          {dateText ? ` · ${dateText}` : ''}
        </Text>
      }
      trailing={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Badge variant={badgeVariant}>{badgeLabel}</Badge>
          <ArrowRight2 size={18} color={colors.textMuted} aria-hidden />
        </View>
      }
      onPress={onPress}
      style={{ minHeight: 56 }}
    />
  );
}

function MaintenanceSkeleton() {
  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Skeleton width="100%" height={48} borderRadius={8} />
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} width="100%" height={56} borderRadius={12} />
      ))}
    </View>
  );
}

export default function MaintenanceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { data: aquarium } = useAquarium(id || '');
  const { data: items, isLoading, error, refetch } = useMaintenance(id || '');
  const updateMaintenance = useUpdateMaintenance();
  const deleteMaintenance = useDeleteMaintenance();
  const { scrolled, onScroll } = useTopBarScroll();

  const [typeFilter, setTypeFilter] = useState<FilterType>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedItem, setSelectedItem] = useState<Maintenance | null>(null);
  const [actionSheetOpen, setActionSheetOpen] = useState(false);

  const filtered = useMemo(() => {
    if (!items) return [];
    return items.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (statusFilter === 'pending' && item.isCompleted) return false;
      if (statusFilter === 'completed' && !item.isCompleted) return false;
      return true;
    });
  }, [items, typeFilter, statusFilter]);

  const sections = groupByPeriod(filtered);

  const openActions = (item: Maintenance) => {
    setSelectedItem(item);
    setActionSheetOpen(true);
  };

  const handleToggleComplete = async () => {
    if (!selectedItem) return;
    await updateMaintenance.mutateAsync({
      aquariumId: id!,
      maintenanceId: selectedItem.id,
      data: {
        isCompleted: !selectedItem.isCompleted,
        completedAt: !selectedItem.isCompleted ? new Date() : undefined,
      },
    });
    setActionSheetOpen(false);
    setSelectedItem(null);
  };

  const handleDelete = async () => {
    if (!selectedItem) return;
    await deleteMaintenance.mutateAsync({
      aquariumId: id!,
      maintenanceId: selectedItem.id,
    });
    setActionSheetOpen(false);
    setSelectedItem(null);
  };

  if (isLoading)
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar
          title="Manutenção"
          subtitle={aquarium?.name}
          showBack
          onBack={() => router.navigate(`/(app)/aquarium/${id}`)}
        />
        <MaintenanceSkeleton />
      </Screen>
    );

  if (error)
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar
          title="Manutenção"
          subtitle={aquarium?.name}
          showBack
          onBack={() => router.navigate(`/(app)/aquarium/${id}`)}
        />
        <ErrorState
          title="Erro ao carregar"
          message="Não foi possível carregar as manutenções."
          onRetry={refetch}
        />
      </Screen>
    );

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar
        title="Manutenção"
        subtitle={aquarium?.name}
        scrolled={scrolled}
        showBack
        onBack={() => router.navigate(`/(app)/aquarium/${id}`)}
      />

      {!items || items.length === 0 ? (
        <EmptyState
          title="Nenhuma manutenção"
          message="Registre a primeira manutenção deste aquário."
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={32}
          onScroll={onScroll}
          contentContainerStyle={styles.content}
        >
          <View style={styles.filters}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {STATUS_FILTERS.map((f) => (
                <Chip
                  key={f.key}
                  label={f.label}
                  selected={f.key === statusFilter}
                  onPress={() => setStatusFilter(f.key)}
                />
              ))}
            </ScrollView>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              <Chip
                label="Todos"
                selected={typeFilter === 'all'}
                onPress={() => setTypeFilter('all')}
              />
              {(Object.entries(MAINTENANCE_TYPE_LABEL) as [Maintenance['type'], string][]).map(
                ([key, label]) => (
                  <Chip
                    key={key}
                    label={label}
                    selected={typeFilter === key}
                    onPress={() => setTypeFilter(key)}
                  />
                )
              )}
            </ScrollView>
          </View>

          {filtered.length === 0 ? (
            <EmptyState
              title="Nenhum resultado"
              message="Altere os filtros para ver manutenções."
            />
          ) : (
            <View style={styles.listWrap}>
              {sections.map((section) => (
                <View key={section.title} style={styles.sectionGroup}>
                  <SectionHeader title={section.title} variant="bodySmall" />
                  <List>
                    {section.data.map((item) => (
                      <MaintenanceListItem
                        key={item.id}
                        item={item}
                        onPress={() => openActions(item)}
                      />
                    ))}
                  </List>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      <Fab
        onPress={() => router.push(`/(app)/aquarium/${id}/maintenance/new`)}
        accessibilityLabel="Nova manutenção"
        bottom={96}
      />

      <Sheet
        visible={actionSheetOpen}
        onClose={() => {
          setActionSheetOpen(false);
          setSelectedItem(null);
        }}
        title={selectedItem?.title ?? ''}
        maxHeight="40%"
      >
        <View style={styles.sheetBody}>
          {selectedItem ? (
            <>
              <Text variant="caption" color={colors.textMuted} style={{ marginBottom: 4 }}>
                {MAINTENANCE_TYPE_LABEL[selectedItem.type]}
                {selectedItem.description ? ` · ${selectedItem.description}` : ''}
              </Text>
              <Text variant="caption" color={colors.textMuted} style={{ marginBottom: 16 }}>
                {selectedItem.completedAt
                  ? `Concluída em ${formatDateTime(selectedItem.completedAt)}`
                  : selectedItem.scheduledAt
                    ? `Agendada para ${formatDateTime(selectedItem.scheduledAt)}`
                    : 'Sem data definida'}
              </Text>
            </>
          ) : null}

          <TouchableOpacity
            accessibilityRole="button"
            onPress={handleToggleComplete}
            style={[styles.sheetAction, { backgroundColor: colors.surfaceSecondary }]}
          >
            <Check size={20} color={selectedItem?.isCompleted ? colors.warning : colors.success} />
            <Text variant="body" color={colors.textPrimary}>
              {selectedItem?.isCompleted ? 'Reabrir manutenção' : 'Marcar como concluída'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            onPress={handleDelete}
            style={[styles.sheetAction, { backgroundColor: colors.dangerBg }]}
          >
            <Trash size={20} color={colors.danger} />
            <Text variant="body" color={colors.danger}>
              Excluir manutenção
            </Text>
          </TouchableOpacity>
        </View>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 120,
  },
  filters: {
    gap: 8,
    marginBottom: 12,
  },
  filterRow: {
    gap: 8,
  },
  listWrap: {
    gap: 16,
  },
  sectionGroup: {
    gap: 6,
  },
  sheetBody: {
    padding: 20,
    gap: 10,
  },
  sheetAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
  },
});
