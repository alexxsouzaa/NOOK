import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { List, ListRow } from './List';
import { Checkbox } from './Checkbox';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme';

export interface TaskListOption<K extends string = string> {
  key: K;
  label: string;
}

export interface TaskListProps<K extends string = string> {
  /** Título do cabeçalho (ex.: "Parâmetros"). */
  title: string;
  /** Opções selecionáveis. */
  options: TaskListOption<K>[];
  /** Chaves selecionadas. */
  selected: K[];
  /** Chamado ao alternar uma opção (apenas quando a ação é válida). */
  onToggle: (key: K) => void;
  /** Mínimo de seleções (padrão 0). */
  min?: number;
  /** Máximo de seleções (padrão: sem limite). */
  max?: number;
}

/**
 * Lista de seleção com checkbox — cabeçalho com contador, grupo com borda
 * e linhas com checkbox. Respeita limites mínimo/máximo de seleção:
 * linhas bloqueadas recebem opacidade reduzida e ficam não-interativas.
 */
export function TaskList<K extends string = string>({
  title,
  options,
  selected,
  onToggle,
  min = 0,
  max = Number.POSITIVE_INFINITY,
}: TaskListProps<K>) {
  const { colors } = useTheme();
  const atMin = selected.length <= min;
  const atMax = selected.length >= max;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="caption" color={colors.textMuted} style={styles.caption}>
          {title}
        </Text>
        {Number.isFinite(max) ? (
          <Text variant="caption" color={colors.textMuted}>
            {selected.length} de {max} · mín. {min}
          </Text>
        ) : null}
      </View>

      <View style={[styles.group, { borderColor: colors.border }]}>
        <List>
          {options.map((option) => {
            const isSelected = selected.includes(option.key);
            const disabled = isSelected ? atMin : atMax;
            return (
              <ListRow
                key={option.key}
                title={option.label}
                style={disabled && styles.rowDisabled}
                trailing={
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => onToggle(option.key)}
                    disabled={disabled}
                    accessibilityLabel={option.label}
                  />
                }
                onPress={disabled ? undefined : () => onToggle(option.key)}
                accessibilityLabel={option.label}
              />
            );
          })}
        </List>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[2],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[1],
  },
  caption: {
    textTransform: 'uppercase',
    fontSize: 11,
    fontWeight: '500',
  },
  group: {
    borderWidth: 1,
    borderRadius: radius.md,
    overflow: 'hidden',
    paddingHorizontal: spacing[2],
  },
  rowDisabled: {
    opacity: 0.45,
  },
});
