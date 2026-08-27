import { Platform } from 'react-native';

const fontFamily = Platform.select({
  ios: 'Plus Jakarta Sans',
  android: 'Plus Jakarta Sans',
  web: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
  default: 'System',
});

export const typography = {
  fontFamily,
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  lineHeights: {
    tight: 1.15,
    normal: 1.5,
    relaxed: 1.55,
  },
  tokens: {
    display: {
      fontSize: 32,
      fontWeight: '800' as const,
      lineHeight: 1.15,
    },
    h1: {
      fontSize: 28,
      fontWeight: '700' as const,
      lineHeight: 1.2,
    },
    h2: {
      fontSize: 22,
      fontWeight: '700' as const,
      lineHeight: 1.25,
    },
    h3: {
      fontSize: 18,
      fontWeight: '600' as const,
      lineHeight: 1.3,
    },
    h4: {
      fontSize: 16,
      fontWeight: '600' as const,
      lineHeight: 1.35,
    },
    body: {
      fontSize: 15,
      fontWeight: '400' as const,
      lineHeight: 1.55,
    },
    bodySmall: {
      fontSize: 13,
      fontWeight: '400' as const,
      lineHeight: 1.5,
    },
    caption: {
      fontSize: 11,
      fontWeight: '500' as const,
      lineHeight: 1.4,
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
    mono: {
      fontSize: 15,
      fontWeight: '600' as const,
      lineHeight: 1.2,
    },
  },
} as const;
