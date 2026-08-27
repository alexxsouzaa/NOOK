import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Screen } from '../../src/components/ui/Screen';
import { BlurredScreen } from '../../src/components/navigation/blurTarget';
import { Text } from '../../src/components/ui/Text';
import { Button } from '../../src/components/ui/Button';
import { ScoreRing } from '../../src/components/ui/ScoreRing';
import { Skeleton } from '../../src/components/ui/Skeleton';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { ErrorState } from '../../src/components/ui/ErrorState';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuth } from '../../src/hooks/useAuth';
import { useAquariums } from '../../src/hooks/useAquariums';
import { useMeasurements } from '../../src/hooks/useMeasurements';
import { useRotinas } from '../../src/hooks/useRotinas';
import { useAtividades, useCreateAtividade } from '../../src/hooks/useAtividades';
import { useEffectiveLimits } from '../../src/hooks/useParameterLimits';
import { ActivityType } from '../../src/types/atividade';
import { ParameterLimits } from '../../src/types/measurement';
import { aquariumStatusMap } from '../../src/utils/aquariumStatus';
import { taskIconMap, taskIconColorMap, taskIconBgMap } from '../../src/utils/taskStyles';
import {
  User,
  Bell,
  ChevronDown,
  Plus,
  Check,
  Fish,
  Thermometer,
  FlaskConical,
  AlertTriangle,
  Leaf,
  TestTubes,
  ChevronRight,
  Droplets,
  Wrench,
  CheckCircle,
  CalendarCheck,
  Utensils,
  LucideIcon,
} from 'lucide-react-native';

type ParamKey = 'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh';

const PARAM_KEYS: ParamKey[] = ['temperature', 'ph', 'ammonia', 'nitrite', 'nitrate', 'kh'];

function paramIdealRange(
  key: ParamKey,
  limits: Record<string, ParameterLimits>
): { min: number; max: number } {
  const l = limits[key];
  return {
    min: l?.warningMin !== undefined ? l.warningMin : (l?.min ?? 0),
    max: l?.warningMax !== undefined ? l.warningMax : (l?.max ?? 1),
  };
}

const PARAM_UI: Record<ParamKey, { label: string; unit: string }> = {
  temperature: { label: 'Temperatura', unit: '°C' },
  ph: { label: 'pH', unit: '' },
  ammonia: { label: 'Amônia', unit: 'ppm' },
  nitrite: { label: 'Nitrito', unit: 'ppm' },
  nitrate: { label: 'Nitrato', unit: 'ppm' },
  kh: { label: 'KH', unit: 'dKH' },
};

const ACTIVITY_ICONS: Record<ActivityType, LucideIcon> = {
  medicao: TestTubes,
  troca: Droplets,
  alimentacao: Fish,
  manutencao: Wrench,
};

const paramIconFor: Record<ParamKey, LucideIcon> = {
  temperature: Thermometer,
  ph: FlaskConical,
  ammonia: AlertTriangle,
  nitrite: AlertTriangle,
  nitrate: Leaf,
  kh: TestTubes,
};

type FabAction = {
  key: string;
  icon: LucideIcon;
  label: string;
  desc: string;
  tint: { bg: string; fg: string };
  onPress: () => void;
};

export default function DashboardScreen() {
  const { colors, isDark } = useTheme();
  const { user } = useAuth();
  const { data: aquariums, isLoading, isError, refetch } = useAquariums();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const createAtividade = useCreateAtividade();

  const safeSelectedId = selectedId ?? aquariums?.[0]?.id ?? null;
  const selected = aquariums?.find((a) => a.id === safeSelectedId) ?? aquariums?.[0] ?? null;
  const effectiveLimits = useEffectiveLimits(safeSelectedId ?? '');

  const paramTint = (key: ParamKey) => {
    if (key === 'temperature')
      return { bg: colors.dangerBg, fg: isDark ? colors.danger : colors.dangerText };
    if (key === 'ph') return { bg: colors.infoBg, fg: isDark ? colors.info : colors.infoText };
    if (key === 'kh') return { bg: colors.accentLight, fg: colors.accent };
    if (key === 'nitrate')
      return { bg: colors.successBg, fg: isDark ? colors.success : colors.successText };
    return { bg: colors.warningBg, fg: isDark ? colors.warning : colors.warningText };
  };

  const activityTint = (type: ActivityType) => {
    switch (type) {
      case 'medicao':
        return { bg: colors.primarySubtle, fg: isDark ? colors.primary : colors.primaryDark };
      case 'troca':
        return { bg: colors.infoBg, fg: isDark ? colors.info : colors.infoText };
      case 'alimentacao':
        return { bg: colors.successBg, fg: isDark ? colors.success : colors.successText };
      case 'manutencao':
        return { bg: colors.warningBg, fg: isDark ? colors.warning : colors.warningText };
    }
  };

  const { data: latestMeasurements, isLoading: loadingMeasurements } = useMeasurements(
    safeSelectedId || '',
    8
  );
  const latest = latestMeasurements?.[0] ?? null;
  const previous = latestMeasurements?.[1] ?? null;

  const phDelta =
    latest && previous && latest.ph !== undefined && previous.ph !== undefined
      ? latest.ph - previous.ph
      : null;

  const { data: rotinas, refetch: refetchRotinas } = useRotinas();
  const { data: atividades, refetch: refetchAtividades } = useAtividades();

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetch(), refetchRotinas(), refetchAtividades()]);
    setRefreshing(false);
  };

  if (isLoading) return <DashboardSkeleton />;
  if (isError) return <ErrorState message="Erro ao carregar dados." onRetry={refetch} />;

  if (!aquariums || aquariums.length === 0) {
    return (
      <Screen>
        <EmptyState
          icon={<Fish size={48} color={colors.textMuted} />}
          title="Nenhum aquário cadastrado"
          message="Adicione seu primeiro aquário para começar a monitorar seus parâmetros."
          action={
            <Button
              title="Criar primeiro aquário"
              onPress={() => router.push('/criar-aquario')}
              variant="primary"
              icon={<Plus size={18} color="#FFFFFF" />}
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

  const paramKeys = PARAM_KEYS;

  let okCount = 0;
  const paramStates = paramKeys.map((key) => {
    const value = valueFor[key];
    if (value === undefined || value === null) {
      return { key, value, status: 'none' as const };
    }
    const range = paramIdealRange(key, effectiveLimits);
    const ok = value >= range.min && value <= range.max;
    if (ok) okCount++;
    return { key, value, status: ok ? ('ok' as const) : ('bad' as const) };
  });

  const score = latest ? Math.round((okCount / paramKeys.length) * 100) : 0;
  const noData = !latest || loadingMeasurements;
  const criticalParams = paramStates.filter((p) => p.status === 'bad');

  const fabActions: FabAction[] = [
    {
      key: 'medicao',
      icon: TestTubes,
      label: 'Nova medição',
      desc: 'Registrar parâmetros da água',
      tint: { bg: colors.primarySubtle, fg: isDark ? colors.primary : colors.primaryDark },
      onPress: () => {
        setFabOpen(false);
        router.push(`/(app)/aquarium/${safeSelectedId}/measurements`);
      },
    },
    {
      key: 'aquario',
      icon: Fish,
      label: 'Novo aquário',
      desc: 'Adicionar ao monitoramento',
      tint: { bg: colors.infoBg, fg: isDark ? colors.info : colors.infoText },
      onPress: () => {
        setFabOpen(false);
        router.push('/criar-aquario');
      },
    },
    {
      key: 'atividade',
      icon: Utensils,
      label: 'Nova atividade',
      desc: 'Registrar alimentação',
      tint: { bg: colors.successBg, fg: isDark ? colors.success : colors.successText },
      onPress: () => {
        createAtividade.mutate({
          type: 'alimentacao',
          text: 'Alimentação registrada',
          time: 'Agora',
          aquarium: selected?.name ?? 'Aquário',
        });
        setFabOpen(false);
      },
    },
    {
      key: 'lembrete',
      icon: CalendarCheck,
      label: 'Novo lembrete',
      desc: 'Criar rotina de manutenção',
      tint: { bg: colors.warningBg, fg: isDark ? colors.warning : colors.warningText },
      onPress: () => {
        setFabOpen(false);
        router.push('/rotinas');
      },
    },
  ];
  let scoreClass = 'great';
  let verdictText = 'Sem dados';
  let verdictColor = colors.textMuted;
  let descText = 'Registre uma medição para avaliar a saúde do aquário.';
  if (!noData) {
    if (score === 100) {
      scoreClass = 'great';
      verdictText = 'Excelente';
      verdictColor = colors.success;
      descText = 'Todos os parâmetros dentro da faixa ideal. Seu aquário está saudável!';
    } else if (score >= 60) {
      scoreClass = 'good';
      verdictText = 'Bom';
      verdictColor = isDark ? colors.info : colors.infoText;
      descText = 'A maioria dos parâmetros está adequada. Alguns podem precisar de atenção.';
    } else if (score >= 40) {
      scoreClass = 'attention';
      verdictText = 'Atenção';
      verdictColor = isDark ? colors.warning : colors.warningText;
      descText = 'Vários parâmetros fora da faixa ideal. Recomenda-se verificação.';
    } else {
      scoreClass = 'critical';
      verdictText = 'Crítico';
      verdictColor = isDark ? colors.danger : colors.dangerText;
      descText = 'Parâmetros críticos detectados. Ação imediata é necessária.';
    }
  }

  const ringColor =
    scoreClass === 'great'
      ? colors.success
      : scoreClass === 'good'
        ? colors.info
        : scoreClass === 'attention'
          ? colors.warning
          : colors.danger;

  const aquariumStatus = noData
    ? 'sem_dados'
    : scoreClass === 'critical'
      ? 'critico'
      : scoreClass === 'attention'
        ? 'atencao'
        : 'estavel';
  const statusInfo = aquariumStatusMap[aquariumStatus];

  const formatMeasurement = (date: Date | string | undefined) => {
    if (!date) return null;
    const d = new Date(date);
    const diffHours = Math.floor((new Date().getTime() - d.getTime()) / 3600000);
    if (diffHours < 1) return 'Agora';
    if (diffHours < 24) return `há ${diffHours}h`;
    return `há ${Math.floor(diffHours / 24)}d`;
  };

  const getDue = (nextDate: string) => {
    const due = new Date(nextDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((due.getTime() - today.getTime()) / 86400000);
    if (diffDays <= 0) return { text: 'Hoje', urgent: true, today: true };
    if (diffDays === 1) return { text: 'Amanhã', urgent: false, today: false };
    return { text: `Em ${diffDays} dias`, urgent: false, today: false };
  };

  const pendingTasks = (rotinas ?? []).filter((r) => r.status !== 'concluida').slice(0, 4);

  return (
    <BlurredScreen>
      <Screen padding={false}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
        >
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                <User size={20} color="#FFFFFF" />
              </View>
              <View>
                <Text variant="caption" color={colors.textMuted}>
                  Bem-vindo de volta
                </Text>
                <Text variant="body" color={colors.textPrimary} style={styles.headerName}>
                  {user?.displayName || 'Aquarista'}
                </Text>
              </View>
            </View>

            <View style={styles.headerRight}>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={`Trocar aquário (atual: ${selected?.name})`}
                onPress={() => setPickerOpen(true)}
                style={[
                  styles.switcherChip,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={[styles.switcherDot, { backgroundColor: statusInfo.color }]} />
                <Text
                  variant="caption"
                  color={colors.textPrimary}
                  numberOfLines={1}
                  style={styles.switcherName}
                >
                  {selected?.name}
                </Text>
                <ChevronDown size={14} color={colors.textMuted} />
              </TouchableOpacity>

              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Notificações"
                onPress={() => router.push('/notificacoes')}
                style={[
                  styles.notifBtn,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Bell size={20} color={colors.textSecondary} />
                <View style={[styles.notifDot, { backgroundColor: colors.danger }]} />
              </TouchableOpacity>
            </View>
          </View>

          <View
            style={[
              styles.evalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.evalTop}>
              <ScoreRing
                value={noData ? 0 : score}
                color={noData ? colors.borderStrong : ringColor}
                accessibilityLabel={`Saúde do aquário: ${noData ? 'sem dados' : `${score} de 100 pontos, ${verdictText}`}`}
              >
                <Text variant="h3" color={colors.textPrimary} style={styles.evalScore}>
                  {noData ? '--' : score}
                </Text>
                <Text style={[styles.evalUnit, { color: colors.textMuted }]}>pontos</Text>
              </ScoreRing>
              <View style={styles.evalInfo}>
                <View style={styles.evalNameRow}>
                  <Text
                    variant="body"
                    color={colors.textPrimary}
                    style={styles.evalName}
                    numberOfLines={1}
                  >
                    {selected?.name}
                  </Text>
                  <Text style={[styles.evalVolume, { color: colors.textMuted }]}>
                    {selected?.volume} L
                  </Text>
                </View>
                <Text variant="bodySmall" color={verdictColor} style={{ fontWeight: '600' }}>
                  {verdictText}
                </Text>
                <Text variant="caption" color={colors.textMuted} style={styles.evalDesc}>
                  {descText}
                </Text>
              </View>
            </View>
            <View style={[styles.evalMeta, { borderTopColor: colors.borderSubtle }]}>
              <View style={[styles.clockDot, { backgroundColor: colors.primary }]} />
              <Text variant="caption" color={colors.textFaint}>
                Última medição: {formatMeasurement(latest?.measuredAt) ?? 'sem registro'}
              </Text>
              {phDelta !== null && (
                <Text
                  variant="caption"
                  color={
                    phDelta > 0.05
                      ? isDark
                        ? colors.warning
                        : colors.warningText
                      : phDelta < -0.05
                        ? isDark
                          ? colors.success
                          : colors.successText
                        : colors.textMuted
                  }
                >
                  · pH {phDelta > 0 ? '+' : ''}
                  {phDelta.toFixed(1)}
                </Text>
              )}
              {loadingMeasurements && <ActivityIndicator size="small" color={colors.textMuted} />}
            </View>
          </View>

          {criticalParams.length > 0 && (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={`${criticalParams.length} parâmetros fora do ideal`}
              onPress={() => router.push('/alertas')}
              style={[
                styles.alertBanner,
                { backgroundColor: colors.dangerBg, borderColor: colors.border },
              ]}
            >
              <AlertTriangle size={18} color={isDark ? colors.danger : colors.dangerText} />
              <Text
                variant="bodySmall"
                color={isDark ? colors.danger : colors.dangerText}
                style={{ flex: 1, fontWeight: '500' }}
              >
                {criticalParams.map((p) => PARAM_UI[p.key].label).join(', ')} fora do ideal
              </Text>
              <ChevronRight size={16} color={isDark ? colors.danger : colors.dangerText} />
            </TouchableOpacity>
          )}

          <View style={styles.paramGrid}>
            {paramStates.map((ps) => {
              const ui = PARAM_UI[ps.key];
              const hasValue = ps.status !== 'none';
              const { bg, fg } = paramTint(ps.key);
              const PIcon = paramIconFor[ps.key];

              return (
                <TouchableOpacity
                  key={ps.key}
                  accessibilityRole="button"
                  accessibilityLabel={`${ui.label}: ${ps.value ?? 'sem dado'} ${ui.unit}`}
                  onPress={() => router.push(`/parametros?param=${ps.key}`)}
                  style={[
                    styles.paramCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <View style={[styles.paramIcon, { backgroundColor: bg }]}>
                    <PIcon size={14} color={fg} />
                  </View>
                  <Text style={[styles.paramName, { color: colors.textMuted }]}>{ui.label}</Text>
                  <Text variant="h4" color={colors.textPrimary}>
                    {hasValue ? ps.value : '--'}
                    {ui.unit ? (
                      <Text style={[styles.paramUnit, { color: colors.textMuted }]}>{ui.unit}</Text>
                    ) : null}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text variant="body" color={colors.textPrimary} style={styles.sectionTitle}>
                Testes rápidos
              </Text>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Abrir medição"
                onPress={() => router.push(`/(app)/aquarium/${safeSelectedId}/measurements`)}
              >
                <Text variant="bodySmall" color={colors.primary} style={{ fontWeight: '500' }}>
                  Registrar
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickRow}>
              {paramKeys.map((key) => {
                const ui = PARAM_UI[key];
                const PIcon = paramIconFor[key];
                const { bg, fg } = paramTint(key);
                return (
                  <TouchableOpacity
                    key={key}
                    accessibilityRole="button"
                    accessibilityLabel={`Testar ${ui.label}`}
                    onPress={() => router.push(`/(app)/aquarium/${safeSelectedId}/measurements`)}
                    style={[
                      styles.quickCard,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <View style={[styles.quickIcon, { backgroundColor: bg }]}>
                      <PIcon size={18} color={fg} />
                    </View>
                    <Text
                      variant="bodySmall"
                      color={colors.textPrimary}
                      style={{ fontWeight: '600' }}
                    >
                      {ui.label}
                    </Text>
                    <ChevronRight size={14} color={colors.textMuted} />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text variant="body" color={colors.textPrimary} style={styles.sectionTitle}>
                Próximas tarefas
              </Text>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Ver todas as tarefas"
                onPress={() => router.push('/rotinas')}
              >
                <Text variant="bodySmall" color={colors.primary} style={{ fontWeight: '500' }}>
                  Ver todas
                </Text>
              </TouchableOpacity>
            </View>

            {pendingTasks.map((task) => {
              const Icon = taskIconMap[task.type];
              const due = getDue(task.nextDate);
              return (
                <TouchableOpacity
                  key={task.id}
                  accessibilityRole="button"
                  accessibilityLabel={task.name}
                  onPress={() => router.push('/rotinas')}
                  style={[
                    styles.taskItem,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <View style={[styles.taskIcon, { backgroundColor: taskIconBgMap[task.type] }]}>
                    <Icon size={18} color={taskIconColorMap[task.type]} />
                  </View>
                  <View style={styles.taskContent}>
                    <Text
                      variant="bodySmall"
                      color={colors.textPrimary}
                      style={{ fontWeight: '500' }}
                    >
                      {task.name}
                    </Text>
                    <Text variant="caption" color={colors.textMuted}>
                      {task.aquarium}
                    </Text>
                  </View>
                  <Text
                    variant="caption"
                    color={
                      due.urgent || due.today
                        ? due.urgent
                          ? colors.danger
                          : colors.warning
                        : colors.textMuted
                    }
                    style={{ fontWeight: due.urgent || due.today ? '600' : '400' }}
                  >
                    {due.text}
                  </Text>
                </TouchableOpacity>
              );
            })}

            {pendingTasks.length === 0 && (
              <View
                style={[
                  styles.allDone,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <CheckCircle size={20} color={colors.success} />
                <View style={{ flex: 1 }}>
                  <Text
                    variant="bodySmall"
                    color={colors.textPrimary}
                    style={{ fontWeight: '600' }}
                  >
                    Tudo em dia!
                  </Text>
                  <Text variant="caption" color={colors.textMuted}>
                    Nenhuma tarefa pendente no momento.
                  </Text>
                </View>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text variant="body" color={colors.textPrimary} style={styles.sectionTitle}>
                Últimas atividades
              </Text>
            </View>
            {(atividades ?? []).map((activity) => {
              const Icon = ACTIVITY_ICONS[activity.type];
              const { bg, fg } = activityTint(activity.type);
              return (
                <View
                  key={activity.id}
                  style={[styles.activityItem, { borderBottomColor: colors.borderSubtle }]}
                >
                  <View style={[styles.activityIcon, { backgroundColor: bg }]}>
                    <Icon size={18} color={fg} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="bodySmall" color={colors.textPrimary}>
                      {activity.text}
                    </Text>
                    <Text variant="caption" color={colors.textMuted}>
                      {activity.time} · {activity.aquarium}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Ações rápidas"
          onPress={() => setFabOpen(true)}
          style={[styles.fab, { backgroundColor: colors.primaryDark }]}
          activeOpacity={0.85}
        >
          <Plus size={22} color="#FFFFFF" />
        </TouchableOpacity>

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

function AquariumPicker({
  visible,
  aquariums,
  selectedId,
  onClose,
  onSelect,
  onAddNew,
}: {
  visible: boolean;
  aquariums: { id: string; name: string; volume: number }[];
  selectedId: string | null;
  onClose: () => void;
  onSelect: (id: string) => void;
  onAddNew: () => void;
}) {
  const { colors } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1 }}>
        <TouchableOpacity
          style={styles.sheetOverlay}
          activeOpacity={1}
          onPress={onClose}
          accessibilityLabel="Fechar"
        />
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <View style={[styles.sheetHandle, { backgroundColor: colors.borderStrong }]} />
          <Text variant="h3" color={colors.textPrimary} style={styles.sheetTitle}>
            Trocar aquário
          </Text>
          <ScrollView contentContainerStyle={styles.sheetBody}>
            {aquariums.map((aq) => {
              const active = aq.id === selectedId;
              return (
                <TouchableOpacity
                  key={aq.id}
                  accessibilityRole="button"
                  accessibilityLabel={aq.name}
                  accessibilityState={{ selected: active }}
                  onPress={() => onSelect(aq.id)}
                  style={[
                    styles.pickItem,
                    {
                      backgroundColor: colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <View style={[styles.pickIcon, { backgroundColor: colors.surfaceSecondary }]}>
                    <Fish size={20} color={colors.textMuted} />
                  </View>
                  <View style={styles.pickInfo}>
                    <Text variant="body" color={colors.textPrimary} style={{ fontWeight: '600' }}>
                      {aq.name}
                    </Text>
                    <Text variant="caption" color={colors.textMuted}>
                      {aq.volume} L
                    </Text>
                  </View>
                  {active && <Check size={20} color={colors.primary} />}
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Adicionar novo aquário"
              onPress={onAddNew}
              style={[styles.addNew, { borderColor: colors.border }]}
            >
              <Plus size={18} color={colors.textMuted} />
              <Text variant="bodySmall" color={colors.textMuted}>
                Adicionar novo aquário
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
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
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1 }}>
        <TouchableOpacity
          style={styles.sheetOverlay}
          activeOpacity={1}
          onPress={onClose}
          accessibilityLabel="Fechar"
        />
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <View style={[styles.sheetHandle, { backgroundColor: colors.borderStrong }]} />
          <Text variant="h3" color={colors.textPrimary} style={styles.sheetTitle}>
            Ações rápidas
          </Text>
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
        </View>
      </SafeAreaView>
    </Modal>
  );
}

function DashboardSkeleton() {
  const { colors } = useTheme();
  return (
    <Screen>
      <View style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Skeleton width={44} height={44} borderRadius={22} />
          <View style={{ gap: 6, flex: 1 }}>
            <Skeleton width="40%" height={12} borderRadius={6} />
            <Skeleton width="30%" height={16} borderRadius={6} />
          </View>
        </View>
        <View
          style={{
            borderRadius: 24,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 20,
            flexDirection: 'row',
            gap: 16,
            alignItems: 'flex-start',
          }}
        >
          <Skeleton width={72} height={72} borderRadius={36} />
          <View style={{ gap: 8, flex: 1 }}>
            <Skeleton width="55%" height={14} borderRadius={6} />
            <Skeleton width="40%" height={14} borderRadius={6} />
            <Skeleton width="80%" height={12} borderRadius={6} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <View key={i} style={{ flexBasis: '46%', flexGrow: 1 }}>
              <Skeleton height={110} borderRadius={16} />
            </View>
          ))}
        </View>
        <Skeleton height={48} borderRadius={12} />
        <Skeleton height={48} borderRadius={12} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flexShrink: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerName: {
    fontWeight: '700',
    letterSpacing: -0.02,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  switcherChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 9999,
    borderWidth: 1,
    maxWidth: 150,
    height: 40,
  },
  switcherName: {
    flexShrink: 1,
    fontWeight: '500',
  },
  switcherDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  evalCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    marginTop: 16,
    marginHorizontal: 16,
  },
  evalTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  evalScore: {
    fontFamily: 'monospace',
    lineHeight: 22,
  },
  evalUnit: {
    fontSize: 8,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.06,
    marginTop: 1,
  },
  evalInfo: {
    flex: 1,
    minWidth: 0,
  },
  evalNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  evalName: {
    fontWeight: '700',
    letterSpacing: -0.01,
  },
  evalVolume: {
    fontSize: 11,
    fontFamily: 'monospace',
  },
  evalDesc: {
    marginTop: 6,
    lineHeight: 16,
  },
  evalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  clockDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    opacity: 0.5,
  },
  paramGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 16,
    marginHorizontal: 16,
  },
  paramCard: {
    flexBasis: '46%',
    flexGrow: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  paramIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paramName: {
    fontSize: 13,
    fontWeight: '500',
  },
  paramUnit: {
    fontSize: 12,
    fontWeight: '400',
  },
  section: {
    marginTop: 28,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontWeight: '600',
    letterSpacing: -0.01,
  },
  quickRow: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
    flexGrow: 0,
  },
  quickCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 9999,
    borderWidth: 1,
    marginRight: 8,
  },
  quickIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  taskIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskContent: {
    flex: 1,
  },
  allDone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 96,
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 24,
    maxHeight: '70%',
  },
  sheetHandle: {
    width: 32,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 6,
  },
  sheetTitle: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sheetBody: {
    padding: 20,
    gap: 8,
  },
  pickItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  pickIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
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
  pickInfo: {
    flex: 1,
  },
  addNew: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginTop: 8,
  },
});
