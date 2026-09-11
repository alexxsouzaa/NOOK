import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../src/hooks/useAuth';
import { router } from 'expo-router';
import { Screen } from '../../src/components/ui/Screen';
import { AquariumHealthCard } from '../../src/components/ui/AquariumHealthCard';
import { BlurredScreen } from '../../src/components/navigation/blurTarget';
import { AquariumPicker } from '../../src/components/aquarium/AquariumPicker';
import { AquariumHeader } from '../../src/components/dashboard/AquariumHeader';
import { StatCard } from '../../src/components/dashboard/StatCard';
import { TaskListCard } from '../../src/components/dashboard/TaskListCard';
import { Text } from '../../src/components/ui/Text';
import { Card, CardContent, CardHeader, CardTitle } from '../../src/components/ui/Card';
import { Alert } from '../../src/components/ui/Alert';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { Button } from '../../src/components/ui/Button';
import { ParameterCard } from '../../src/components/ui/ParameterCard';
import { Fab } from '../../src/components/ui/Fab';
import { Skeleton } from '../../src/components/ui/Skeleton';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { ErrorState } from '../../src/components/ui/ErrorState';
import { Sheet } from '../../src/components/ui/Sheet';
import { useTheme } from '../../src/theme/ThemeContext';
import { ColorTheme } from '../../src/theme/colors';
import { spacing } from '../../src/theme';
import { useAquariums } from '../../src/hooks/useAquariums';
import { useSelectedAquarium } from '../../src/hooks/useSelectedAquarium';
import { useMeasurements } from '../../src/hooks/useMeasurements';
import { useRotinas } from '../../src/hooks/useRotinas';
import { useEffectiveLimits } from '../../src/hooks/useParameterLimits';
import { useRealAlerts } from '../../src/hooks/useRealAlerts';
import { ParameterLimits } from '../../src/types/measurement';
import { Plus, Drops, TestTube, ChevronRight, IconComponent } from 'reicon-react-native';
import { calculateBioload, BIOLOAD_STATUS_META } from '../../src/utils/bioload';
import { healthScore } from '../../src/utils/healthScore';
import { evaluateAllParameters } from '../../src/utils/parameterRules';
import {
  routineLabel,
  isCriticalRoutine,
  routineCategory,
  CATEGORY_ICONS,
  formatDate,
} from '../../src/utils/routineMeta';
import { AquariumType } from '../../src/types/aquarium';

type ParamKey = 'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh';

/** Chaves exibidas na grade do último teste (inclui GH e TDS). */
type GradeParamKey = ParamKey | 'gh' | 'tds';

const PARAM_KEYS: ParamKey[] = ['temperature', 'ph', 'ammonia', 'nitrite', 'nitrate', 'kh'];

const GRADE_PARAM_KEYS: GradeParamKey[] = [
  'temperature',
  'ph',
  'ammonia',
  'nitrite',
  'nitrate',
  'kh',
  'gh',
  'tds',
];

/** Rótulo/atalho de exibição por parâmetro medido. */
const PARAM_UI: Record<GradeParamKey, { label: string; unit: string }> = {
  temperature: { label: 'Temperatura', unit: '°C' },
  ph: { label: 'pH', unit: '' },
  ammonia: { label: 'Amônia', unit: 'ppm' },
  nitrite: { label: 'Nitrito', unit: 'ppm' },
  nitrate: { label: 'Nitrato', unit: 'ppm' },
  kh: { label: 'KH', unit: 'dKH' },
  gh: { label: 'GH', unit: 'dGH' },
  tds: { label: 'TDS', unit: 'ppm' },
};

/** Tempo relativo curto ("há 2h", "ontem") — mesmo formato da tela de alertas. */
function formatRelative(iso: string): string {
  const d = new Date(iso);
  const diffHours = Math.floor((Date.now() - d.getTime()) / 3600000);
  if (diffHours < 1) return 'agora';
  if (diffHours < 24) return `há ${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'ontem';
  return `há ${diffDays}d`;
}

const TYPE_LABELS: Record<AquariumType, string> = {
  freshwater: 'Água doce',
  saltwater: 'Água salgada',
  brackish: 'Salobra',
  paludarium: 'Paludário',
  riparium: 'Ripário',
  vivarium: 'Vivário',
};

/** Faixa ideal (aviso) a partir dos limites; fallback para os limites críticos. */
function idealRange(limits: ParameterLimits): { min: number; max: number } {
  return {
    min: limits.warningMin ?? limits.min,
    max: limits.warningMax ?? limits.max,
  };
}

function paramIdealRange(
  key: ParamKey,
  limits: Record<string, ParameterLimits>
): { min: number; max: number } {
  const l = limits[key];
  if (!l) return { min: 0, max: 1 };
  return idealRange(l);
}

/** Status legível de uma rotina pendente a partir da próxima data. */
function taskDueText(nextDate: string): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(nextDate);
  if (isNaN(d.getTime())) return 'Pendente';
  const diff = Math.ceil((d.getTime() - today.getTime()) / 86400000);
  if (diff < 0) return `Atrasada · ${formatDate(nextDate)}`;
  if (diff === 0) return 'Para hoje';
  if (diff === 1) return 'Amanhã';
  return `Em ${formatDate(nextDate)}`;
}

/** Cor semântica do texto de vencimento de uma tarefa. */
function taskDueTone(nextDate: string, critical: boolean, colors: ColorTheme): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(nextDate);
  if (isNaN(d.getTime())) return colors.textMuted;
  const diff = Math.ceil((d.getTime() - today.getTime()) / 86400000);
  if (diff < 0) return critical ? colors.danger : colors.warning;
  if (diff === 0) return critical ? colors.warning : colors.textSecondary;
  return colors.textMuted;
}

/** Formata número curto sem zeros desnecessários (ex.: 7.2, 0.25). */
function trimNum(value: number): string {
  return String(Math.round(value * 100) / 100);
}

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
  const effectiveLimits = useEffectiveLimits(safeSelectedId ?? '');

  // Mantém o contexto global sempre alinhado com o aquário ativo do Dashboard.
  useEffect(() => {
    if (safeSelectedId && safeSelectedId !== selectedId) setSelectedId(safeSelectedId);
  }, [safeSelectedId, selectedId, setSelectedId]);

  const { data: latestMeasurements } = useMeasurements(safeSelectedId || '', 8);
  const latest = latestMeasurements?.[0] ?? null;

  const { data: routines = [] } = useRotinas();
  const { alerts } = useRealAlerts();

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

  const valueFor: Record<ParamKey, number | undefined> = {
    temperature: latest?.temperature,
    ph: latest?.ph,
    ammonia: latest?.ammonia,
    nitrite: latest?.nitrite,
    nitrate: latest?.nitrate,
    kh: latest?.kh,
  };

  let okCount = 0;
  let presentCount = 0;
  const paramStates = PARAM_KEYS.map((key) => {
    const value = valueFor[key];
    if (value === undefined || value === null) {
      return { key, value, status: 'none' as const };
    }
    presentCount++;
    const range = paramIdealRange(key, effectiveLimits);
    const ok = value >= range.min && value <= range.max;
    if (ok) okCount++;
    return { key, value, status: ok ? ('ok' as const) : ('bad' as const) };
  });

  const score = latest ? healthScore(latest, effectiveLimits) : null;
  const noData = !latest;
  const badParams = paramStates.filter((p) => p.status === 'bad');
  const badCount = badParams.length;
  const healthOk = !noData && badCount === 0;
  const healthStatus = score === null ? 'empty' : score >= 80 ? 'ok' : 'attention';
  const healthDetail =
    score === null
      ? 'Sem medições recentes'
      : score >= 80
        ? 'Estabilidade boa — continua monitorando'
        : score >= 50
          ? 'Água em atenção — revise os testes'
          : 'Saúde crítica — ação recomendada';

  // Biocarga
  const bioload = selected
    ? calculateBioload(selected.volume, selected.fauna ?? [], selected.type)
    : null;
  const bioPct = bioload ? Math.min(bioload.percentage, 100) : 0;
  const bioMeta = bioload ? BIOLOAD_STATUS_META[bioload.status] : null;
  const noFauna = (selected?.fauna?.length ?? 0) === 0;

  // Próximas tarefas (rotinas pendentes do aquário ativo).
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const pendingRoutines = routines
    .filter((r) => r.aquariumId === safeSelectedId && r.status === 'pendente')
    .sort((a, b) => new Date(a.nextDate).getTime() - new Date(b.nextDate).getTime());
  const overdueCount = pendingRoutines.filter(
    (r) => new Date(r.nextDate).getTime() < today.getTime()
  ).length;
  const taskItems = pendingRoutines.slice(0, 5).map((r) => {
    const CatIcon = CATEGORY_ICONS[routineCategory(r.type)];
    const dueText = taskDueText(r.nextDate);
    const critical = isCriticalRoutine(r.type);
    const overdue = new Date(r.nextDate).getTime() < today.getTime();
    const iconColor = overdue ? (critical ? colors.danger : colors.warning) : colors.textSecondary;
    return {
      id: r.id,
      title: routineLabel(r),
      subtitle: (
        <Text
          variant="caption"
          className={overdue && critical ? 'font-semibold' : undefined}
          style={{ color: taskDueTone(r.nextDate, critical, colors) }}
        >
          {dueText}
        </Text>
      ),
      icon: <CatIcon size={18} color={iconColor} />,
      iconBg: overdue && critical ? colors.dangerBg : colors.surfaceSecondary,
      onPress: () => router.push(`/rotina?id=${r.id}`),
    };
  });

  // Alertas de parâmetros do aquário ativo (severidade danger > warning).
  const aquariumAlerts = (alerts ?? [])
    .filter((a) => a.aquariumId === safeSelectedId)
    .sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'danger' ? -1 : 1));
  const hasAlerts = aquariumAlerts.length > 0;

  // Últimas medições do aquário ativo (resumo curto).
  const allMeasurements = latestMeasurements ?? [];
  const lastMeasurement = allMeasurements[0] ?? null;
  const previousMeasurements = allMeasurements.slice(1, 4);

  // Parâmetros do último teste com status, para a grade.
  const lastStatuses = lastMeasurement
    ? evaluateAllParameters(lastMeasurement, effectiveLimits)
    : null;
  const gridParams = lastMeasurement
    ? GRADE_PARAM_KEYS.filter(
        (k) => lastMeasurement[k] !== undefined && lastMeasurement[k] !== null
      )
    : [];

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
              statusLabel={
                noData
                  ? 'Sem dados recentes'
                  : healthOk
                    ? 'Parâmetros ok'
                    : 'Parâmetros fora do ideal'
              }
              onPressSelector={() => setPickerOpen(true)}
              onPressNotifications={() => router.push('/notificacoes')}
            />

            <View style={styles.grid}>
              <AquariumHealthCard
                score={noData ? null : score}
                status={healthStatus}
                detail={healthDetail}
                onPress={
                  selected?.id
                    ? () =>
                        noData
                          ? router.push(`/(app)/aquarium/${selected.id}/measurements`)
                          : router.push(`/aquarium/${selected.id}`)
                    : undefined
                }
              />
              <View style={styles.statsRow}>
                <StatCard
                  title="Biocarga"
                  value={bioPct}
                  valueSuffix="de 100%"
                  footnote={noFauna ? 'Cadastre a fauna para estimar' : (bioMeta?.label ?? '')}
                  onPress={() => selected?.id && router.push(`/aquarium/${selected.id}`)}
                />
                <StatCard
                  title="Parâmetros"
                  value={noData ? '—' : okCount}
                  valueSuffix={`de ${presentCount}`}
                  footnote={
                    noData
                      ? 'Sem medições recentes'
                      : badCount > 0
                        ? `${badCount} fora do ideal`
                        : 'Todos no ideal'
                  }
                  footnoteColor={
                    noData ? colors.textMuted : badCount > 0 ? colors.danger : colors.success
                  }
                  onPress={() => router.push('/parametros')}
                />
              </View>
            </View>

            <View style={styles.section}>
              <TaskListCard
                title="Próximas tarefas"
                tasks={taskItems}
                actionLabel="Ver todas"
                onPressAction={() => router.push('/rotinas')}
                summary={`${pendingRoutines.length} pendente${pendingRoutines.length === 1 ? '' : 's'} · ${overdueCount} atrasada${overdueCount === 1 ? '' : 's'}`}
                progress={
                  pendingRoutines.length > 0
                    ? (pendingRoutines.length - overdueCount) / pendingRoutines.length
                    : 0
                }
              />
            </View>

            {hasAlerts ? (
              <View style={styles.section}>
                <SectionHeader
                  title="Atenção"
                  trailing={
                    <Button
                      title="Ver alertas"
                      variant="ghost"
                      size="sm"
                      style={{ paddingHorizontal: spacing[2] }}
                      textStyle={{ color: colors.textMuted }}
                      onPress={() => router.push('/alertas')}
                    />
                  }
                />
                <View style={styles.alertStack}>
                  {aquariumAlerts.slice(0, 4).map((a, i) => (
                    <Alert
                      key={`${a.parameter}-${i}`}
                      variant={a.severity === 'danger' ? 'danger' : 'warning'}
                      title={`${a.parameter} ${trimNum(a.value)}${a.unit}`}
                      message={`${a.limitText}${a.limitText ? ' · ' : ''}${formatRelative(a.at)}`}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {lastMeasurement ? (
              <View style={styles.section}>
                <Card style={styles.card}>
                  <CardHeader style={styles.cardHeader}>
                    <View className="flex-row items-center justify-between gap-3">
                      <CardTitle>Últimas medições</CardTitle>
                      <Button
                        title="Ver histórico"
                        variant="ghost"
                        size="sm"
                        style={{ marginRight: -spacing[2], marginVertical: -spacing[1] }}
                        textStyle={{ color: colors.textMuted }}
                        onPress={() => router.push('/(app)/historico')}
                      />
                    </View>
                  </CardHeader>
                  <CardContent style={styles.cardContent}>
                    {/* Data/hora do último teste */}
                    <View className="mb-2 flex-row items-baseline justify-between">
                      <Text variant="caption" className="text-muted-foreground">
                        {formatRelative(lastMeasurement.measuredAt.toISOString())}
                      </Text>
                      <Text variant="caption" className="text-muted-foreground">
                        {new Date(lastMeasurement.measuredAt).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Text>
                    </View>

                    {/* Grade de parâmetros do último teste */}
                    {gridParams.length > 0 ? (
                      <View style={styles.paramGrid}>
                        {gridParams.map((k) => {
                          const value = lastMeasurement[k] as number;
                          const status = lastStatuses?.[k] ?? 'no_data';
                          return (
                            <ParameterCard
                              key={k}
                              label={PARAM_UI[k].label}
                              value={trimNum(value)}
                              unit={PARAM_UI[k].unit}
                              outOfRange={status === 'warning' || status === 'critical'}
                              variant="cell"
                              style={styles.paramCell}
                              onPress={() =>
                                router.push(
                                  `/(app)/aquarium/${safeSelectedId}/measurement/${lastMeasurement.id}`
                                )
                              }
                            />
                          );
                        })}
                      </View>
                    ) : null}

                    {/* Histórico recente (datas anteriores) */}
                    {previousMeasurements.length > 0 ? (
                      <View style={styles.prevRow}>
                        <Text variant="caption" className="text-muted-foreground">
                          Anteriores:
                        </Text>
                        {previousMeasurements.map((m) => {
                          const day = new Date(m.measuredAt).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: 'short',
                          });
                          return (
                            <Pressable
                              key={m.id}
                              accessibilityRole="button"
                              accessibilityLabel={`Ver medição de ${day}`}
                              onPress={() =>
                                router.push(`/(app)/aquarium/${safeSelectedId}/measurement/${m.id}`)
                              }
                              style={[
                                styles.prevChip,
                                {
                                  backgroundColor: colors.surfaceSecondary,
                                  borderColor: colors.border,
                                },
                              ]}
                            >
                              <Text variant="caption" color={colors.textSecondary}>
                                {day}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    ) : null}
                  </CardContent>
                </Card>
              </View>
            ) : null}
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
        <View
          style={{
            height: 176,
            borderRadius: 24,
            padding: 20,
            backgroundColor: colors.surface,
            gap: 16,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Skeleton width={72} height={16} borderRadius={6} />
            <Skeleton width={48} height={20} borderRadius={10} />
          </View>
          <Skeleton width={96} height={40} borderRadius={10} />
          <Skeleton width="100%" height={24} borderRadius={12} />
        </View>
        <View style={styles.statsRow}>
          <View
            style={{
              flex: 1,
              height: 128,
              borderRadius: 24,
              backgroundColor: colors.surface,
              padding: 20,
              gap: 10,
            }}
          >
            <Skeleton width="60%" height={12} borderRadius={6} />
            <Skeleton width="70%" height={32} borderRadius={8} />
            <Skeleton width="45%" height={12} borderRadius={6} />
          </View>
          <View
            style={{
              flex: 1,
              height: 128,
              borderRadius: 24,
              backgroundColor: colors.surface,
              padding: 20,
              gap: 10,
            }}
          >
            <Skeleton width="60%" height={12} borderRadius={6} />
            <Skeleton width="70%" height={32} borderRadius={8} />
            <Skeleton width="45%" height={12} borderRadius={6} />
          </View>
        </View>
        <View style={styles.section}>
          <Skeleton width={120} height={18} borderRadius={6} />
          <View style={{ borderRadius: 24, backgroundColor: colors.surface, paddingVertical: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 }}>
              <Skeleton width={36} height={36} borderRadius={18} />
              <View style={{ flex: 1, gap: 4 }}>
                <Skeleton width="70%" height={14} borderRadius={6} />
                <Skeleton width="40%" height={12} borderRadius={6} />
              </View>
            </View>
            <View style={{ height: 1, backgroundColor: colors.divider, marginLeft: 64 }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 }}>
              <Skeleton width={36} height={36} borderRadius={18} />
              <View style={{ flex: 1, gap: 4 }}>
                <Skeleton width="70%" height={14} borderRadius={6} />
                <Skeleton width="40%" height={12} borderRadius={6} />
              </View>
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
  grid: {
    gap: 6,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  section: {
    gap: 8,
  },
  card: {
    padding: 0,
  },
  cardHeader: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  cardContent: {
    marginTop: spacing[1],
    paddingHorizontal: spacing[4],
  },
  alertStack: {
    gap: 8,
  },
  paramGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  paramCell: {
    width: '48.5%',
  },
  prevRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    flexWrap: 'wrap',
  },
  prevChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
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
