import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { InfoCircle, AlertTriangle, XCircle, CheckCircle } from 'reicon-react-native';
import { Text } from './Text';
import { spacing, radius } from '../../theme';

type AlertVariant = 'info' | 'warning' | 'danger' | 'success';

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  message: string;
  style?: StyleProp<ViewStyle>;
}

const icons = {
  info: InfoCircle,
  warning: AlertTriangle,
  danger: XCircle,
  success: CheckCircle,
};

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

export function Alert({ variant = 'info', title, message, style }: AlertProps) {
  const { colors } = useTheme();
  const Icon = icons[variant];

  const bgColor = {
    info: colors.infoBg,
    warning: colors.warningBg,
    danger: colors.dangerBg,
    success: colors.successBg,
  }[variant];

  const textColor = {
    info: colors.infoText,
    warning: colors.warningText,
    danger: colors.dangerText,
    success: colors.successText,
  }[variant];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: bgColor, borderColor: withAlpha(colors.border, 0.7) },
        style,
      ]}
    >
      <Icon size={20} color={textColor} style={styles.icon} />
      <View style={styles.content}>
        {title ? (
          <Text variant="bodySmall" color={textColor} style={styles.title}>
            {title}
          </Text>
        ) : null}
        <Text variant="body" color={textColor}>
          {message}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing[3],
  },
  icon: {
    marginRight: spacing[3],
    marginTop: 1,
  },
  content: {
    flex: 1,
  },
  title: {
    marginBottom: spacing[0.5],
    fontWeight: '600',
  },
});
