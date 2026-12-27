import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '~/theme/ThemeContext';
import { Text } from './Text';
import { Inbox } from 'reicon-react-native';
import { spacing, radius } from '~/theme';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  message?: string;
  action?: React.ReactNode;
  /** Rótulo de acessibilidade para leitores de tela (padrão: título + mensagem). */
  accessibilityLabel?: string;
}

export function EmptyState({
  icon,
  title,
  message,
  action,
  accessibilityLabel,
}: EmptyStateProps) {
  const { colors } = useTheme();

  return (
    <View
      style={styles.container}
      accessible
      accessibilityLabel={
        accessibilityLabel ??
        `${title}. ${message ?? ''}`.replace(/\s+/g, ' ').trim()
      }
    >
      <View
        style={[
          styles.iconBubble,
          { backgroundColor: colors.secondary, borderColor: colors.border },
        ]}
      >
        {icon || <Inbox size={24} color={colors.textMuted} />}
      </View>
      <Text variant="h3" style={styles.title}>
        {title}
      </Text>
      {message ? (
        <Text variant="bodySmall" color={colors.textMuted} style={styles.message}>
          {message}
        </Text>
      ) : null}
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[7],
  },
  iconBubble: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.xl,
    borderWidth: 1,
  },
  title: {
    marginTop: spacing[3],
    textAlign: 'center',
  },
  message: {
    marginTop: spacing[2],
    maxWidth: 260,
    textAlign: 'center',
  },
  action: {
    marginTop: spacing[4],
  },
});
