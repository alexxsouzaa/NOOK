import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Text';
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
 * checkbox ao lado do texto (padrão CheckboxRow da referência).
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

      <View style={styles.list}>
        {options.map((option, index) => {
          const isSelected = selected.includes(option.key);
          const disabled = isSelected ? atMin : atMax;
          const isLast = index === options.length - 1;
          return (
            <Pressable
              key={option.key}
              accessibilityRole="checkbox"
              accessibilityLabel={option.label}
              accessibilityState={{ checked: isSelected, disabled }}
              onPress={disabled ? undefined : () => onToggle(option.key)}
              style={({ pressed }) => [
                styles.row,
                !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border },
                pressed && !disabled && { backgroundColor: colors.surfaceHover },
                disabled && styles.rowDisabled,
              ]}
            >
              <View style={styles.checkboxWrap}>
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() => onToggle(option.key)}
                  disabled={disabled}
                  accessibilityLabel={option.label}
                />
              </View>
              <Text variant="body" color={colors.textPrimary} style={styles.rowText}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing[3],
  },
  title: {
    fontWeight: '700',
  },
  list: {
    flex: 1,
    justifyContent: 'space-between',
    gap: spacing[0.5],
    paddingBottom: spacing[1],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[3],
  },
  checkboxWrap: {
    marginRight: spacing[3],
    flexShrink: 0,
  },
  rowText: {
    flex: 1,
    fontWeight: '600',
  },
  rowDisabled: {
    opacity: 0.4,
  },
});
