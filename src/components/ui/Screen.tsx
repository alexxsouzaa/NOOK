import React from 'react';
import { View, ScrollView, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';

interface ScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
  safeArea?: boolean;
  scroll?: boolean;
  padding?: boolean;
}

export function Screen({
  children,
  style,
  safeArea = true,
  scroll = false,
  padding = true,
}: ScreenProps) {
  const { colors } = useTheme();

  const content = scroll ? (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[padding && { padding: spacing[4] }, style]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1 }, padding && { padding: spacing[4] }, style]}>{children}</View>
  );

  if (safeArea) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>{content}</SafeAreaView>
    );
  }

  return <View style={{ flex: 1, backgroundColor: colors.background }}>{content}</View>;
}
