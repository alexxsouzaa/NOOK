import { View, StyleProp, ViewStyle, StyleSheet } from 'react-native';
import { Text } from './Text';
import { PressableScale } from './PressableScale';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';

export interface ParameterCardProps {
  label: string;
  /** Valor já formatado para exibição (ex.: "7.2"); undefined → "--". */
  value?: string;
  unit?: string;
  /** true = valor fora da faixa ideal → borda e valor em danger. */
  outOfRange?: boolean;
  /** "card" (padrão, com borda/elevação) ou "cell" (negra, sem borda — ex.: dentro de outro card). */
  variant?: 'card' | 'cell';
  onPress?: () => void;
  /** Estilo de layout (posicionamento no grid), aplicado ao container. */
  style?: StyleProp<ViewStyle>;
}

/**
 * Card de parâmetro compacto e denso (sem ícones). Estado expresso pela cor:
 * fora do ideal → borda e valor em danger; caso contrário neutro.
 * Há duas variantes: "card" (independente, com borda) e "cell" (para ser
 * embutido em um container pai, usando fundo secundário e sem borda).
 */
export function ParameterCard({
  label,
  value,
  unit,
  outOfRange = false,
  variant = 'card',
  onPress,
  style,
}: ParameterCardProps) {
  const { colors } = useTheme();
  const isCell = variant === 'cell';

  const containerStyle = [
    styles.container,
    isCell
      ? { backgroundColor: colors.secondary }
      : { backgroundColor: colors.surface, borderWidth: 1 },
    {
      borderColor: outOfRange ? colors.danger : isCell ? colors.border : colors.border,
    },
    outOfRange && { borderWidth: 1 },
    style,
  ];

  const content = (
    <>
      <Text variant="caption" color={colors.textMuted}>
        {label}
      </Text>
      <Text variant="h4" color={outOfRange ? colors.danger : colors.textPrimary}>
        {value ?? '--'}
        {unit ? (
          <Text variant="caption" color={colors.textMuted}>
            {unit}
          </Text>
        ) : null}
      </Text>
    </>
  );

  if (onPress) {
    return (
      <PressableScale
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ?? 'sem dado'} ${unit ?? ''}${outOfRange ? ' (fora do ideal)' : ''}`}
        accessibilityState={{ disabled: false }}
        style={containerStyle}
      >
        {content}
      </PressableScale>
    );
  }

  return <View style={containerStyle}>{content}</View>;
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[1],
    borderRadius: radius.md,
    padding: spacing[2.5],
  },
});
