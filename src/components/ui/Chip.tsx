import React from 'react';
import { Pressable, StyleProp, ViewStyle, StyleSheet, Text as RNText, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';

interface ChipProps {
  label: string;
  selected: boolean;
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
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        selected
          ? { borderColor: 'transparent', backgroundColor: colors.primary }
          : { borderColor: colors.border, backgroundColor: colors.background },
        pressed && !selected && { backgroundColor: colors.accentLight },
        style,
      ]}
    >
      <RNText style={[styles.label, { color: selected ? colors.onPrimary : colors.textPrimary }]}>
        {label}
      </RNText>
      {count !== undefined && count !== null ? (
        <RNText style={[styles.count, { color: selected ? colors.onPrimary : colors.textMuted }]}>
          {count}
        </RNText>
      ) : null}
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[1.5],
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing[3.5],
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
  count: {
    fontSize: 12,
    opacity: 0.7,
  },
  trailing: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
});
