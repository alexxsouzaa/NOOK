import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';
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
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing[7] }}>
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: radius.xl,
          backgroundColor: colors.surfaceSecondary,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {icon || <Inbox size={24} color={colors.textMuted} />}
      </View>
      <Text
        variant="h3"
        color={colors.textPrimary}
        style={{ marginTop: spacing[3], textAlign: 'center' }}
      >
        {title}
      </Text>
      {message && (
        <Text
          variant="bodySmall"
          color={colors.textMuted}
          style={{ marginTop: spacing[2], textAlign: 'center', maxWidth: 260 }}
        >
          {message}
        </Text>
      )}
      {action && <View style={{ marginTop: spacing[4] }}>{action}</View>}
    </View>
  );
}
