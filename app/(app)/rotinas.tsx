import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Sparkles, Pen, Plus, Check, Trash2 } from 'reicon-react-native';
import { Screen } from '../../src/components/ui/Screen';
import { BlurredScreen } from '../../src/components/navigation/blurTarget';
import { Text } from '../../src/components/ui/Text';
import { TopBar } from '../../src/components/ui/TopBar';
import { Badge } from '../../src/components/ui/Badge';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Button } from '../../src/components/ui/Button';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { useTheme } from '../../src/theme/ThemeContext';
import { useRotinas, useUpdateRoutineStatus, useDeleteRotina } from '../../src/hooks/useRotinas';
import { useAquariums } from '../../src/hooks/useAquariums';
import { useSelectedAquarium } from '../../src/hooks/useSelectedAquarium';
import { useTopBarScroll } from '../../src/hooks/useTopBarScroll';
import { Routine } from '../../src/types/rotina';
import { routineIcon, routineLabel, frequencyLabel, formatDate } from '../../src/utils/routineMeta';

export default function RotinasScreen() {
  const { colors } = useTheme();
  const { data: routines = [] } = useRotinas();
  const { data: aquariums = [] } = useAquariums();
  const updateStatus = useUpdateRoutineStatus();
  const remove = useDeleteRotina();
  const [filter, setFilter] = useState<'todas' | 'diarias' | 'semanais' | 'mensais'>('todas');
  const { scrolled, onScroll } = useTopBarScroll();
  const { selectedId, setSelectedId } = useSelectedAquarium();
  const [showAll, setShowAll] = useState(false);

  const activeAquariumId =
    showAll || !selectedId || !aquariums.some((a) => a.id === selectedId) ? null : selectedId;

  const selectAquarium = (id: string | null) => {
    if (id) {
      setShowAll(false);
      setSelectedId(id);
    } else {
      setShowAll(true);
    }
  };

  const matchesAquarium = (r: Routine) =>
    activeAquariumId === null || r.aquariumId === activeAquariumId;
  const aquariumName = (id: string) =>
    aquariums.find((a) => a.id === id)?.name ?? 'Aquário removido';

  const pending = routines.filter((r) => r.status === 'pendente');
  const completed = routines.filter((r) => r.status === 'concluida');

  const matchesFrequency = (freq: Routine['frequency']) => {
    if (filter === 'diarias') return freq === 'daily';
    if (filter === 'semanais') return freq === 'weekly';
    if (filter === 'mensais') return freq === 'monthly';
    return true;
  };

  const visiblePending = pending.filter((r) => matchesAquarium(r) && matchesFrequency(r.frequency));
  const visibleCompleted = completed.filter(
    (r) => matchesAquarium(r) && matchesFrequency(r.frequency)
  );

  const isToday = (dateStr: string) => {
    const d = new Date(dateStr);
    const t = new Date();
    return (
      d.getFullYear() === t.getFullYear() &&
      d.getMonth() === t.getMonth() &&
      d.getDate() === t.getDate()
    );
  };
  const todayCount = pending.filter((r) => isToday(r.nextDate)).length;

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

  const getDueText = (nextDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(nextDate);
    const diffDays = Math.ceil((due.getTime() - today.getTime()) / 86400000);
    if (diffDays <= 0) return { text: 'Hoje', color: colors.warning };
    if (diffDays === 1) return { text: 'Amanhã', color: colors.textSecondary };
    return { text: `Em ${diffDays}d`, color: colors.textMuted };
  };

  const renderRoutine = (routine: Routine, showCheck: boolean) => {
    const Icon = routineIcon(routine.type);
    const due = getDueText(routine.nextDate);

    return (
      <View
        key={routine.id}
        style={[
          styles.routineCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={[styles.routineIcon, { backgroundColor: colors.primarySubtle }]}>
          <Icon size={18} color={colors.primary} />
        </View>
        <View style={styles.routineContent}>
          <Text variant="bodySmall" color={colors.textPrimary} style={styles.routineName}>
            {routineLabel(routine)}
          </Text>
          <Text variant="caption" color={colors.textMuted}>
            {aquariumName(routine.aquariumId)}
          </Text>
          <Text variant="caption" color={colors.textSecondary}>
            {frequencyLabel(routine.frequency, routine.frequencyDays)}
          </Text>
          <Text variant="caption" color={due.color}>
            Próxima: {formatDate(routine.nextDate)}
          </Text>
        </View>
        <View style={styles.routineRight}>
          <Text variant="caption" color={due.color}>
            {due.text}
          </Text>
          <View style={styles.actionsRow}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Editar rotina"
              style={styles.iconBtn}
              onPress={() => router.push(`/editar-rotina?id=${routine.id}`)}
            >
              <Pen size={15} color={colors.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Excluir rotina"
              style={styles.iconBtn}
              onPress={() => confirmDelete(routine)}
            >
              <Trash2 size={15} color={colors.danger} />
            </TouchableOpacity>
            {showCheck && (
              <TouchableOpacity
                accessibilityRole="checkbox"
                accessibilityLabel="Marcar como concluída"
                accessibilityState={{ checked: routine.status === 'concluida' }}
                style={styles.checkHitbox}
                onPress={() => toggleCheck(routine)}
              >
                <View
                  style={[
                    styles.checkButton,
                    { borderColor: colors.border },
                    routine.status === 'concluida' && {
                      backgroundColor: colors.primary,
                      borderColor: colors.primary,
                    },
                  ]}
                >
                  <Check
                    size={12}
                    color={routine.status === 'concluida' ? '#FFFFFF' : 'transparent'}
                  />
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  if (routines.length === 0) {
    return (
      <BlurredScreen>
        <Screen padding={false} safeArea={false}>
          <TopBar title="Rotinas" titleSize="lg" showBack={false} scrolled={scrolled} />
          <View style={styles.emptyWrap}>
            <EmptyState
              icon={<Sparkles size={40} color={colors.textMuted} />}
              title="Nenhuma rotina cadastrada"
              message="Crie uma rotina para acompanhar a manutenção do seu aquário."
            />
            <Button
              title="Criar rotina"
              onPress={() => router.push('/criar-rotina')}
              variant="primary"
              size="lg"
              icon={<Plus size={18} color="#FFFFFF" />}
              style={{ width: '100%' }}
            />
          </View>
        </Screen>
      </BlurredScreen>
    );
  }

  return (
    <BlurredScreen>
      <Screen padding={false} safeArea={false}>
        <TopBar title="Rotinas" titleSize="lg" showBack={false} scrolled={scrolled} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 100 }}
          onScroll={onScroll}
          scrollEventThrottle={32}
        >
          <View
            style={[
              styles.summary,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.summaryItem}>
              <Text variant="h3" color={colors.primary}>
                {pending.length}
              </Text>
              <Text variant="caption" color={colors.textMuted}>
                Pendentes
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text variant="h3" color={colors.primary}>
                {todayCount}
              </Text>
              <Text variant="caption" color={colors.textMuted}>
                Para hoje
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text variant="h3" color={colors.primary}>
                {completed.length}
              </Text>
              <Text variant="caption" color={colors.textMuted}>
                Concluídas
              </Text>
            </View>
          </View>

          {aquariums.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
              <TouchableOpacity
                key="todas"
                accessibilityRole="button"
                accessibilityLabel="Filtrar por todos os aquários"
                accessibilityState={{ selected: activeAquariumId === null }}
                style={[
                  styles.chip,
                  { borderColor: colors.border, backgroundColor: colors.surface },
                  activeAquariumId === null && {
                    backgroundColor: colors.primary,
                    borderColor: colors.primary,
                  },
                ]}
                onPress={() => selectAquarium(null)}
              >
                <Text
                  variant="caption"
                  color={activeAquariumId === null ? '#FFFFFF' : colors.textSecondary}
                >
                  Todos
                </Text>
              </TouchableOpacity>
              {aquariums.map((aq) => {
                const active = activeAquariumId === aq.id;
                return (
                  <TouchableOpacity
                    key={aq.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Filtrar por ${aq.name}`}
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.chip,
                      { borderColor: colors.border, backgroundColor: colors.surface },
                      active && { backgroundColor: colors.primary, borderColor: colors.primary },
                    ]}
                    onPress={() => selectAquarium(aq.id)}
                  >
                    <Text variant="caption" color={active ? '#FFFFFF' : colors.textSecondary}>
                      {aq.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
            {(['todas', 'diarias', 'semanais', 'mensais'] as const).map((f) => (
              <TouchableOpacity
                key={f}
                accessibilityRole="button"
                accessibilityLabel={`Filtrar rotinas por ${f}`}
                accessibilityState={{ selected: filter === f }}
                style={[
                  styles.chip,
                  { borderColor: colors.border, backgroundColor: colors.surface },
                  filter === f && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                onPress={() => setFilter(f)}
              >
                <Text variant="caption" color={filter === f ? '#FFFFFF' : colors.textSecondary}>
                  {f === 'todas'
                    ? 'Todas'
                    : f === 'diarias'
                      ? 'Diárias'
                      : f === 'semanais'
                        ? 'Semanais'
                        : 'Mensais'}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.section}>
            <SectionHeader
              title="Pendentes"
              variant="bodySmall"
              trailing={<Badge variant="neutral">{visiblePending.length}</Badge>}
            />
            {visiblePending.map((r) => renderRoutine(r, true))}
          </View>

          <View style={styles.section}>
            <SectionHeader
              title="Concluídas"
              variant="bodySmall"
              trailing={<Badge variant="neutral">{visibleCompleted.length}</Badge>}
            />
            {visibleCompleted.map((r) => renderRoutine(r, false))}
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Nova rotina"
            style={[styles.addButton, { borderColor: colors.border }]}
            onPress={() => router.push('/criar-rotina')}
          >
            <Plus size={16} color={colors.textMuted} />
            <Text variant="bodySmall" color={colors.textMuted}>
              Nova rotina
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </Screen>
    </BlurredScreen>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    paddingHorizontal: 16,
    marginTop: 24,
    gap: 12,
  },
  summary: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 16,
    marginHorizontal: 16,
    overflow: 'hidden',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    padding: 14,
  },
  filters: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
    marginRight: 8,
    minHeight: 48,
    minWidth: 40,
    justifyContent: 'center',
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  routineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  routineIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  routineContent: {
    flex: 1,
    gap: 1,
  },
  routineName: {
    fontWeight: '500',
  },
  routineRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkHitbox: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 13,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    marginTop: 24,
    marginBottom: 24,
  },
});
