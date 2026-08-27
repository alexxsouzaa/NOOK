import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Text } from './Text';
import { AlertCircle } from 'lucide-react-native';
import { Button } from './Button';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ title = 'Algo deu errado', message, onRetry }: ErrorStateProps) {
  const { colors } = useTheme();

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
      <AlertCircle size={48} color={colors.danger} />
      <Text variant="h3" color={colors.textPrimary} style={{ marginTop: 16, textAlign: 'center' }}>
        {title}
      </Text>
      <Text
        variant="bodySmall"
        color={colors.textMuted}
        style={{ marginTop: 8, textAlign: 'center' }}
      >
        {message}
      </Text>
      {onRetry && (
        <View style={{ marginTop: 16 }}>
          <Button title="Tentar novamente" onPress={onRetry} variant="primary" size="md" />
        </View>
      )}
    </View>
  );
}
