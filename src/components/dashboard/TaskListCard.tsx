import React from 'react';
import { View, TouchableOpacity, Pressable, StyleSheet } from 'react-native';
import { Text } from '../ui/Text';
import { ListCard } from '../ui/ListCard';
import { ProgressBar } from '../ui/ProgressBar';
import { ChevronRight, Checklist } from 'reicon-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';

export interface TaskItemData {
  id: string;
  title: string;
  /** Texto secundário (ex.: vencimento). */
  subtitle?: string;
  /** Cor do subtítulo (ex.: cor de vencimento). */
  subtitleColor?: string;
  /** Ícone da categoria (renderizado no container 20px). */
  icon?: React.ReactNode;
  onPress?: () => void;
}

export interface TaskListCardProps {
  /** Título exibido no cabeçalho do card. */
  title: string;
  tasks: TaskItemData[];
  /** Rótulo da ação no cabeçalho (ex.: "Ver todas"). */
  actionLabel?: string;
  onPressAction?: () => void;
  /** Mensagem quando não há tarefas. */
  emptyLabel?: string;
  /** Resumo curto sob o título (ex.: "3 pendentes · 1 atrasada"). */
  summary?: string;
  /** Progresso (0..1) — exibe uma barra de conclusão entre o resumo e a lista. */
  progress?: number;
}

/**
 * Seção de tarefas baseada no ListCard do design system (Header + Body),
 * mesma estrutura interna do RecentActivitiesSectionDetail:
 * linha customizada com ícone plano, título + subtítulo, chevron,
 * divisores flush (borderTopWidth) e ação "Ver todas" como Pressable.
 */
export function TaskListCard({
  title,
  tasks,
  actionLabel,
  onPressAction,
  emptyLabel = 'Nenhuma tarefa pendente. Crie uma rotina para manter a manutenção em dia.',
  summary,
  progress,
}: TaskListCardProps) {
  const { colors } = useTheme();

  const showSummary = tasks.length > 0 && (summary !== undefined || progress !== undefined);

  return (
    <ListCard>
      <ListCard.Header>
        <View style={styles.headerRow}>
          <View style={styles.headerTitleGroup}>
            <View style={[styles.headerIcon, { backgroundColor: colors.surfaceSecondary }]}>
              <Checklist size={16} color={colors.textPrimary} />
            </View>
            <Text variant="body" style={styles.headerTitle}>
              {title}
            </Text>
          </View>
          {actionLabel && onPressAction ? (
            <Pressable
              onPress={onPressAction}
              hitSlop={14}
              accessibilityRole="button"
              accessibilityLabel={actionLabel}
              style={({ pressed }) => pressed && { opacity: 0.6 }}
            >
              <Text variant="caption" style={[styles.actionLabel, { color: colors.textMuted }]}>
                {actionLabel}
              </Text>
            </Pressable>
          ) : null}
        </View>

        {showSummary ? (
          <View style={styles.summaryBlock}>
            {summary ? (
              <Text variant="caption" style={{ color: colors.textMuted }}>
                {summary}
              </Text>
            ) : null}
            {progress !== undefined ? <ProgressBar value={progress} height={6} animated /> : null}
          </View>
        ) : null}
      </ListCard.Header>

      <ListCard.Body>
        {tasks.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>{emptyLabel}</Text>
        ) : (
          tasks.map((item, i) => (
            <TouchableOpacity
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={item.subtitle ? `${item.title}. ${item.subtitle}` : item.title}
              onPress={item.onPress}
              activeOpacity={0.6}
              style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
            >
              <View style={styles.rowIcon}>{item.icon}</View>
              <View style={styles.rowLines}>
                <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                {item.subtitle ? (
                  <Text
                    style={[styles.rowSubtitle, { color: item.subtitleColor ?? colors.textMuted }]}
                  >
                    {item.subtitle}
                  </Text>
                ) : null}
              </View>
              {item.onPress ? (
                <View style={styles.rowTrailingWrap}>
                  <ChevronRight size={14} color={colors.textMuted} />
                </View>
              ) : null}
            </TouchableOpacity>
          ))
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
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  headerIcon: {
    padding: spacing[2],
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontWeight: '600',
    fontSize: 16,
  },
  actionLabel: {
    fontWeight: '500',
  },
  summaryBlock: {
    marginTop: spacing[2],
    gap: spacing[2],
    paddingBottom: spacing[2],
    // Alinha com o título: ícone (16 + padding 8×2 = 32) + gap do headerTitleGroup (8).
    paddingLeft: 40,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: 12,
  },
  rowIcon: {
    width: 32,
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
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  rowTrailingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 20,
    paddingVertical: 12,
  },
});
