import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Text } from './Text';

interface LoadingProps {
  message?: string;
}

export function Loading({ message }: LoadingProps) {
  const { colors } = useTheme();

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
      <ActivityIndicator size="large" color={colors.primary} />
      {message && (
        <Text variant="bodySmall" color={colors.textMuted} style={{ marginTop: 12 }}>
          {message}
        </Text>
      )}
    </View>
  );
}
