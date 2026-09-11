import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

export type TextVariant =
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
  | 'mono'
  | 'default';

interface AquaTextProps extends RNTextProps {
  variant?: TextVariant;
  color?: string;
  align?: 'left' | 'center' | 'right';
}

const styles = StyleSheet.create({
  display: {
    fontSize: 34,
    lineHeight: 39,
    fontWeight: '700',
    letterSpacing: -0.68,
  },
  h1: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.48,
  },
  h2: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  h3: {
    fontSize: 16,
    fontWeight: '600',
  },
  h4: {
    fontSize: 16,
    fontWeight: '600',
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
  },
  bodySmall: {
    fontSize: 13,
    lineHeight: 18,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
  },
  microCaps: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  button: {
    fontSize: 14,
    lineHeight: 14,
    fontWeight: '600',
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  mono: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
    fontFamily: 'GeistMono',
  },
});

const VARIANT_STYLE: Record<TextVariant, keyof typeof styles> = {
  display: 'display',
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  body: 'body',
  bodySmall: 'bodySmall',
  caption: 'caption',
  microCaps: 'microCaps',
  button: 'button',
  label: 'label',
  mono: 'mono',
  default: 'body',
};

function Text({ variant = 'default', color, align, style, children, ...props }: AquaTextProps) {
  const { colors } = useTheme();

  return (
    <RNText
      style={[
        styles[VARIANT_STYLE[variant]],
        { color: color ?? colors.textPrimary },
        align ? { textAlign: align } : null,
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
}

export { Text };
