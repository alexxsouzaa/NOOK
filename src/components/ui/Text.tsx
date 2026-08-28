import React from 'react';
import { Text as RNText, TextStyle, TextProps } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { typography } from '../../theme/typography';

type Variant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'body'
  | 'bodySmall'
  | 'caption'
  | 'microCaps'
  | 'button'
  | 'label'
  | 'mono';

interface CustomTextProps extends TextProps {
  variant?: Variant;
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
          ...('letterSpacing' in token ? { letterSpacing: token.letterSpacing } : {}),
          ...('textTransform' in token ? { textTransform: token.textTransform } : {}),
          ...('fontVariant' in token
            ? { fontVariant: token.fontVariant as unknown as TextStyle['fontVariant'] }
            : {}),
        },
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
}
