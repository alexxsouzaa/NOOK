import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../ui/Text';
import { Button } from '../ui/Button';
import { ListCard } from '../ui/ListCard';
import { List, ListRow } from '../ui/List';
import { ProgressBar } from '../ui/ProgressBar';
import { ChevronRight } from 'reicon-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';

export interface TaskItemData {
  id: string;
  title: string;
  /** Conteúdo secundário (ex.: vencimento) — aceita string ou nó colorido. */
  subtitle?: React.ReactNode;
  /** Ícone da categoria na bolha esquerda. */
  icon?: React.ReactNode;
  /** Cor de fundo da bolha do ícone. */
  iconBg?: string;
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
 * mesmo padrão estrutural do RecentActivitiesSectionDetail.
 */
export function TaskListCard({
  title,
  tasks,
  actionLabel,
  onPressAction,
  emptyLabel = 'Nenhuma tarefa pendente',
  summary,
  progress,
}: TaskListCardProps) {
  const { colors } = useTheme();

  const showSummary = tasks.length > 0 && (summary !== undefined || progress !== undefined);

  return (
    <ListCard>
      <ListCard.Header>
        <View style={styles.headerRow}>
          <Text variant="body" style={styles.headerTitle}>
            {title}
          </Text>
          {actionLabel && onPressAction ? (
            <Button
              title={actionLabel}
              variant="ghost"
              size="sm"
              style={{ marginRight: -spacing[2], marginVertical: -spacing[1] }}
              textStyle={{ color: colors.textMuted }}
              onPress={onPressAction}
            />
          ) : null}
        </View>

        {showSummary ? (
          <View style={styles.summaryBlock}>
            {summary ? (
              <Text variant="caption" style={{ color: colors.textMuted }}>
                {summary}
              </Text>
            ) : null}
            {progress !== undefined ? <ProgressBar value={progress} height={5} animated /> : null}
          </View>
        ) : null}
      </ListCard.Header>

      <ListCard.Body>
        {tasks.length === 0 ? (
          <Text variant="bodySmall" style={[styles.emptyText, { color: colors.textMuted }]}>
            {emptyLabel}
          </Text>
        ) : (
          <List gap={0}>
            {tasks.map((item) => (
              <ListRow
                key={item.id}
                title={item.title}
                subtitle={item.subtitle}
                icon={item.icon}
                iconBg={item.iconBg}
                trailing={
                  item.onPress ? <ChevronRight size={16} color={colors.textMuted} /> : undefined
                }
                onPress={item.onPress}
                style={{ paddingHorizontal: 0 }}
              />
            ))}
          </List>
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
  headerTitle: {
    fontWeight: '600',
    fontSize: 16,
  },
  summaryBlock: {
    marginTop: spacing[1.5],
    gap: spacing[2],
  },
  emptyText: {
    paddingVertical: spacing[3],
  },
});
