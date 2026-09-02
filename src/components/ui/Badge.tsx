import React from 'react';
import { View, Text, TextStyle, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { radius } from '../../theme';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface BadgeProps {
  label?: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  children?: React.ReactNode;
}

export function Badge({ label, variant = 'default', size = 'md', children }: BadgeProps) {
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
        return { bg: colors.neutralBg, text: colors.neutralText };
      default:
        return { bg: colors.neutralBg, text: colors.neutralText };
    }
  };

  const styles = getStyles();

  const containerStyle: ViewStyle = {
    backgroundColor: styles.bg,
    borderRadius: radius.full,
    height: size === 'sm' ? 20 : 24,
    paddingHorizontal: size === 'sm' ? spacing[2] : spacing[2.5],
    paddingVertical: 0,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[1.5],
  };

  const textStyle: TextStyle = {
    color: styles.text,
    fontSize: 12,
    fontWeight: '500',
  };

  return (
    <View style={containerStyle}>
      <Text style={textStyle}>{content}</Text>
    </View>
  );
}
