import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { Text } from './Text';
import { AlertCircle } from 'reicon-react-native';
import { Button } from './Button';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ title = 'Algo deu errado', message, onRetry }: ErrorStateProps) {
  const { colors } = useTheme();

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing[8] }}>
      <AlertCircle size={48} color={colors.danger} />
      <Text
        variant="h3"
        color={colors.textPrimary}
        style={{ marginTop: spacing[4], textAlign: 'center' }}
      >
        {title}
      </Text>
      <Text
        variant="bodySmall"
        color={colors.textMuted}
        style={{ marginTop: spacing[2], textAlign: 'center' }}
      >
        {message}
      </Text>
      {onRetry && (
        <View style={{ marginTop: spacing[4] }}>
          <Button title="Tentar novamente" onPress={onRetry} variant="primary" size="md" />
        </View>
      )}
    </View>
  );
}
