import React, { useState } from 'react';
import { View, TextInput, Text, ViewStyle, TextInputProps } from 'react-native';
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
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[{ marginBottom: spacing[4] }, containerStyle]}>
      {label && (
        <Text
          style={{ fontSize: 14, fontWeight: '500', color: colors.textSecondary, marginBottom: 6 }}
        >
          {label}
        </Text>
      )}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          borderWidth: 1,
          borderColor: error ? colors.danger : isFocused ? colors.primary : colors.border,
          borderRadius: radius.sm,
          backgroundColor: colors.surface,
          paddingHorizontal: spacing[3],
        }}
      >
        {leftIcon && <View style={{ marginRight: spacing[2] }}>{leftIcon}</View>}
        <TextInput
          style={[
            {
              flex: 1,
              paddingVertical: spacing[3],
              fontSize: 16,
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
        <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: spacing[1] }}>{hint}</Text>
      )}
      {error && (
        <Text style={{ fontSize: 12, color: colors.danger, marginTop: spacing[1] }}>{error}</Text>
      )}
    </View>
  );
}
