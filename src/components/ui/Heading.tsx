import React from 'react';
import { Text as RNText } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface HeadingProps {
  children: React.ReactNode;
  level?: 1 | 2 | 3;
  color?: string;
  align?: 'left' | 'center' | 'right';
}

const levelStyles = {
  1: { fontSize: 30, lineHeight: 37.5, fontWeight: '700' as const, letterSpacing: -0.75 },
  2: { fontSize: 24, lineHeight: 31.2, fontWeight: '600' as const, letterSpacing: -0.6 },
  3: { fontSize: 20, lineHeight: 27, fontWeight: '600' as const },
};

export function Heading({ children, level = 1, color, align }: HeadingProps) {
  const { colors } = useTheme();

  return (
    <RNText
      style={[
        levelStyles[level],
        { color: color ?? colors.textPrimary },
        align ? { textAlign: align } : null,
      ]}
    >
      {children}
    </RNText>
  );
}
