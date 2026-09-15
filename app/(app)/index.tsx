import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, RefreshControl, Alert, Pressable } from 'react-native';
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
import { FabActionSheet, type FabAction } from '../../src/components/dashboard/FabActionSheet';
import { AquariumHealthCard } from '../../src/components/ui/AquariumHealthCard';
import { WeeklySummaryCard } from '../../src/components/ui/WeeklySummaryCard';
import { Button } from '../../src/components/ui/Button';
import { Fab } from '../../src/components/ui/Fab';
import { Skeleton } from '../../src/components/ui/Skeleton';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { ErrorState } from '../../src/components/ui/ErrorState';
import { Text } from '../../src/components/ui/Text';
import { useTheme } from '../../src/theme/ThemeContext';
import { radius, spacing } from '../../src/theme';
import { useAquariums } from '../../src/hooks/useAquariums';
import { useSelectedAquarium } from '../../src/hooks/useSelectedAquarium';
import { useAquariumHealth } from '../../src/hooks/useAquariumHealth';
import { useRotinas } from '../../src/hooks/useRotinas';
import { seedFakeMeasurements } from '../../src/dev/seedFakeMeasurements';
import { BIOLOAD_STATUS_META } from '../../src/utils/bioload';
import {
  routineLabel,
  routineCategory,
  CATEGORY_ICONS,
  formatDate,
  isCriticalRoutine,
  routineDue,
} from '../../src/utils/routineMeta';
import { Plus, Drops, TestTube } from 'reicon-react-native';
import { AquariumType } from '../../src/types/aquarium';

const TYPE_LABELS: Record<AquariumType, string> = {
  freshwater: 'Água doce',
  saltwater: 'Água salgada',
  brackish: 'Salobra',
  paludarium: 'Paludário',
  riparium: 'Ripário',
  vivarium: 'Vivário',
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
  const [seeding, setSeeding] = useState(false);
  const safeSelectedId =
    selectedId && aquariums?.some((a) => a.id === selectedId)
      ? selectedId
      : (aquariums?.[0]?.id ?? null);
  const selected = aquariums?.find((a) => a.id === safeSelectedId) ?? aquariums?.[0] ?? null;

  const {
    healthSummary,
    paramStats,
    bioload,
    measurements,
    recentCount,
    stability,
    isLoading: healthLoading,
    isError: healthError,
  } = useAquariumHealth(selected);
  const bioPct = bioload ? Math.min(bioload.percentage, 100) : 0;
  const bioMeta = bioload ? BIOLOAD_STATUS_META[bioload.status] : null;
  const noFauna = (selected?.fauna?.length ?? 0) === 0;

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
      subtitle: `${formatDate(r.nextDate)} · ${due.text}`,
      subtitleColor: due.color,
      icon: <CatIcon size={16} color={colors.textMuted} />,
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

  const handleSeed = async () => {
    if (!user?.uid || !selected?.id) return;
    setSeeding(true);
    try {
      const count = await seedFakeMeasurements(user.uid, selected.id, 30);
      queryClient.invalidateQueries({
        queryKey: ['measurements', user.uid, selected.id],
      });
      Alert.alert('Dados de teste', `${count} medições criadas nos últimos 30 dias.`);
    } finally {
      setSeeding(false);
    }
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
                <AquariumHealthCard
                  score={healthSummary.score}
                  status={healthSummary.status}
                  detail={healthSummary.detail}
                  recentCount={recentCount}
                  stability={stability}
                  isLoading={healthLoading}
                  isError={healthError}
                  onPress={
                    selected?.id
                      ? healthSummary.noData
                        ? () => router.push(`/(app)/aquarium/${selected.id}/measurements`)
                        : () => router.push(`/aquarium/${selected.id}`)
                      : undefined
                  }
                />

                <View style={styles.statsRow}>
                  <StatCard
                    title="Biomassa"
                    value={noFauna ? '—' : bioPct}
                    valueSuffix={noFauna ? undefined : 'de 100%'}
                    footnote={noFauna ? 'Cadastre a fauna para estimar' : (bioMeta?.label ?? '')}
                    footnoteColor={
                      noFauna
                        ? colors.textMuted
                        : bioMeta
                          ? colors[bioMeta.color]
                          : colors.textMuted
                    }
                    onPress={() => router.push(`/aquarium/${selected.id}`)}
                  />
                  <StatCard
                    title="Parâmetros"
                    value={paramStats.noData ? '—' : paramStats.okCount}
                    valueSuffix={paramStats.noData ? undefined : `de ${paramStats.presentCount}`}
                    footnote={
                      paramStats.noData
                        ? 'Sem medições recentes'
                        : paramStats.badCount > 0
                          ? `${paramStats.badCount} fora do ideal`
                          : 'Todos no ideal'
                    }
                    footnoteColor={
                      paramStats.noData
                        ? colors.textMuted
                        : paramStats.badCount > 0
                          ? colors.danger
                          : colors.success
                    }
                    onPress={() => router.push('/parametros')}
                  />
                </View>
              </View>
            ) : null}

            {selected ? (
              <WeeklySummaryCard
                aquariumId={selected.id}
                measurements={measurements ?? []}
                isLoading={healthLoading}
              />
            ) : null}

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

            {__DEV__ && selected ? (
              <Pressable
                onPress={handleSeed}
                disabled={seeding}
                accessibilityRole="button"
                accessibilityLabel="Gerar dados de teste"
                style={({ pressed }) => [
                  styles.devSeedButton,
                  { borderColor: colors.border, backgroundColor: colors.surface },
                  pressed && styles.devSeedPressed,
                ]}
              >
                <Text variant="caption" color={colors.textMuted}>
                  {seeding ? 'Gerando dados…' : 'DEV · Gerar 30 dias de medições'}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>

        <Fab
          onPress={() => setFabOpen(true)}
          accessibilityLabel="Ações rápidas"
          accessibilityHint="Abre o menu de ações rápidas"
        />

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

function DashboardSkeleton() {
  const { colors } = useTheme();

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
          <View style={[skeletonStyles.hero, { backgroundColor: colors.surface }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Skeleton width={96} height={16} borderRadius={6} />
              <Skeleton width={48} height={20} borderRadius={10} />
            </View>
            <Skeleton width={96} height={40} borderRadius={10} />
            <Skeleton width="100%" height={24} borderRadius={12} />
          </View>
          <View style={skeletonStyles.row}>
            <View style={[skeletonStyles.stat, { backgroundColor: colors.surface }]}>
              <Skeleton width="60%" height={12} borderRadius={6} />
              <Skeleton width="70%" height={32} borderRadius={8} />
              <Skeleton width="45%" height={12} borderRadius={6} />
            </View>
            <View style={[skeletonStyles.stat, { backgroundColor: colors.surface }]}>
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
  devSeedButton: {
    alignItems: 'center',
    paddingVertical: spacing[3],
    borderRadius: radius.card,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  devSeedPressed: {
    opacity: 0.6,
  },
});

const skeletonStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  stat: {
    flex: 1,
    height: 128,
    borderRadius: radius.card,
    padding: 20,
    gap: 10,
  },
  hero: {
    height: 176,
    borderRadius: radius.card,
    padding: 20,
    gap: 16,
  },
});
