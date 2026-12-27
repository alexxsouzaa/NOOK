import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle, Pressable } from 'react-native';
import { useTheme } from '~/theme/ThemeContext';
import { spacing, radius, typography } from '~/theme';
import { Text } from './Text';
import { ChevronDown } from 'lucide-react-native';

interface ParameterSelectorProps {
  label: string;
  onPress: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Seletor de parâmetro no estilo dropdown/pill.
 * Componente próprio para seleção de parâmetros de tendência,
 * diferentemente do Chip que serve para seleção simples de opções.
 *
 * Exibe o rótulo do parâmetro selecionado à esquerda e um ícone
 * de abertura (ChevronDown) à direita, indicando que abre um modal/opções.
 */
export function ParameterSelector({
  label,
  onPress,
  accessibilityLabel,
  style,
}: ParameterSelectorProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ expanded: false }}
      accessibilityLabel={accessibilityLabel ?? label}
      hitSlop={{ top: 8, bottom: 8, left: 0, right: 0 }}
      style={({ pressed }) => [
        styles.selector,
        { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
        pressed && { backgroundColor: colors.surfaceHover },
        style,
      ]}
    >
      <View style={styles.selectorContent}>
        <Text variant="body" style={styles.selectorLabel} color={colors.textPrimary}>
          {label}
        </Text>
        <View style={styles.paramChevron}>
          <ChevronDown size={16} strokeWidth={2} color={colors.textSecondary} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    minWidth: 120,
    alignSelf: 'flex-start',
  },
  selectorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  selectorLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    flex: 1,
  },
  paramChevron: {
    width: 16,
    height: 16,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing[1],
  },
});
