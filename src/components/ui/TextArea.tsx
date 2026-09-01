import React from 'react';
import { View, TextInput, Text, ViewStyle, TextInputProps } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';

interface TextAreaProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
  maxLength?: number;
}

export function TextArea({
  label,
  error,
  containerStyle,
  maxLength,
  value,
  ...props
}: TextAreaProps) {
  const { colors } = useTheme();

  return (
    <View style={[{ marginBottom: spacing[4] }, containerStyle]}>
      {label && (
        <Text
          style={{
            fontSize: 14,
            fontWeight: '500',
            color: colors.textSecondary,
            marginBottom: spacing[1.5],
          }}
        >
          {label}
        </Text>
      )}
      <TextInput
        style={{
          borderWidth: 1,
          borderColor: error ? colors.danger : colors.border,
          borderRadius: radius.sm,
          backgroundColor: colors.surface,
          paddingHorizontal: spacing[3],
          paddingVertical: spacing[3],
          fontSize: 16,
          color: colors.textPrimary,
          minHeight: 100,
          textAlignVertical: 'top',
        }}
        placeholderTextColor={colors.textMuted}
        multiline
        maxLength={maxLength}
        value={value}
        accessibilityLabel={label}
        {...props}
      />
      <View
        style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing[1] }}
      >
        {error && <Text style={{ fontSize: 12, color: colors.danger }}>{error}</Text>}
        {maxLength && (
          <Text style={{ fontSize: 12, color: colors.textMuted, marginLeft: 'auto' }}>
            {value?.length || 0}/{maxLength}
          </Text>
        )}
      </View>
    </View>
  );
}
