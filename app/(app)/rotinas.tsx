import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  useWindowDimensions,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { Sparkles, Pen, Check, Trash2, Flask, Checklist } from 'reicon-react-native';
import { Screen } from '../../src/components/ui/Screen';
import { BlurredScreen } from '../../src/components/navigation/blurTarget';
import { Text } from '../../src/components/ui/Text';
import { TopBar } from '../../src/components/ui/TopBar';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { Chip } from '../../src/components/ui/Chip';
import { Fab } from '../../src/components/ui/Fab';
import { List, ListRow } from '../../src/components/ui/List';
import { Card } from '../../src/components/ui/Card';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { TrendChart } from '../../src/components/ui/TrendChart';
import { BottomSheet } from '../../src/components/ui/motion/BottomSheet';
import { RoutineForm } from '../../src/components/routine/RoutineForm';
import { useTheme } from '../../src/theme/ThemeContext';
import { radius } from '../../src/theme';
import {
  useRotinas,
  useUpdateRoutineStatus,
  useDeleteRotina,
  useBulkCreateRotinas,
  useCreateRotina,
} from '../../src/hooks/useRotinas';
import { useAquariums } from '../../src/hooks/useAquariums';
import { useSelectedAquarium } from '../../src/hooks/useSelectedAquarium';
import { useTopBarScroll } from '../../src/hooks/useTopBarScroll';
import {
  useRoutineExecutions,
  useCreateRoutineExecution,
} from '../../src/hooks/useRoutineExecutions';
import { useEffectiveLimits } from '../../src/hooks/useParameterLimits';
import { evaluateParameter, getStatusColor } from '../../src/utils/parameterRules';
import { Routine, RoutineExecution } from '../../src/types/rotina';
import type { ParameterLimits } from '../../src/types/measurement';
import {
  routineCategory,
  CATEGORY_LABELS,
  CATEGORY_ICONS,
  isCriticalRoutine,
  isNumericTest,
  testParamKey,
  routineValueUnit,
  routineLabel,
  frequencyLabel,
  formatDate,
  DEFAULT_ROUTINE_SUGGESTIONS,
  suggestionToRoutineInput,
} from '../../src/utils/routineMeta';
import type { RoutineCategory } from '../../src/utils/routineMeta';

type FrequencyFilter = 'todas' | 'diarias' | 'semanais' | 'mensais';

const FREQUENCY_FILTERS: { key: FrequencyFilter; label: string }[] = [
  { key: 'todas', label: 'Todas' },
  { key: 'diarias', label: 'Diárias' },
  { key: 'semanais', label: 'Semanais' },
  { key: 'mensais', label: 'Mensais' },
];

/** Ordem de exibição das categorias na tela (mais crítica/menos frequente primeiro). */
const CATEGORY_ORDER: RoutineCategory[] = [
  'water',
  'feeding',
  'fertilize',
  'clean',
  'flora',
  'other',
];

/** Dias (relativos) desde uma data ISO até agora. */
function relativeDays(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days <= 0) return 'hoje';
  if (days === 1) return 'ontem';
  return `${days} dias`;
}

/** Feedback de faixa (verde/âmbar/vermelho) ao digitar o valor de um teste. */
function ValueFeedback({
  routine,
  input,
  limits,
}: {
  routine: Routine;
  input: string;
  limits: Record<string, ParameterLimits>;
}) {
  const { colors, isDark } = useTheme();
  const key = testParamKey(routine.type);
  const paramLimits = key ? limits[key] : undefined;
  const parsed = parseFloat(input.replace(',', '.'));
  let feedback: React.ReactNode = null;

  if (key && paramLimits && !isNaN(parsed)) {
    const status = evaluateParameter(parsed, paramLimits);
    const color = getStatusColor(status, isDark ? 'dark' : 'light');
    const label =
      status === 'normal'
        ? 'Dentro do esperado'
        : status === 'warning'
          ? 'Atenção — desvio leve'
          : status === 'critical'
            ? 'Fora do esperado'
            : '—';
    feedback = (
      <View
        style={[styles.feedbackPill, { backgroundColor: color, opacity: 0.12, borderColor: color }]}
      >
        <Text variant="caption" style={[styles.feedbackText, { color }]}>
          {label}
        </Text>
      </View>
    );
  } else if (key && !paramLimits) {
    feedback = (
      <Text variant="caption" color={colors.textMuted}>
        Sem faixa de referência para este parâmetro.
      </Text>
    );
  }

  return feedback ? <View style={styles.feedbackWrap}>{feedback}</View> : null;
}

/** Mini-tendência do valor de uma rotina quando há ≥2 execuções anteriores. */
function ValueHistory({
  routine,
  executions,
  width,
}: {
  routine: Routine;
  executions: RoutineExecution[];
  width: number;
}) {
  const { colors } = useTheme();
  const data = executions
    .filter((e) => e.routineId === routine.id && e.value !== undefined)
    .map((e) => ({
      value: e.value as number,
      label: new Date(e.executedAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
      }),
    }))
    .reverse()
    .slice(0, 20);

  if (data.length < 2) return null;

  const color = colors.primary;

  return (
    <View style={styles.historyWrap}>
      <Text variant="bodySmall" color={colors.textPrimary} style={styles.historyTitle}>
        Evolução do {routineLabel(routine).toLowerCase()}
      </Text>
      <TrendChart data={data} width={width} height={80} color={color} showLabels={false} />
    </View>
  );
}

export default function RotinasScreen() {
  const { colors } = useTheme();
  const { data: routines = [] } = useRotinas();
  const { data: aquariums = [] } = useAquariums();
  const { selectedId } = useSelectedAquarium();
  const updateStatus = useUpdateRoutineStatus();
  const remove = useDeleteRotina();
  const bulkCreate = useBulkCreateRotinas();
  const createRoutine = useCreateRotina();
  const { data: executions = [] } = useRoutineExecutions();
  const createExecution = useCreateRoutineExecution();
  const [filter, setFilter] = useState<FrequencyFilter>('todas');
  const { scrolled, onScroll } = useTopBarScroll();
  const [createOpen, setCreateOpen] = useState(false);
  const [valueModal, setValueModal] = useState<Routine | null>(null);
  const [valueInput, setValueInput] = useState('');
  const { width: windowWidth } = useWindowDimensions();

  const activeAquariumId =
    selectedId && aquariums.some((a) => a.id === selectedId) ? selectedId : null;
  const activeAquarium = aquariums.find((a) => a.id === activeAquariumId);
  const effectiveLimits = useEffectiveLimits(activeAquariumId ?? '');

  /** Reabre uma rotina concluída (volta a pendente). */
  const reopenRoutine = (routine: Routine) => {
    updateStatus.mutate({ id: routine.id, status: 'pendente' });
  };

  /** Registra uma execução e marca a rotina como concluída. */
  const registerExecution = (routine: Routine, value?: number) => {
    createExecution.mutate({
      routineId: routine.id,
      aquariumId: routine.aquariumId,
      type: routine.type,
      executedAt: new Date().toISOString(),
      value,
      unit: routineValueUnit(routine.type) || undefined,
    });
    // Avança a próxima execução e marca como concluída.
    updateStatus.mutate({
      id: routine.id,
      status: 'concluida',
    });
  };

  /** Clique no check: teste numérico abre o modal de valor; demais concluem direto. */
  const onCheck = (routine: Routine) => {
    if (routine.status === 'concluida') {
      reopenRoutine(routine);
      return;
    }
    if (isNumericTest(routine.type)) {
      setValueInput('');
      setValueModal(routine);
      return;
    }
    registerExecution(routine);
  };

  const confirmDelete = (routine: Routine) => {
    Alert.alert('Excluir rotina', `Excluir "${routineLabel(routine)}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => remove.mutate(routine.id),
      },
    ]);
  };

  const matchesFrequency = (freq: Routine['frequency'], f: FrequencyFilter) => {
    if (f === 'diarias') return freq === 'daily';
    if (f === 'semanais') return freq === 'weekly';
    if (f === 'mensais') return freq === 'monthly';
    return true;
  };

  const isToday = (dateStr: string) => {
    const d = new Date(dateStr);
    const t = new Date();
    return (
      d.getFullYear() === t.getFullYear() &&
      d.getMonth() === t.getMonth() &&
      d.getDate() === t.getDate()
    );
  };

  const pending = routines.filter((r) => r.status === 'pendente');
  const completed = routines.filter((r) => r.status === 'concluida');

  const visiblePending = pending.filter(
    (r) => r.aquariumId === activeAquariumId && matchesFrequency(r.frequency, filter)
  );
  const visibleCompleted = completed.filter(
    (r) => r.aquariumId === activeAquariumId && matchesFrequency(r.frequency, filter)
  );

  /** Rotinas pendentes e atrasadas (vencidas antes de hoje). */
  const isOverdue = (nextDate: string) => {
    const d = new Date(nextDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return d.getTime() < today.getTime();
  };
  const todayPending = visiblePending.filter((r) => isToday(r.nextDate));
  const totalVisible = visiblePending.length + visibleCompleted.length;
  const donePct = totalVisible > 0 ? Math.round((visibleCompleted.length / totalVisible) * 100) : 0;
  // Rotinas críticas atrasadas (nomes) para listar no painel.
  const overdueCritical = visiblePending.filter(
    (r) => isCriticalRoutine(r.type) && isOverdue(r.nextDate)
  );
  const summaryStatus =
    overdueCritical.length > 0
      ? 'Atenção à qualidade da água'
      : todayPending.length > 0
        ? 'Você tem tarefas para hoje'
        : visiblePending.length > 0
          ? 'Algumas tarefas pendentes'
          : 'Tudo em dia';
  const summaryTone = overdueCritical.length > 0 ? colors.danger : colors.primary;

  // Próxima ação: a pendente mais urgente (vencida > hoje > datas futuras), para contexto imediato.
  const nextAction: Routine | null = (() => {
    const pendingVisible = visiblePending;
    if (pendingVisible.length === 0) return null;
    return [...pendingVisible].sort(
      (a, b) => new Date(a.nextDate).getTime() - new Date(b.nextDate).getTime()
    )[0];
  })();

  const due = (nextDate: string, critical: boolean): { text: string; color: string } => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const d = new Date(nextDate);
    const diffDays = Math.ceil((d.getTime() - today.getTime()) / 86400000);
    if (diffDays < 0)
      return critical
        ? { text: `${Math.abs(diffDays)}d atrasado`, color: colors.danger }
        : { text: `${Math.abs(diffDays)}d atrasado`, color: colors.warning };
    if (diffDays === 0) return { text: 'Hoje', color: colors.warning };
    if (diffDays === 1) return { text: 'Amanhã', color: colors.textSecondary };
    return { text: `Em ${diffDays}d`, color: colors.textMuted };
  };
  const nextActionDue = nextAction
    ? due(nextAction.nextDate, isCriticalRoutine(nextAction.type))
    : null;

  // Agrupa as rotinas pendentes por categoria (ordem definida).
  const pendingByCategory = CATEGORY_ORDER.map((cat) => ({
    category: cat,
    items: visiblePending.filter((r) => routineCategory(r.type) === cat),
  })).filter((g) => g.items.length > 0);

  const renderRow = (routine: Routine, showCheck: boolean) => {
    const cat = routineCategory(routine.type);
    const CatIcon = CATEGORY_ICONS[cat];
    const dueInfo = due(routine.nextDate, isCriticalRoutine(routine.type));
    const checked = routine.status === 'concluida';
    const execs = executions.filter((e) => e.routineId === routine.id);
    const lastExec = execs[0];
    const numericTest = isNumericTest(routine.type);

    return (
      <ListRow
        key={routine.id}
        title={routineLabel(routine)}
        icon={<CatIcon size={18} color={colors.primary} />}
        iconBg={colors.primarySubtle}
        onPress={() => router.push(`/rotina?id=${routine.id}`)}
        accessibilityLabel={`Abrir detalhes de ${routineLabel(routine)}`}
        subtitle={
          <View style={styles.rowMeta}>
            <Text variant="caption" color={colors.textSecondary}>
              {frequencyLabel(routine.frequency, routine.frequencyDays)}
            </Text>
            <Text variant="caption" color={dueInfo.color} style={styles.rowDue}>
              {formatDate(routine.nextDate)} · {dueInfo.text}
            </Text>
            {lastExec ? (
              <Text variant="caption" color={colors.textMuted}>
                última: há {relativeDays(lastExec.executedAt)}
                {lastExec.value !== undefined ? ` · ${lastExec.value}${lastExec.unit || ''}` : ''}
              </Text>
            ) : null}
          </View>
        }
        trailing={
          <View style={styles.rowActions}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Editar rotina"
              onPress={() => router.push(`/editar-rotina?id=${routine.id}`)}
              style={[
                styles.smallAction,
                { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
              ]}
            >
              <Pen size={15} color={colors.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Excluir rotina"
              onPress={() => confirmDelete(routine)}
              style={[
                styles.smallAction,
                { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
              ]}
            >
              <Trash2 size={15} color={colors.danger} />
            </TouchableOpacity>
            {showCheck && (
              <TouchableOpacity
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                accessibilityLabel={
                  checked
                    ? 'Reabrir rotina'
                    : numericTest
                      ? `Marcar como concluída e registrar ${routineLabel(routine)}`
                      : 'Marcar como concluída'
                }
                onPress={() => onCheck(routine)}
                style={[
                  styles.bigCheck,
                  {
                    borderColor: checked ? colors.primary : colors.borderStrong,
                    backgroundColor: checked ? colors.primary : colors.surfaceSecondary,
                  },
                ]}
              >
                {checked && <Check size={22} color={colors.onPrimary} />}
              </TouchableOpacity>
            )}
          </View>
        }
      />
    );
  };

  // Estado: nenhum aquário cadastrado.
  if (aquariums.length === 0) {
    return (
      <BlurredScreen>
        <Screen padding={false} safeArea={false}>
          <TopBar title="Rotinas" titleSize="lg" showBack={false} />
          <EmptyState
            icon={<Sparkles size={40} color={colors.textMuted} />}
            title="Nenhum aquário cadastrado"
            message="Crie um aquário para começar a gerenciar suas rotinas de manutenção."
            action={
              <Button
                title="Criar aquário"
                onPress={() => router.push('/criar-aquario')}
                variant="primary"
                size="lg"
                style={{ width: '100%' }}
              />
            }
          />
        </Screen>
      </BlurredScreen>
    );
  }

  // Estado: nenhum aquário selecionado (contexto ausente).
  if (!activeAquariumId || !activeAquarium) {
    return (
      <BlurredScreen>
        <Screen padding={false} safeArea={false}>
          <TopBar title="Rotinas" titleSize="lg" showBack={false} />
          <EmptyState
            icon={<Sparkles size={40} color={colors.textMuted} />}
            title="Selecione um aquário"
            message="Selecione um aquário no Dashboard para ver e gerenciar as rotinas dele."
            action={
              <Button
                title="Ir para o Dashboard"
                onPress={() => router.push('/')}
                variant="primary"
                size="lg"
                style={{ width: '100%' }}
              />
            }
          />
        </Screen>
      </BlurredScreen>
    );
  }

  const noRoutines = visiblePending.length === 0 && visibleCompleted.length === 0;

  return (
    <BlurredScreen>
      <Screen padding={false} safeArea={false}>
        <TopBar
          title="Rotinas"
          titleSize="lg"
          showBack={false}
          scrolled={scrolled}
          subtitle={activeAquarium.name}
        />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          onScroll={onScroll}
          scrollEventThrottle={32}
        >
          <Card style={styles.summary}>
            <View style={styles.summaryHead}>
              <View style={[styles.summaryIconWrap, { backgroundColor: colors.primarySubtle }]}>
                <Checklist size={26} color={summaryTone} />
              </View>
              <View style={styles.summaryTitleWrap}>
                <Text variant="body" color={summaryTone} style={styles.summaryTitle}>
                  {summaryStatus}
                </Text>
                <Text variant="caption" color={colors.textMuted}>
                  {donePct}% concluído · {visiblePending.length} pendente
                  {visiblePending.length !== 1 ? 's' : ''}
                </Text>
              </View>
            </View>
            <ProgressBar
              value={totalVisible ? visibleCompleted.length / totalVisible : 0}
              height={6}
            />
            {nextAction ? (
              <View style={styles.summaryAction}>
                <View
                  style={[styles.summaryActionIcon, { backgroundColor: colors.surfaceSecondary }]}
                >
                  {(() => {
                    const cat = routineCategory(nextAction.type);
                    const CatIcon = CATEGORY_ICONS[cat];
                    return <CatIcon size={14} color={colors.primary} />;
                  })()}
                </View>
                <Text
                  variant="caption"
                  color={colors.textSecondary}
                  numberOfLines={1}
                  style={styles.summaryActionText}
                >
                  <Text
                    variant="caption"
                    color={colors.textSecondary}
                    style={styles.summaryActionLabel}
                  >
                    Próxima ·{' '}
                  </Text>
                  {routineLabel(nextAction)}
                  {' · '}
                </Text>
                <Text
                  variant="caption"
                  color={nextActionDue?.color ?? colors.textMuted}
                  style={{ fontWeight: '600' }}
                >
                  {nextActionDue?.text}
                </Text>
              </View>
            ) : null}
            {overdueCritical.length > 0 ? (
              <View style={styles.summaryCritical}>
                <Flask size={15} color={colors.danger} />
                <Text
                  variant="caption"
                  color={colors.dangerText}
                  style={styles.summaryCriticalText}
                >
                  {overdueCritical.map((r) => routineLabel(r)).join(', ')} atrasada
                  {overdueCritical.length > 1 ? 's' : ''}
                </Text>
              </View>
            ) : null}
          </Card>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filters}
            contentContainerStyle={styles.filtersContent}
          >
            {FREQUENCY_FILTERS.map((f) => (
              <Chip
                key={f.key}
                label={f.label}
                selected={filter === f.key}
                onPress={() => setFilter(f.key)}
              />
            ))}
          </ScrollView>

          {noRoutines ? (
            <EmptyState
              icon={<Sparkles size={40} color={colors.textMuted} />}
              title="Nenhuma rotina neste aquário"
              message={`Comece com um conjunto de rotinas padrão ou crie uma do zero para ${activeAquarium.name}.`}
              action={
                <>
                  <Button
                    title="Adicionar rotinas padrão"
                    onPress={() =>
                      bulkCreate.mutate(
                        DEFAULT_ROUTINE_SUGGESTIONS.map((s) =>
                          suggestionToRoutineInput(s, activeAquariumId!)
                        )
                      )
                    }
                    loading={bulkCreate.isPending}
                    variant="primary"
                    style={{ width: '100%' }}
                  />
                  <Button
                    title="Criar rotina personalizada"
                    onPress={() => setCreateOpen(true)}
                    variant="outline"
                    style={{ width: '100%' }}
                  />
                </>
              }
            />
          ) : (
            <>
              {pendingByCategory.map(({ category, items }) => {
                const CatIcon = CATEGORY_ICONS[category];
                return (
                  <View key={category} style={styles.section}>
                    <SectionHeader
                      title={CATEGORY_LABELS[category]}
                      variant="bodySmall"
                      trailing={
                        <View style={styles.categoryTrailing}>
                          <CatIcon size={14} color={colors.textMuted} />
                          <Badge variant="neutral">{items.length}</Badge>
                        </View>
                      }
                    />
                    <List>{items.map((r) => renderRow(r, true))}</List>
                  </View>
                );
              })}

              <View style={styles.section}>
                <SectionHeader
                  title="Concluídas"
                  variant="bodySmall"
                  trailing={<Badge variant="neutral">{visibleCompleted.length}</Badge>}
                />
                {visibleCompleted.length > 0 ? (
                  <List>{visibleCompleted.map((r) => renderRow(r, false))}</List>
                ) : (
                  <Text variant="caption" color={colors.textMuted} style={styles.sectionEmpty}>
                    Nenhuma tarefa concluída ainda.
                  </Text>
                )}
              </View>
            </>
          )}
        </ScrollView>

        <Fab onPress={() => setCreateOpen(true)} accessibilityLabel="Nova rotina" />

        {/* Modal de registro de valor de teste de rotina */}
        <BottomSheet
          visible={!!valueModal}
          onClose={() => setValueModal(null)}
          title={valueModal ? routineLabel(valueModal) : undefined}
          maxHeight="85%"
        >
          {valueModal && (
            <View style={styles.sheet}>
              {/* Feedback de faixa do valor digitado */}
              <ValueFeedback routine={valueModal} input={valueInput} limits={effectiveLimits} />

              <View style={styles.valueRow}>
                <TextInput
                  value={valueInput}
                  onChangeText={setValueInput}
                  keyboardType="decimal-pad"
                  placeholder={routineValueUnit(valueModal.type) || '0'}
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.valueInput,
                    { color: colors.textPrimary, borderColor: colors.border },
                  ]}
                  accessibilityLabel={routineLabel(valueModal)}
                />
                {routineValueUnit(valueModal.type) ? (
                  <Text variant="bodySmall" color={colors.textMuted}>
                    {routineValueUnit(valueModal.type)}
                  </Text>
                ) : null}
              </View>

              {/* Mini-tendência quando houver ≥2 valores anteriores */}
              <ValueHistory routine={valueModal} executions={executions} width={windowWidth - 64} />

              <Button
                title="Concluir e salvar"
                size="lg"
                variant="primary"
                style={{ width: '100%', marginTop: 8 }}
                onPress={() => {
                  const parsed = parseFloat(valueInput.replace(',', '.'));
                  if (valueInput.trim() === '' || isNaN(parsed)) {
                    Alert.alert('Valor inválido', 'Informe um valor para o teste.');
                    return;
                  }
                  registerExecution(valueModal, parsed);
                  setValueModal(null);
                }}
              />
            </View>
          )}
        </BottomSheet>

        {/* Modal de criação de nova rotina */}
        <BottomSheet
          visible={createOpen}
          onClose={() => setCreateOpen(false)}
          title="Nova rotina"
          maxHeight="90%"
        >
          <View style={styles.createSheet}>
            <RoutineForm
              initial={null}
              submitLabel="Salvar rotina"
              submitIcon={<Check size={18} color={colors.onPrimary} />}
              loading={createRoutine.isPending}
              onSubmit={(data) =>
                createRoutine.mutate(data, { onSuccess: () => setCreateOpen(false) })
              }
            />
          </View>
        </BottomSheet>
      </Screen>
    </BlurredScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 16,
    paddingBottom: 120,
    paddingHorizontal: 16,
  },
  summary: {
    padding: 14,
    gap: 10,
  },
  summaryHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  summaryIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTitleWrap: {
    flex: 1,
    gap: 1,
  },
  summaryTitle: {
    fontWeight: '600',
  },
  summaryCritical: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  summaryCriticalText: {
    flex: 1,
    fontWeight: '600',
  },
  summaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  summaryActionIcon: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  summaryActionText: {
    flex: 1,
  },
  summaryActionLabel: {
    fontWeight: '600',
  },
  filters: {
    marginTop: 16,
    marginHorizontal: -16,
  },
  filtersContent: {
    gap: 8,
    paddingHorizontal: 16,
  },
  section: {
    marginTop: 24,
  },
  sectionEmpty: {
    paddingVertical: 8,
  },
  rowMeta: {
    gap: 1,
  },
  rowDue: {
    fontWeight: '600',
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  smallAction: {
    width: 30,
    height: 30,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigCheck: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  categoryTrailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sheet: {
    padding: 20,
    gap: 12,
  },
  createSheet: {
    height: 460,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  valueInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minWidth: 120,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '600',
  },
  feedbackWrap: {
    alignItems: 'center',
  },
  feedbackPill: {
    borderRadius: 9999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  feedbackText: {
    fontWeight: '600',
  },
  historyWrap: {
    gap: 6,
  },
  historyTitle: {
    fontWeight: '600',
  },
});
