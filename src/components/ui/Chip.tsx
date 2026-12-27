import React from 'react';
import { Pressable, StyleProp, ViewStyle, StyleSheet, Text as RNText } from 'react-native';
import { useTheme } from '~/theme/ThemeContext';
import { spacing, radius, typography } from '~/theme';

interface ChipProps {
  label: string;
  /** Estado de seleção; omitir em controles que abrem opções (não são selecionáveis). */
  selected?: boolean;
  onPress: () => void;
  count?: number;
  style?: StyleProp<ViewStyle>;
  /** Substitui o rótulo visível na leitura por leitor de tela. */
  accessibilityLabel?: string;
  /** Conteúdo opcional após o rótulo (ex.: ícone de abertura). */
  trailing?: React.ReactNode;
}

export function Chip({
  label,
  selected,
  onPress,
  count,
  style,
  accessibilityLabel,
  trailing,
}: ChipProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={selected !== undefined ? { selected } : undefined}
      // Preserva a altura visual de 32px e amplia o alvo de toque para 44px.
      hitSlop={{ top: 6, bottom: 6, left: 0, right: 0 }}
      style={({ pressed }) => [
        styles.chip,
        trailing ? { justifyContent: 'space-between' } : {},
        selected
          ? { borderColor: 'transparent', backgroundColor: colors.primary }
          : { borderColor: colors.borderStrong, backgroundColor: colors.surfaceSecondary },
        pressed && !selected && { backgroundColor: colors.surfaceHover },
        style,
      ]}
    >
      <RNText
        numberOfLines={1}
        style={[
          styles.label,
          trailing ? { flex: 1 } : {},
          { color: selected ? colors.onPrimary : colors.textPrimary },
        ]}
      >
        {label}
      </RNText>
      {count !== undefined && count !== null ? (
        <RNText style={[styles.count, { color: selected ? colors.onPrimary : colors.textMuted }]}>
          {count}
        </RNText>
      ) : null}
      {trailing}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 32,
    flexDirection: 'row',
    flexWrap: 'nowrap',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[1.5],
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing[3.5],
  },
  label: {
    flexShrink: 1,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  count: {
    fontSize: typography.sizes.xs,
  },
});
