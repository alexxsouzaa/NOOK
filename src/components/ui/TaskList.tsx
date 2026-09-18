import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { Text } from './Text';
import { ListRow } from './List';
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
 * checkbox renderizadas num FlatList (corpo rolável do BottomSheet).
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
    <BottomSheetFlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
      data={options}
      keyExtractor={(option) => option.key}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text variant="h2" color={colors.textPrimary} style={styles.title}>
            {title}
          </Text>
          {Number.isFinite(max) ? (
            <Text variant="body" color={colors.textMuted}>
              Escolha entre {min} e {max} {itemLabel} ({selected.length} de {max} selecionados)
            </Text>
          ) : null}
        </View>
      }
      renderItem={({ item, index }) => {
        const isSelected = selected.includes(item.key);
        const disabled = isSelected ? atMin : atMax;
        const isLast = index === options.length - 1;
        return (
          <ListRow
            title={item.label}
            style={[disabled && styles.rowDisabled, isLast && styles.rowLast]}
            trailing={
              <Checkbox
                checked={isSelected}
                onCheckedChange={() => onToggle(item.key)}
                disabled={disabled}
                accessibilityLabel={item.label}
              />
            }
            onPress={disabled ? undefined : () => onToggle(item.key)}
            accessibilityLabel={item.label}
          />
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  content: {
    paddingTop: spacing[1],
    paddingBottom: spacing[4],
    paddingHorizontal: spacing[4],
  },
  header: {
    gap: spacing[3],
    marginBottom: spacing[3],
  },
  title: {
    fontWeight: '700',
  },
  rowDisabled: {
    opacity: 0.4,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
});
