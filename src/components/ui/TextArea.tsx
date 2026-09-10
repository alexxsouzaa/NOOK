import React from 'react';
import { View, TextInput, ViewStyle, TextInputProps, StyleProp, StyleSheet } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';

interface TextAreaProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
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
      {label ? (
        <Text variant="bodySmall" style={[styles.label, { color: colors.textMuted }]}>
          {label}
        </Text>
      ) : null}
      <TextInput
        style={[
          styles.field,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.danger : colors.border,
            color: colors.textPrimary,
          },
        ]}
        placeholderTextColor={colors.textMuted}
        textAlignVertical="top"
        multiline
        maxLength={maxLength}
        value={value}
        accessibilityLabel={label}
        {...props}
      />
      <View style={styles.meta}>
        {error ? (
          <Text variant="caption" style={{ color: colors.danger }}>
            {error}
          </Text>
        ) : null}
        {maxLength ? (
          <Text variant="caption" style={[styles.counter, { color: colors.textMuted }]}>
            {value?.length || 0}/{maxLength}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: spacing[1.5],
    fontWeight: '500',
  },
  field: {
    minHeight: 100,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    fontSize: 16,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing[1],
  },
  counter: {
    marginLeft: 'auto',
  },
});
