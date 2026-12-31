import React, { forwardRef, useState } from 'react';
import { View, TextInput, ViewStyle, TextInputProps, StyleProp, StyleSheet } from 'react-native';
import { Text } from './Text';
import { useTheme } from '~/theme/ThemeContext';
import { spacing, radius } from '~/theme';

function withAlpha(hex: string, alpha: number): string {
  const full =
    hex.length === 4
      ? hex
          .slice(1)
          .split('')
          .map((c) => c + c)
          .join('')
      : hex.slice(1);
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  /** Aplica a borda de erro sem renderizar a mensagem (útil quando o erro já é exibido em um Alert). */
  errorBorderOnly?: boolean;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}

export const Input = forwardRef<TextInput, InputProps>(function Input(
  {
    label,
    error,
    errorBorderOnly = false,
    hint,
    leftIcon,
    rightIcon,
    containerStyle,
    style,
    editable,
    ...props
  },
  ref
) {
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const borderColor = error ? colors.danger : isFocused ? colors.primary : colors.border;

  return (
    <View style={[{ marginBottom: spacing[4] }, containerStyle]}>
      {label ? (
        <Text variant="bodySmall" style={[styles.label, { color: colors.textMuted }]}>
          {label}
        </Text>
      ) : null}
      <View
        style={[
          styles.field,
          { backgroundColor: colors.surface, borderColor },
          editable === false && styles.dimmed,
          isFocused && !error && { boxShadow: `0 0 0 3px ${withAlpha(colors.primary, 0.18)}` },
        ]}
      >
        {leftIcon ? <View style={{ marginRight: spacing[2] }}>{leftIcon}</View> : null}
        <TextInput
          ref={ref as unknown as React.Ref<any>}
          style={[
            styles.input,
            { color: colors.textPrimary },
            editable === false && styles.dimmed,
            style,
          ]}
          placeholderTextColor={colors.textMuted}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          editable={editable}
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          {...props}
        />
        {rightIcon ? <View style={{ marginLeft: spacing[2] }}>{rightIcon}</View> : null}
      </View>
      {hint ? (
        <Text variant="caption" style={[styles.helper, { color: colors.textMuted }]}>
          {hint}
        </Text>
      ) : null}
      {error && !errorBorderOnly ? (
        <Text variant="caption" style={[styles.helper, { color: colors.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  label: {
    marginBottom: spacing[1.5],
    fontWeight: '500',
  },
  field: {
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.field,
    borderWidth: 1,
    paddingHorizontal: spacing[3],
  },
  input: {
    flex: 1,
    paddingVertical: 0,
    fontSize: 14,
  },
  helper: {
    marginTop: spacing[1.5],
  },
  dimmed: {
    opacity: 0.5,
  },
});
