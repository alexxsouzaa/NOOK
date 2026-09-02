import React from 'react';
import { TouchableOpacity, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { radius } from '../../theme';

type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'success' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title?: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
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
}: ButtonProps) {
  const { colors } = useTheme();

  const resolved = variant === 'danger' ? 'destructive' : variant;
  const onPrimary = colors.onPrimary;
  const onDestructive = '#FFFFFF';
  const onSuccess = '#FFFFFF';

  const getButtonStyle = (): ViewStyle => {
    const base: ViewStyle = {
      borderRadius: radius.sm,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      opacity: disabled || loading ? 0.5 : 1,
    };

    const sizes: Record<ButtonSize, ViewStyle> = {
      sm: { paddingVertical: spacing[1.5], paddingHorizontal: spacing[3], minHeight: 32 },
      md: { paddingVertical: spacing[2.5], paddingHorizontal: spacing[4], minHeight: 40 },
      lg: { paddingVertical: spacing[3.5], paddingHorizontal: spacing[5], minHeight: 48 },
    };

    const variants: Record<ButtonVariant, ViewStyle> = {
      primary: { backgroundColor: colors.primary },
      secondary: { backgroundColor: colors.secondary },
      outline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
      ghost: { backgroundColor: 'transparent' },
      destructive: { backgroundColor: colors.danger },
      success: { backgroundColor: colors.success },
      danger: { backgroundColor: colors.danger },
    };

    return { ...base, ...sizes[size], ...variants[resolved] };
  };

  const getTextStyle = (): TextStyle => {
    const sizes: Record<ButtonSize, TextStyle> = {
      sm: { fontSize: 14 },
      md: { fontSize: 14 },
      lg: { fontSize: 14 },
    };

    const variants: Record<ButtonVariant, TextStyle> = {
      primary: { color: onPrimary },
      secondary: { color: colors.textPrimary },
      outline: { color: colors.textPrimary },
      ghost: { color: colors.textPrimary },
      destructive: { color: onDestructive },
      success: { color: onSuccess },
      danger: { color: onDestructive },
    };

    return { ...sizes[size], ...variants[resolved], fontWeight: '500' };
  };

  const spinnerColor =
    resolved === 'primary'
      ? onPrimary
      : resolved === 'destructive' || resolved === 'success'
        ? '#FFFFFF'
        : colors.primary;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[getButtonStyle(), style]}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={spinnerColor} size="small" />
      ) : (
        <>
          {icon}
          <Text style={[getTextStyle(), icon ? { marginLeft: spacing[2] } : undefined, textStyle]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}
