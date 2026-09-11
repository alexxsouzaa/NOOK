import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';

export type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'secondary'
  | 'outline'
  | 'destructive';

export interface BadgeProps {
  label?: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ label, variant = 'default', size = 'md', children, style }: BadgeProps) {
  const { colors } = useTheme();
  const content = label || children;

  const color = {
    default: colors.neutral,
    success: colors.success,
    warning: colors.warning,
    danger: colors.danger,
    destructive: colors.danger,
    info: colors.info,
    neutral: colors.neutral,
    secondary: colors.textPrimary,
    outline: colors.textPrimary,
  }[variant];

  const bgColor = {
    default: colors.neutralBg,
    success: colors.successBg,
    warning: colors.warningBg,
    danger: colors.dangerBg,
    destructive: colors.dangerBg,
    info: colors.infoBg,
    neutral: colors.neutralBg,
    secondary: colors.secondary,
    outline: 'transparent',
  }[variant];

  const borderColor = {
    default: colors.neutral,
    success: colors.success,
    warning: colors.warning,
    danger: colors.danger,
    destructive: colors.danger,
    info: colors.info,
    neutral: colors.neutral,
    secondary: colors.secondary,
    outline: colors.border,
  }[variant];

  return (
    <View
      style={[
        styles.badge,
        size === 'sm' ? styles.sm : styles.md,
        { backgroundColor: bgColor, borderColor, gap: spacing[1.5] },
        style,
      ]}
    >
      {React.Children.map(content, (child) =>
        typeof child === 'string' || typeof child === 'number' ? (
          <Text variant="label" style={[styles.text, { color }]}>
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
