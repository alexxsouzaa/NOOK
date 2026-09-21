import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Check } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { radius } from '../../theme';

interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  accessibilityLabel?: string;
  disabled?: boolean;
}

const SIZE = 20;
const BORDER_WIDTH = 1.5;

/**
 * Checkbox do Design System — controle binário de seleção.
 * Segue o padrão de acessibilidade do Toggle: Pressable com
 * accessibilityRole="checkbox" e accessibilityState.
 */
export function Checkbox({
  checked,
  onCheckedChange,
  accessibilityLabel,
  disabled = false,
}: CheckboxProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      disabled={disabled}
      onPress={() => onCheckedChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked, disabled }}
      hitSlop={8}
      style={({ pressed }) => [
        styles.box,
        {
          borderColor: checked ? colors.primary : colors.borderStrong,
          backgroundColor: checked ? colors.success : colors.surfaceSecondary,
        },
        pressed && !disabled && styles.pressed,
      ]}
    >
      {checked ? <Check size={14} color={colors.onPrimary} strokeWidth={3} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    width: SIZE,
    height: SIZE,
    borderRadius: radius.xs,
    borderWidth: BORDER_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    backgroundColor: '#fff',
  },
});
