import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Text } from './ui/Text';
import { Button } from './ui/Button';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    // Log to the console in development; swap for a reporting service in production.
    console.error('[ErrorBoundary]', error);
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback onRetry={() => this.setState({ hasError: false })} />;
    }
    return this.props.children;
  }
}

function ErrorFallback({ onRetry }: { onRetry: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text variant="h3" color={colors.textPrimary} align="center">
        Algo deu errado
      </Text>
      <Text variant="bodySmall" color={colors.textMuted} align="center" style={styles.message}>
        Ocorreu um erro inesperado. Tente novamente em instantes.
      </Text>
      <Button title="Tentar novamente" onPress={onRetry} variant="primary" size="md" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  message: {
    marginTop: 8,
    marginBottom: 20,
    textAlign: 'center',
  },
});
