import React from 'react';
import { Text as RNText } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface HeadingProps {
  children: React.ReactNode;
  level?: 1 | 2 | 3;
  color?: string;
  align?: 'left' | 'center' | 'right';
}

const sizes = {
  1: { fontSize: 30, fontWeight: '700' as const, lineHeight: 37.5 },
  2: { fontSize: 24, fontWeight: '600' as const, lineHeight: 31.2 },
  3: { fontSize: 20, fontWeight: '600' as const, lineHeight: 27 },
};

export function Heading({ children, level = 1, color, align }: HeadingProps) {
  const { colors } = useTheme();
  const style = sizes[level];

  return (
    <RNText
      style={{
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        lineHeight: style.lineHeight,
        color: color || colors.textPrimary,
        textAlign: align,
      }}
    >
      {children}
    </RNText>
  );
}
