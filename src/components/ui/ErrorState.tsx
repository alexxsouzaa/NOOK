import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Text } from './Text';
import { AlertCircle } from 'reicon-react-native';
import { Button } from './Button';
import { spacing } from '../../theme';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  /** Rótulo do botão de ação. Padrão: "Tentar novamente". */
  actionLabel?: string;
}

export function ErrorState({
  title = 'Algo deu errado',
  message,
  onRetry,
  actionLabel = 'Tentar novamente',
}: ErrorStateProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <AlertCircle size={48} color={colors.danger} />
      <Text variant="h3" style={styles.title}>
        {title}
      </Text>
      <Text variant="bodySmall" color={colors.textMuted} style={styles.message}>
        {message}
      </Text>
      {onRetry ? (
        <View style={styles.action}>
          <Button onPress={onRetry}>
            <Text>{actionLabel}</Text>
          </Button>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[8],
  },
  title: {
    marginTop: spacing[4],
    textAlign: 'center',
  },
  message: {
    marginTop: spacing[2],
    textAlign: 'center',
  },
  action: {
    marginTop: spacing[4],
  },
});
