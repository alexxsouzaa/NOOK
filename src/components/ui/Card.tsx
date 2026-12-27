import React from 'react';
import { View, ViewProps, ViewStyle, StyleProp, StyleSheet } from 'react-native';
import { Text as RNText, TextProps } from 'react-native';
import { PressableScale } from './PressableScale';
import { useTheme } from '~/theme/ThemeContext';
import { spacing, radius } from '~/theme';

export type CardSize = 'md' | 'sm';

export interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  gap?: number;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** Tamanho do padding: 'md' (padrão, 16px) ou 'sm' (8px, ideal para grid). */
  size?: CardSize;
}

function Card({
  children,
  onPress,
  style,
  gap,
  accessibilityLabel,
  accessibilityHint,
  size = 'md',
}: CardProps) {
  const { colors } = useTheme();

  const cardStyle = [
    styles.card,
    { backgroundColor: colors.surface, borderColor: colors.border },
    size === 'sm' && styles.cardSm,
    gap !== undefined && { gap },
    style,
  ];

  if (onPress) {
    return (
      <PressableScale
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        style={cardStyle}
      >
        {children}
      </PressableScale>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

function CardHeader({ gap, style, ...props }: ViewProps & { gap?: number }) {
  return <View style={[styles.header, gap !== undefined && { gap }, style]} {...props} />;
}

function CardTitle({ style, color, ...props }: TextProps & { color?: string }) {
  const { colors } = useTheme();
  return (
    <RNText style={[styles.title, { color: color ?? colors.textPrimary }, style]} {...props} />
  );
}

function CardDescription({ style, color, ...props }: TextProps & { color?: string }) {
  const { colors } = useTheme();
  return (
    <RNText style={[styles.description, { color: color ?? colors.textMuted }, style]} {...props} />
  );
}

function CardContent({ gap, style, ...props }: ViewProps & { gap?: number }) {
  return <View style={[gap !== undefined && { gap }, style]} {...props} />;
}

function CardFooter({ gap, style, ...props }: ViewProps & { gap?: number }) {
  return <View style={[styles.footer, gap !== undefined && { gap }, style]} {...props} />;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing[4],
  },
  cardSm: {
    padding: spacing[2],
  },
  header: {
    gap: spacing[1.5],
  },
  footer: {
    gap: spacing[1.5],
  },
  title: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 21.6,
    letterSpacing: -0.4,
  },
  description: {
    fontSize: 12,
    lineHeight: 21,
  },
});

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
