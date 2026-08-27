import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../src/components/ui/Screen';
import { BlurredScreen } from '../../src/components/navigation/blurTarget';
import { Text } from '../../src/components/ui/Text';
import { Heading } from '../../src/components/ui/Heading';
import { Badge } from '../../src/components/ui/Badge';
import { useTheme } from '../../src/theme/ThemeContext';
import { useRotinas, useUpdateRoutineStatus } from '../../src/hooks/useRotinas';
import { Routine } from '../../src/types/rotina';
import { Check, Plus } from 'lucide-react-native';
import { taskIconMap, taskIconColorMap, taskIconBgMap } from '../../src/utils/taskStyles';

export default function RotinasScreen() {
  const { colors } = useTheme();
  const { data: routines = [] } = useRotinas();
  const updateStatus = useUpdateRoutineStatus();
  const [filter, setFilter] = useState<'todas' | 'diarias' | 'semanais' | 'mensais'>('todas');

  const pending = routines.filter((r) => r.status === 'pendente');
  const completed = routines.filter((r) => r.status === 'concluida');

  const matchesFrequency = (freq: string) => {
    const f = freq.toLowerCase();
    if (filter === 'diarias') return f.includes('dia');
    if (filter === 'semanais') return f.includes('semana');
    if (filter === 'mensais') return f.includes('mês') || f.includes('mes');
    return true;
  };

  const visiblePending = pending.filter((r) => matchesFrequency(r.frequency));
  const visibleCompleted = completed.filter((r) => matchesFrequency(r.frequency));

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

  const getDueText = (nextDate: string) => {
    const due = new Date(nextDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((due.getTime() - today.getTime()) / 86400000);

    if (diffDays <= 0) return { text: 'Hoje', color: colors.warning };
    if (diffDays === 1) return { text: 'Amanhã', color: colors.textSecondary };
    return { text: `Em ${diffDays}d`, color: colors.textMuted };
  };

  const renderRoutine = (routine: Routine, showCheck: boolean) => {
    const Icon = taskIconMap[routine.type];
    const due = getDueText(routine.nextDate);

    return (
      <View
        key={routine.id}
        style={[
          styles.routineCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={[styles.routineIcon, { backgroundColor: taskIconBgMap[routine.type] }]}>
          <Icon size={18} color={taskIconColorMap[routine.type]} />
        </View>
        <View style={styles.routineContent}>
          <Text variant="bodySmall" color={colors.textPrimary} style={styles.routineName}>
            {routine.name}
          </Text>
          <Text variant="caption" color={colors.textMuted}>
            {routine.aquarium}
          </Text>
          <Text variant="caption" color={colors.textSecondary}>
            {routine.frequency}
          </Text>
        </View>
        <View style={styles.routineRight}>
          <Text variant="caption" color={due.color}>
            {due.text}
          </Text>
          {showCheck && (
            <TouchableOpacity
              accessibilityRole="checkbox"
              accessibilityLabel={`Marcar "${routine.name}" como ${
                routine.status === 'concluida' ? 'pendente' : 'concluída'
              }`}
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
    );
  };

  return (
    <BlurredScreen>
      <Screen padding={false}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <View style={{ paddingHorizontal: 16 }}>
            <Heading level={2}>Rotinas</Heading>
          </View>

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
            <View style={styles.sectionHeader}>
              <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
                Pendentes
              </Text>
              <Badge variant="neutral">{visiblePending.length}</Badge>
            </View>
            {visiblePending.map((r) => renderRoutine(r, true))}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
                Concluídas
              </Text>
              <Badge variant="neutral">{visibleCompleted.length}</Badge>
            </View>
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
    minHeight: 40,
    minWidth: 40,
    justifyContent: 'center',
  },
  section: {
    marginTop: 24,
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
  },
  routineName: {
    fontWeight: '500',
  },
  routineRight: {
    alignItems: 'flex-end',
    gap: 6,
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
