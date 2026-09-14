import React, { useEffect, useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../src/hooks/useAuth';
import { router } from 'expo-router';
import { Screen } from '../../src/components/ui/Screen';
import { BlurredScreen } from '../../src/components/navigation/blurTarget';
import { AquariumPicker } from '../../src/components/aquarium/AquariumPicker';
import { AquariumHeader } from '../../src/components/dashboard/AquariumHeader';
import { StatCard } from '../../src/components/dashboard/StatCard';
import { RecentActivitiesSectionDetail } from '../../src/components/dashboard/RecentActivitiesSectionDetail';
import { TaskListCard } from '../../src/components/dashboard/TaskListCard';
import type { TaskItemData } from '../../src/components/dashboard/TaskListCard';
import { AquariumHealthCardTest } from '../../src/components/ui/AquariumHealthCardTest';
import { WeeklySummaryCard } from '../../src/components/ui/WeeklySummaryCard';
import { Text } from '../../src/components/ui/Text';
import { Button } from '../../src/components/ui/Button';
import { Fab } from '../../src/components/ui/Fab';
import { Skeleton } from '../../src/components/ui/Skeleton';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { ErrorState } from '../../src/components/ui/ErrorState';
import { Sheet } from '../../src/components/ui/Sheet';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAquariums } from '../../src/hooks/useAquariums';
import { useSelectedAquarium } from '../../src/hooks/useSelectedAquarium';
import { useMeasurements } from '../../src/hooks/useMeasurements';
import { useEffectiveLimits } from '../../src/hooks/useParameterLimits';
import { useRotinas } from '../../src/hooks/useRotinas';
import { deriveHealthSummary } from '../../src/utils/healthSummary';
import { deriveParamStats } from '../../src/utils/paramStats';
import { calculateBioload, BIOLOAD_STATUS_META } from '../../src/utils/bioload';
import {
  routineLabel,
  routineCategory,
  CATEGORY_ICONS,
  formatDate,
  isCriticalRoutine,
  routineDue,
} from '../../src/utils/routineMeta';
import { Plus, Drops, TestTube, ChevronRight, IconComponent } from 'reicon-react-native';
import { AquariumType } from '../../src/types/aquarium';

const TYPE_LABELS: Record<AquariumType, string> = {
  freshwater: 'Água doce',
  saltwater: 'Água salgada',
  brackish: 'Salobra',
  paludarium: 'Paludário',
  riparium: 'Ripário',
  vivarium: 'Vivário',
};

type FabAction = {
  key: string;
  icon: IconComponent;
  label: string;
  desc: string;
  tint: { bg: string; fg: string };
  onPress: () => void;
};

export default function DashboardScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: aquariums, isLoading, isError, refetch } = useAquariums();
  const { selectedId, setSelectedId } = useSelectedAquarium();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const safeSelectedId =
    selectedId && aquariums?.some((a) => a.id === selectedId)
      ? selectedId
      : (aquariums?.[0]?.id ?? null);
  const selected = aquariums?.find((a) => a.id === safeSelectedId) ?? aquariums?.[0] ?? null;

  const { data: latestMeasurements } = useMeasurements(safeSelectedId ?? '', 8);
  const effectiveLimits = useEffectiveLimits(safeSelectedId ?? '');
  const testSummary = deriveHealthSummary(latestMeasurements?.[0] ?? null, effectiveLimits);
  const testParamStats = deriveParamStats(latestMeasurements?.[0] ?? null, effectiveLimits);

  const testBioload = selected
    ? calculateBioload(selected.volume, selected.fauna ?? [], selected.type)
    : null;
  const testBioPct = testBioload ? Math.min(testBioload.percentage, 100) : 0;
  const testBioMeta = testBioload ? BIOLOAD_STATUS_META[testBioload.status] : null;
  const testNoFauna = (selected?.fauna?.length ?? 0) === 0;

  // Próximas tarefas: rotinas pendentes do aquário ativo, mais próximas primeiro.
  const { data: routines = [] } = useRotinas();
  const aquariumRoutines = routines.filter((r) => r.aquariumId === safeSelectedId);
  const pendingRoutines = aquariumRoutines
    .filter((r) => r.status === 'pendente')
    .sort((a, b) => new Date(a.nextDate).getTime() - new Date(b.nextDate).getTime());
  const upcoming = pendingRoutines.slice(0, 3);
  const hasMore = pendingRoutines.length > 3;
  const completedCount = aquariumRoutines.filter((r) => r.status === 'concluida').length;
  const progress = aquariumRoutines.length > 0 ? completedCount / aquariumRoutines.length : 0;
  const overdueCount = pendingRoutines.filter((r) => {
    const d = new Date(r.nextDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return d.getTime() < today.getTime();
  }).length;
  const summary = [
    `${pendingRoutines.length} pendente${pendingRoutines.length !== 1 ? 's' : ''}`,
    ...(overdueCount > 0 ? [`${overdueCount} atrasada${overdueCount !== 1 ? 's' : ''}`] : []),
  ].join(' · ');

  const upcomingTasks: TaskItemData[] = upcoming.map((r) => {
    const CatIcon = CATEGORY_ICONS[routineCategory(r.type)];
    const due = routineDue(r.nextDate, isCriticalRoutine(r.type), colors);
    return {
      id: r.id,
      title: routineLabel(r),
      subtitle: (
        <Text variant="caption" color={due.color}>
          {formatDate(r.nextDate)} · {due.text}
        </Text>
      ),
      icon: <CatIcon size={18} color={colors.primary} />,
      iconBg: colors.primarySubtle,
      onPress: () => router.push(`/rotina?id=${r.id}`),
    };
  });

  // Mantém o contexto global sempre alinhado com o aquário ativo do Dashboard.
  useEffect(() => {
    if (safeSelectedId && safeSelectedId !== selectedId) setSelectedId(safeSelectedId);
  }, [safeSelectedId, selectedId, setSelectedId]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    if (user?.uid) {
      queryClient.invalidateQueries({ queryKey: ['aquariums', user.uid] });
      queryClient.invalidateQueries({
        queryKey: ['measurements', user.uid, safeSelectedId],
      });
      queryClient.invalidateQueries({ queryKey: ['rotinas', user.uid] });
    }
    setRefreshing(false);
  };

  if (isLoading) return <DashboardSkeleton />;
  if (isError) return <ErrorState message="Erro ao carregar dados." onRetry={refetch} />;

  if (!aquariums || aquariums.length === 0) {
    return (
      <Screen>
        <EmptyState
          icon={<Drops size={48} color={colors.textMuted} />}
          title="Nenhum aquário cadastrado"
          message="Adicione seu primeiro aquário para começar a monitorar seus parâmetros."
          action={
            <Button
              title="Criar primeiro aquário"
              onPress={() => router.push('/criar-aquario')}
              variant="primary"
              icon={<Plus size={18} color={colors.onPrimary} />}
            />
          }
        />
      </Screen>
    );
  }

  const fabActions: FabAction[] = [
    {
      key: 'medicao',
      icon: TestTube,
      label: 'Nova medição',
      desc: 'Registrar parâmetros da água',
      tint: { bg: colors.successBg, fg: colors.success },
      onPress: () => {
        setFabOpen(false);
        router.push(`/(app)/aquarium/${safeSelectedId}/measurements`);
      },
    },
    {
      key: 'aquario',
      icon: Drops,
      label: 'Novo aquário',
      desc: 'Adicionar ao monitoramento',
      tint: { bg: colors.secondary, fg: colors.textPrimary },
      onPress: () => {
        setFabOpen(false);
        router.push('/criar-aquario');
      },
    },
  ];

  return (
    <BlurredScreen>
      <Screen padding={false}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 116 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.textPrimary}
              colors={[colors.textPrimary]}
            />
          }
        >
          <View style={styles.content}>
            <AquariumHeader
              name={selected?.name ?? ''}
              photo={selected?.photo}
              subtitle={
                selected
                  ? `${TYPE_LABELS[selected.type] ?? 'Aquário'} · ${Math.round(selected.volume)} L`
                  : ''
              }
              onPressSelector={() => setPickerOpen(true)}
              onPressNotifications={() => router.push('/notificacoes')}
            />

            {selected ? (
              <View style={styles.grid}>
                <AquariumHealthCardTest
                  score={testSummary.score}
                  status={testSummary.status}
                  detail={testSummary.detail}
                  onPress={
                    selected?.id
                      ? testSummary.noData
                        ? () => router.push(`/(app)/aquarium/${selected.id}/measurements`)
                        : () => router.push(`/aquarium/${selected.id}`)
                      : undefined
                  }
                />

                <View style={styles.statsRow}>
                  <StatCard
                    title="Biomassa"
                    value={testNoFauna ? '—' : testBioPct}
                    valueSuffix={testNoFauna ? undefined : 'de 100%'}
                    footnote={
                      testNoFauna ? 'Cadastre a fauna para estimar' : (testBioMeta?.label ?? '')
                    }
                    footnoteColor={
                      testNoFauna
                        ? colors.textMuted
                        : testBioMeta
                          ? colors[testBioMeta.color]
                          : colors.textMuted
                    }
                    onPress={() => router.push(`/aquarium/${selected.id}`)}
                  />
                  <StatCard
                    title="Parâmetros"
                    value={testParamStats.noData ? '—' : testParamStats.okCount}
                    valueSuffix={
                      testParamStats.noData ? undefined : `de ${testParamStats.presentCount}`
                    }
                    footnote={
                      testParamStats.noData
                        ? 'Sem medições recentes'
                        : testParamStats.badCount > 0
                          ? `${testParamStats.badCount} fora do ideal`
                          : 'Todos no ideal'
                    }
                    footnoteColor={
                      testParamStats.noData
                        ? colors.textMuted
                        : testParamStats.badCount > 0
                          ? colors.danger
                          : colors.success
                    }
                    onPress={() => router.push('/parametros')}
                  />
                </View>
              </View>
            ) : null}

            {selected ? <WeeklySummaryCard aquariumId={selected.id} /> : null}

            {selected ? (
              <TaskListCard
                title="Próximas tarefas"
                tasks={upcomingTasks}
                summary={summary}
                progress={progress}
                actionLabel={hasMore ? 'Ver todas' : undefined}
                onPressAction={hasMore ? () => router.push('/(app)/rotinas') : undefined}
                emptyLabel="Nenhuma tarefa pendente."
              />
            ) : null}

            {selected ? <RecentActivitiesSectionDetail aquarium={selected} /> : null}
          </View>
        </ScrollView>

        <Fab onPress={() => setFabOpen(true)} accessibilityLabel="Ações rápidas" />

        <FabActionSheet visible={fabOpen} actions={fabActions} onClose={() => setFabOpen(false)} />

        <AquariumPicker
          visible={pickerOpen}
          aquariums={aquariums}
          selectedId={safeSelectedId}
          onClose={() => setPickerOpen(false)}
          onSelect={(id) => {
            setSelectedId(id);
            setPickerOpen(false);
          }}
          onAddNew={() => {
            setPickerOpen(false);
            router.push('/criar-aquario');
          }}
        />
      </Screen>
    </BlurredScreen>
  );
}

function FabActionSheet({
  visible,
  actions,
  onClose,
}: {
  visible: boolean;
  actions: FabAction[];
  onClose: () => void;
}) {
  const { colors } = useTheme();

  return (
    <Sheet visible={visible} onClose={onClose} title="Ações rápidas" maxHeight="70%">
      <View style={styles.sheetBody}>
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <TouchableOpacity
              key={action.key}
              accessibilityRole="button"
              accessibilityLabel={action.label}
              onPress={action.onPress}
              style={[styles.actionItem, { borderColor: colors.border }]}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.tint.bg }]}>
                <Icon size={20} color={action.tint.fg} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="body" color={colors.textPrimary} style={{ fontWeight: '600' }}>
                  {action.label}
                </Text>
                <Text variant="caption" color={colors.textMuted}>
                  {action.desc}
                </Text>
              </View>
              <ChevronRight size={16} color={colors.textMuted} />
            </TouchableOpacity>
          );
        })}
      </View>
    </Sheet>
  );
}

function DashboardSkeleton() {
  const { colors } = useTheme();

  const skeletonStyles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: 10,
    },
    stat: {
      flex: 1,
      height: 128,
      borderRadius: 24,
      backgroundColor: colors.surface,
      padding: 20,
      gap: 10,
    },
    hero: {
      height: 176,
      borderRadius: 24,
      padding: 20,
      backgroundColor: colors.surface,
      gap: 16,
    },
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.content}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Skeleton width={44} height={44} borderRadius={22} />
          <View style={{ flex: 1, gap: 4 }}>
            <Skeleton width="50%" height={14} borderRadius={6} />
            <Skeleton width="35%" height={12} borderRadius={6} />
          </View>
        </View>
        <View style={{ gap: 10 }}>
          <View style={skeletonStyles.hero}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Skeleton width={96} height={16} borderRadius={6} />
              <Skeleton width={48} height={20} borderRadius={10} />
            </View>
            <Skeleton width={96} height={40} borderRadius={10} />
            <Skeleton width="100%" height={24} borderRadius={12} />
          </View>
          <View style={skeletonStyles.row}>
            <View style={skeletonStyles.stat}>
              <Skeleton width="60%" height={12} borderRadius={6} />
              <Skeleton width="70%" height={32} borderRadius={8} />
              <Skeleton width="45%" height={12} borderRadius={6} />
            </View>
            <View style={skeletonStyles.stat}>
              <Skeleton width="60%" height={12} borderRadius={6} />
              <Skeleton width="70%" height={32} borderRadius={8} />
              <Skeleton width="45%" height={12} borderRadius={6} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 16,
    paddingHorizontal: 16,
    gap: 24,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  grid: {
    gap: 10,
  },
  sheetBody: {
    padding: 20,
    gap: 8,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
