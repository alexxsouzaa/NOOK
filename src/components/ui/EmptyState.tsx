import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Text } from './Text';
import { Inbox } from 'reicon-react-native';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  message?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, message, action }: EmptyStateProps) {
  const { colors } = useTheme();

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
      {icon || <Inbox size={48} color={colors.textMuted} />}
      <Text variant="h3" color={colors.textPrimary} style={{ marginTop: 16, textAlign: 'center' }}>
        {title}
      </Text>
      {message && (
        <Text
          variant="bodySmall"
          color={colors.textMuted}
          style={{ marginTop: 8, textAlign: 'center' }}
        >
          {message}
        </Text>
      )}
      {action && <View style={{ marginTop: 16 }}>{action}</View>}
    </View>
  );
}
