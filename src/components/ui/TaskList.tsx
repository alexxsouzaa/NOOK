import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { List, ListRow } from './List';
import { Checkbox } from './Checkbox';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';

export interface TaskListOption<K extends string = string> {
  key: K;
  label: string;
}

export interface TaskListProps<K extends string = string> {
  /** Título do cabeçalho (ex.: "Parâmetros"). */
  title: string;
  /** Nome do item usado na caption descritiva (ex.: "parâmetros"). */
  itemLabel?: string;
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
 * Lista de seleção com checkbox — título, caption descritiva e linhas com
 * checkbox. Preenche o corpo do BottomSheet (View com flex: 1).
 * Respeita limites mínimo/máximo de seleção: linhas bloqueadas recebem
 * opacidade reduzida e ficam não-interativas.
 */
export function TaskList<K extends string = string>({
  title,
  itemLabel = 'itens',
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
      <Text variant="h2" color={colors.textPrimary} style={styles.title}>
        {title}
      </Text>
      {Number.isFinite(max) ? (
        <Text variant="body" color={colors.textMuted}>
          Escolha entre {min} e {max} {itemLabel} ({selected.length} de {max} selecionados)
        </Text>
      ) : null}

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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing[3],
    paddingTop: spacing[1],
    paddingBottom: spacing[4],
    paddingHorizontal: spacing[4],
  },
  title: {
    fontWeight: '700',
  },
  rowDisabled: {
    opacity: 0.4,
  },
});
