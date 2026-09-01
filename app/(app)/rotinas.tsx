import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Sparkles, Pen, Check, Trash2, Flask } from 'reicon-react-native';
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
import { useTheme } from '../../src/theme/ThemeContext';
import { useRotinas, useUpdateRoutineStatus, useDeleteRotina } from '../../src/hooks/useRotinas';
import { useAquariums } from '../../src/hooks/useAquariums';
import { useSelectedAquarium } from '../../src/hooks/useSelectedAquarium';
import { useTopBarScroll } from '../../src/hooks/useTopBarScroll';
import { Routine } from '../../src/types/rotina';
import {
  routineCategory,
  CATEGORY_LABELS,
  CATEGORY_ICONS,
  isCriticalRoutine,
  routineLabel,
  frequencyLabel,
  formatDate,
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

export default function RotinasScreen() {
  const { colors } = useTheme();
  const { data: routines = [] } = useRotinas();
  const { data: aquariums = [] } = useAquariums();
  const { selectedId } = useSelectedAquarium();
  const updateStatus = useUpdateRoutineStatus();
  const remove = useDeleteRotina();
  const [filter, setFilter] = useState<FrequencyFilter>('todas');
  const { scrolled, onScroll } = useTopBarScroll();

  const activeAquariumId =
    selectedId && aquariums.some((a) => a.id === selectedId) ? selectedId : null;
  const activeAquarium = aquariums.find((a) => a.id === activeAquariumId);

  const toggleCheck = (routine: Routine) => {
    updateStatus.mutate({
      id: routine.id,
      status: routine.status === 'pendente' ? 'concluida' : 'pendente',
    });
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
  const todayCount = pending.filter((r) => isToday(r.nextDate)).length;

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
  /** Nº de rotinas pendentes classificadas como críticas (afetam a qualidade da água). */
  const criticalCount = visiblePending.filter(
    (r) => isCriticalRoutine(r.type) && isOverdue(r.nextDate)
  ).length;

  const due = (nextDate: string): { text: string; color: string } => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const d = new Date(nextDate);
    const diffDays = Math.ceil((d.getTime() - today.getTime()) / 86400000);
    if (diffDays <= 0) return { text: 'Hoje', color: colors.warning };
    if (diffDays === 1) return { text: 'Amanhã', color: colors.textSecondary };
    return { text: `Em ${diffDays}d`, color: colors.textMuted };
  };

  // Agrupa as rotinas pendentes por categoria (ordem definida).
  const pendingByCategory = CATEGORY_ORDER.map((cat) => ({
    category: cat,
    items: visiblePending.filter((r) => routineCategory(r.type) === cat),
  })).filter((g) => g.items.length > 0);

  const renderRow = (routine: Routine, showCheck: boolean) => {
    const cat = routineCategory(routine.type);
    const CatIcon = CATEGORY_ICONS[cat];
    const dueInfo = due(routine.nextDate);
    const checked = routine.status === 'concluida';

    return (
      <ListRow
        key={routine.id}
        title={routineLabel(routine)}
        icon={<CatIcon size={18} color={colors.primary} />}
        iconBg={colors.primarySubtle}
        subtitle={
          <View style={styles.rowMeta}>
            <Text variant="caption" color={colors.textSecondary}>
              {frequencyLabel(routine.frequency, routine.frequencyDays)}
            </Text>
            <Text variant="caption" color={dueInfo.color} style={styles.rowDue}>
              {formatDate(routine.nextDate)} · {dueInfo.text}
            </Text>
          </View>
        }
        trailing={
          <View style={styles.rowActions}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Editar rotina"
              onPress={() => router.push(`/editar-rotina?id=${routine.id}`)}
              style={[styles.smallAction, { backgroundColor: colors.surfaceSecondary }]}
            >
              <Pen size={15} color={colors.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Excluir rotina"
              onPress={() => confirmDelete(routine)}
              style={[styles.smallAction, { backgroundColor: colors.surfaceSecondary }]}
            >
              <Trash2 size={15} color={colors.danger} />
            </TouchableOpacity>
            {showCheck && (
              <TouchableOpacity
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                accessibilityLabel={checked ? 'Reabrir rotina' : 'Marcar como concluída'}
                onPress={() => toggleCheck(routine)}
                style={[
                  styles.bigCheck,
                  { borderColor: checked ? colors.primary : colors.borderStrong },
                  checked && { backgroundColor: colors.primary },
                ]}
              >
                {checked && <Check size={22} color="#FFFFFF" />}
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
            <View style={styles.summaryItem}>
              <Text variant="h3" color={colors.primary}>
                {pending.length}
              </Text>
              <Text variant="caption" color={colors.textMuted}>
                Pendentes
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text variant="h3" color={colors.primary}>
                {todayCount}
              </Text>
              <Text variant="caption" color={colors.textMuted}>
                Para hoje
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text variant="h3" color={colors.primary}>
                {completed.length}
              </Text>
              <Text variant="caption" color={colors.textMuted}>
                Concluídas
              </Text>
            </View>
          </Card>

          {criticalCount > 0 && (
            <View
              style={[
                styles.criticalAlert,
                { backgroundColor: colors.dangerBg, borderColor: colors.danger },
              ]}
            >
              <Flask size={16} color={colors.danger} />
              <Text variant="caption" color={colors.dangerText} style={styles.criticalAlertText}>
                {criticalCount} rotina{criticalCount > 1 ? 's' : ''} de qualidade da água
                {criticalCount > 1 ? ' estão' : ' está'} atrasada{criticalCount > 1 ? 's' : ''}
              </Text>
            </View>
          )}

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
              message={`Crie uma rotina para acompanhar a manutenção de ${activeAquarium.name}.`}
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

        <Fab onPress={() => router.push('/criar-rotina')} accessibilityLabel="Nova rotina" />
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
    flexDirection: 'row',
    padding: 0,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 14,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: 'transparent',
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
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigCheck: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  criticalAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 14,
  },
  criticalAlertText: {
    flex: 1,
    fontWeight: '600',
  },
  categoryTrailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
