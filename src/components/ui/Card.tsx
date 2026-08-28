import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';
import { PressableScale } from './PressableScale';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
}

export function Card({ children, onPress, style }: CardProps) {
  const { colors } = useTheme();

  const content = (
    <View
      style={{
        backgroundColor: colors.surfaceElevated,
        borderRadius: radius.card,
        padding: spacing[4],
        borderWidth: 1,
        borderColor: colors.cardBorder,
        ...style,
      }}
    >
      {children}
    </View>
  );

  if (onPress) {
    return (
      <PressableScale onPress={onPress} accessibilityRole="button">
        {content}
      </PressableScale>
    );
  }

  return content;
}
