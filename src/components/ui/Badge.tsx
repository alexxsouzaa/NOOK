import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Text } from './Text';
import { useTheme } from '~/theme/ThemeContext';
import { spacing, radius } from '~/theme';
import type { ColorTheme } from '~/theme/colors';

export type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'destructive'
  | 'info'
  | 'neutral'
  | 'secondary'
  | 'outline'
  | 'subtle';

export interface BadgeProps {
  label?: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  /** Estado de seleção; aplica os tokens primários do tema. */
  selected?: boolean;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Variantes de cor inspiradas no shadcn/ui badge, adaptadas aos tokens do NOOK.
 * Cada variante define bg, border e text para o estado não selecionado.
 */
type ColorKey = keyof ColorTheme;

const variantConfig: Record<
  BadgeVariant,
  { bg: ColorKey | 'transparent'; border: ColorKey | 'transparent'; text: ColorKey }
> = {
  default: { bg: 'neutralBg', border: 'neutral', text: 'neutral' },
  success: { bg: 'successBg', border: 'success', text: 'success' },
  warning: { bg: 'warningBg', border: 'warning', text: 'warning' },
  danger: { bg: 'dangerBg', border: 'danger', text: 'danger' },
  destructive: { bg: 'dangerBg', border: 'danger', text: 'danger' },
  info: { bg: 'infoBg', border: 'info', text: 'info' },
  neutral: { bg: 'neutralBg', border: 'neutralText', text: 'neutralText' },
  secondary: { bg: 'secondary', border: 'secondary', text: 'textPrimary' },
  outline: { bg: 'transparent', border: 'border', text: 'textPrimary' },
  subtle: { bg: 'neutralBg', border: 'transparent', text: 'textPrimary' },
};

export function Badge({
  label,
  variant = 'default',
  size = 'md',
  selected,
  children,
  style,
}: BadgeProps) {
  const { colors } = useTheme();
  const content = label || children;

  const cfg = variantConfig[variant];
  const bgColor = selected ? colors.primary : cfg.bg === 'transparent' ? 'transparent' : colors[cfg.bg];
  const borderColor = selected ? colors.primary : cfg.border === 'transparent' ? 'transparent' : colors[cfg.border as ColorKey];
  const textColor = selected ? colors.onPrimary : colors[cfg.text];

  return (
    <View
      style={[
        styles.badge,
        size === 'sm' ? styles.sm : styles.md,
        variant === 'subtle' && { borderWidth: 0 },
        { backgroundColor: bgColor, borderColor },
        style,
      ]}
    >
      {React.Children.map(content, (child) =>
        typeof child === 'string' || typeof child === 'number' ? (
          <Text variant="label" style={[styles.text, { color: textColor }]}>
            {child}
          </Text>
        ) : (
          child
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    borderWidth: 1,
    gap: spacing[1],
  },
  sm: {
    height: 20,
    paddingHorizontal: spacing[2],
  },
  md: {
    height: 24,
    paddingHorizontal: spacing[2.5],
  },
  text: {
    fontWeight: '500',
  },
});
