import React, { useState } from 'react';
import { View, TextInput, ViewStyle, TextInputProps } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export function Input({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  containerStyle,
  style,
  ...props
}: InputProps) {
  const { colors, isDark } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const inputBg = isDark ? '#171717' : colors.surfaceElevated;

  return (
    <View style={[{ marginBottom: spacing[4] }, containerStyle]}>
      {label && (
        <Text
          variant="bodySmall"
          color={colors.textSecondary}
          style={{ marginBottom: 6, fontWeight: '500' }}
        >
          {label}
        </Text>
      )}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          height: 42,
          borderWidth: 1,
          borderColor: error ? colors.danger : isFocused ? colors.primary : colors.cardBorder,
          borderRadius: radius.field,
          backgroundColor: inputBg,
          paddingHorizontal: spacing[3],
          ...(isFocused
            ? {
                shadowColor: colors.primary,
                shadowOpacity: 0.15,
                shadowRadius: 3,
                shadowOffset: { width: 0, height: 0 },
              }
            : {}),
        }}
      >
        {leftIcon && <View style={{ marginRight: spacing[2] }}>{leftIcon}</View>}
        <TextInput
          style={[
            {
              flex: 1,
              paddingVertical: 0,
              fontSize: 14,
              lineHeight: 20,
              color: colors.textPrimary,
            },
            style,
          ]}
          placeholderTextColor={colors.textMuted}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          accessibilityLabel={label}
          {...props}
        />
        {rightIcon && <View style={{ marginLeft: spacing[2] }}>{rightIcon}</View>}
      </View>
      {hint && (
        <Text variant="caption" color={colors.textMuted} style={{ marginTop: 6 }}>
          {hint}
        </Text>
      )}
      {error && (
        <Text variant="caption" color={colors.danger} style={{ marginTop: 6 }}>
          {error}
        </Text>
      )}
    </View>
  );
}
