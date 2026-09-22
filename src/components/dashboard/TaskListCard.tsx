import React from 'react';
import { View, TouchableOpacity, Pressable, StyleSheet } from 'react-native';
import { Text } from '../ui/Text';
import { ListCard } from '../ui/ListCard';
import { Button } from '../ui/Button';
import { ChevronRight, Checklist } from 'reicon-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';

export interface TaskItemData {
  id: string;
  title: string;
  /** Texto secundário (ex.: categoria da rotina). */
  subtitle?: string;
  /** Cor do subtítulo (ex.: cor de vencimento). */
  subtitleColor?: string;
  /** Status/vencimento exibido à direita (ex.: "Hoje", "26/09", "20/09 · Atrasada"). */
  trailing?: string;
  /** Cor do status/vencimento (cores semânticas do design system). */
  trailingColor?: string;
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
  /** Mensagem principal quando não há tarefas. */
  emptyLabel?: string;
  /** Dica secundária do estado vazio. */
  emptyHint?: string;
  /** Rótulo do CTA do estado vazio (ex.: "Criar rotina"). */
  emptyActionLabel?: string;
  /** Ação do CTA do estado vazio (ex.: navegar para /criar-rotina). */
  onEmptyAction?: () => void;
  /** Resumo curto sob o título (ex.: "3 pendentes · 1 atrasada"). */
  summary?: string;
}

/**
 * Seção de tarefas baseada no ListCard do design system (Header + Body),
 * mesma estrutura interna do RecentActivitiesSectionDetail:
 * linha customizada com ícone plano, título + subtítulo (categoria),
 * trailing de status/vencimento, chevron, divisores flush (borderTopWidth)
 * e ação "Ver todas" como Pressable.
 */
export function TaskListCard({
  title,
  tasks,
  actionLabel,
  onPressAction,
  emptyLabel = 'Nenhuma tarefa pendente.',
  emptyHint = 'Crie uma rotina para manter a manutenção em dia.',
  emptyActionLabel,
  onEmptyAction,
  summary,
}: TaskListCardProps) {
  const { colors } = useTheme();

  const showSummary = tasks.length > 0 && summary !== undefined;
  const showEmptyAction = emptyActionLabel !== undefined && onEmptyAction !== undefined;

  return (
    <ListCard>
      <ListCard.Header>
        <View style={styles.headerRow}>
          <View style={styles.headerTitleGroup}>
            <View style={[styles.headerIcon, { backgroundColor: colors.surfaceSecondary }]}>
              <Checklist size={32} color={colors.textPrimary} />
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
            <Text variant="caption" style={{ color: colors.textMuted }}>
              {summary}
            </Text>
          </View>
        ) : null}
      </ListCard.Header>

      <ListCard.Body>
        {tasks.length === 0 ? (
          <View style={styles.emptyBlock}>
            <Text style={[styles.emptyText, { color: colors.textPrimary }]}>{emptyLabel}</Text>
            {emptyHint ? (
              <Text style={[styles.emptyHint, { color: colors.textMuted }]}>{emptyHint}</Text>
            ) : null}
            {showEmptyAction ? (
              <Button
                title={emptyActionLabel}
                onPress={onEmptyAction}
                variant="secondary"
                size="sm"
                style={styles.emptyAction}
              />
            ) : null}
          </View>
        ) : (
          tasks.map((item, i) => {
            const accessibilityLabel = [item.title, item.subtitle, item.trailing]
              .filter(Boolean)
              .join('. ');
            return (
              <TouchableOpacity
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={accessibilityLabel}
                onPress={item.onPress}
                activeOpacity={0.6}
                style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
              >
                <View style={styles.rowIcon}>{item.icon}</View>
                <View style={styles.rowLines}>
                  <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                  {item.subtitle ? (
                    <Text
                      style={[
                        styles.rowSubtitle,
                        { color: item.subtitleColor ?? colors.textMuted },
                      ]}
                    >
                      {item.subtitle}
                    </Text>
                  ) : null}
                </View>
                {item.trailing ? (
                  <Text
                    numberOfLines={1}
                    style={[styles.rowTrailing, { color: item.trailingColor ?? colors.textMuted }]}
                  >
                    {item.trailing}
                  </Text>
                ) : null}
                {item.onPress ? (
                  <View style={styles.rowTrailingWrap}>
                    <ChevronRight size={14} color={colors.textMuted} />
                  </View>
                ) : null}
              </TouchableOpacity>
            );
          })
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
    paddingBottom: spacing[2],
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
  rowTrailing: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    maxWidth: 120,
  },
  rowTrailingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  emptyBlock: {
    paddingVertical: 12,
    gap: 4,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  emptyHint: {
    fontSize: 13,
    lineHeight: 20,
  },
  emptyAction: {
    alignSelf: 'flex-start',
    marginTop: spacing[2],
  },
});
