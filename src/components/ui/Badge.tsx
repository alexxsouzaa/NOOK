import React from 'react';
import { View, Text, TextStyle, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface BadgeProps {
  label?: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  children?: React.ReactNode;
}

export function Badge({ label, variant = 'default', size = 'sm', children }: BadgeProps) {
  const { colors } = useTheme();
  const content = label || children;

  const getStyles = (): { bg: string; text: string } => {
    switch (variant) {
      case 'success':
        return { bg: colors.successBg, text: colors.successText };
      case 'warning':
        return { bg: colors.warningBg, text: colors.warningText };
      case 'danger':
        return { bg: colors.dangerBg, text: colors.dangerText };
      case 'info':
        return { bg: colors.infoBg, text: colors.infoText };
      case 'neutral':
        return { bg: colors.surfaceSecondary, text: colors.textSecondary };
      default:
        return { bg: colors.surfaceSecondary, text: colors.textSecondary };
    }
  };

  const styles = getStyles();

  const containerStyle: ViewStyle = {
    backgroundColor: styles.bg,
    borderRadius: 9999,
    paddingHorizontal: size === 'sm' ? 8 : 12,
    paddingVertical: size === 'sm' ? 2 : 4,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  };

  const textStyle: TextStyle = {
    color: styles.text,
    fontSize: size === 'sm' ? 12 : 14,
    fontWeight: '500',
  };

  return (
    <View style={containerStyle}>
      <Text style={textStyle}>{content}</Text>
    </View>
  );
}
