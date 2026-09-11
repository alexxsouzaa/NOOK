import React from 'react';
import {
  Pressable,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
  StyleSheet,
} from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';

type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'success' | 'danger' | 'link';
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

interface ButtonProps {
  title?: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  children?: React.ReactNode;
  accessibilityLabel?: string;
}

function bgFor(resolved: string, colors: Record<string, string>) {
  switch (resolved) {
    case 'primary':
      return colors.primary;
    case 'secondary':
      return colors.secondary;
    case 'outline':
      return colors.background;
    case 'destructive':
      return colors.danger;
    case 'success':
      return colors.success;
    default:
      return 'transparent';
  }
}

function textColorFor(resolved: string, colors: Record<string, string>) {
  switch (resolved) {
    case 'primary':
    case 'destructive':
    case 'success':
      return colors.onPrimary;
    case 'link':
      return colors.primary;
    default:
      return colors.textPrimary;
  }
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
  children,
  accessibilityLabel,
}: ButtonProps) {
  const { colors } = useTheme();
  const resolved = variant === 'danger' ? 'destructive' : variant;
  const label = children ?? title;

  const isDarkFill = resolved === 'primary' || resolved === 'destructive' || resolved === 'success';
  const isBordered = resolved === 'outline';
  const isFlat = resolved === 'secondary' || resolved === 'ghost';

  const backgroundColor = bgFor(resolved, colors);
  const textColor = textColorFor(resolved, colors);
  const spinnerColor = isDarkFill ? colors.onPrimary : colors.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        isBordered && { borderWidth: 1, borderColor: colors.border },
        { backgroundColor },
        size === 'icon'
          ? styles.icon
          : { height: sizeHeights[size], paddingHorizontal: paddingFor(size) },
        { opacity: disabled ? 0.5 : pressed ? 0.9 : 1 },
        pressed && (isBordered || isFlat) && { backgroundColor: colors.accentLight },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={spinnerColor} size="small" />
      ) : (
        <>
          {icon}
          {label !== undefined && label !== null && label !== '' ? (
            <Text
              variant="button"
              color={textColor}
              style={[icon ? { marginLeft: spacing[2] } : null, textStyle]}
            >
              {label}
            </Text>
          ) : null}
        </>
      )}
    </Pressable>
  );
}

const sizeHeights: Record<Exclude<ButtonSize, 'icon'>, number> = {
  sm: 32,
  md: 40,
  lg: 48,
};

function paddingFor(size: ButtonSize): number {
  if (size === 'icon') return 0;
  return size === 'sm' ? spacing[3] : size === 'lg' ? spacing[5] : spacing[4];
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  icon: {
    width: 40,
    height: 40,
  },
});
