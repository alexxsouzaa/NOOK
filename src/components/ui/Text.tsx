import React from 'react';
import { Text as RNText, TextProps } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { typography } from '../../theme/typography';

interface CustomTextProps extends TextProps {
  variant?: 'display' | 'h1' | 'h2' | 'h3' | 'h4' | 'body' | 'bodySmall' | 'caption' | 'button';
  color?: string;
  align?: 'left' | 'center' | 'right';
}

export function Text({
  variant = 'body',
  color,
  align,
  style,
  children,
  ...props
}: CustomTextProps) {
  const { colors } = useTheme();
  const token = typography.tokens[variant];

  return (
    <RNText
      style={[
        {
          fontSize: token.fontSize,
          fontWeight: token.fontWeight,
          lineHeight: token.fontSize * token.lineHeight,
          color: color || colors.textPrimary,
          textAlign: align,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
}
