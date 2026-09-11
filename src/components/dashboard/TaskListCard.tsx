import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../ui/Text';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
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
    <Card style={styles.card}>
      <CardHeader style={styles.header}>
        <View className="flex-row items-center justify-between gap-3">
          <CardTitle>{title}</CardTitle>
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
          <View className="mt-1.5 gap-2">
            {summary ? (
              <Text variant="caption" className="text-muted-foreground">
                {summary}
              </Text>
            ) : null}
            {progress !== undefined ? <ProgressBar value={progress} height={5} animated /> : null}
          </View>
        ) : null}
      </CardHeader>

      <CardContent style={{ marginTop: spacing[1] }}>
        {tasks.length === 0 ? (
          <Text variant="bodySmall" className="px-4 pb-4 text-muted-foreground">
            {emptyLabel}
          </Text>
        ) : (
          <List>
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
                style={{ paddingHorizontal: spacing[4] }}
              />
            ))}
          </List>
        )}
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 0,
  },
  header: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
});
