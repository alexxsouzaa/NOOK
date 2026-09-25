import { Platform } from 'react-native';

const fontFamily = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  web: "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
  default: 'System',
});

export const typography = {
  fontFamily,
  sizes: {
    '2xs': 10,
    xs: 12,
    sm: 13,
    md: 14,
    lg: 16,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 34,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  lineHeights: {
    tight: 1.2,
    snug: 1.35,
    normal: 1.5,
    relaxed: 1.6,
  },
  tokens: {
    display: {
      fontSize: 34,
      fontWeight: '700' as const,
      lineHeight: 1.15,
      letterSpacing: -0.68,
    },
    h1: {
      fontSize: 24,
      fontWeight: '700' as const,
      lineHeight: 1.2,
      letterSpacing: -0.48,
    },
    h2: {
      fontSize: 20,
      fontWeight: '600' as const,
      lineHeight: 1.25,
      letterSpacing: -0.4,
    },
    h3: {
      fontSize: 16,
      fontWeight: '600' as const,
      lineHeight: 1.3,
    },
    h4: {
      fontSize: 16,
      fontWeight: '600' as const,
      lineHeight: 1.35,
    },
    body: {
      fontSize: 14,
      fontWeight: '400' as const,
      lineHeight: 1.5,
    },
    bodySmall: {
      fontSize: 13,
      fontWeight: '400' as const,
      lineHeight: 1.5,
    },
    caption: {
      fontSize: 12,
      fontWeight: '400' as const,
      lineHeight: 1.4,
    },
    microCaps: {
      fontSize: 12,
      fontWeight: '500' as const,
      lineHeight: 1.4,
      textTransform: 'uppercase' as const,
      letterSpacing: 0.72,
    },
    button: {
      fontSize: 14,
      fontWeight: '600' as const,
      lineHeight: 1,
    },
    label: {
      fontSize: 12,
      fontWeight: '600' as const,
      lineHeight: 1.4,
    },
    sectionLabel: {
      fontSize: 16,
      fontWeight: '500' as const,
      lineHeight: 1.3,
      letterSpacing: 0.6,
    },
    mono: {
      fontSize: 13,
      fontWeight: '500' as const,
      lineHeight: 1.4,
      fontVariant: ['tabular-nums'] as const,
      fontFamily: 'GeistMono',
    },
  },
} as const;
