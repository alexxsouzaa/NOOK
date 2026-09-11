import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { ParameterStatus } from '../../types/measurement';
import { getStatusLabel } from '../../utils/parameterRules';
import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  MinusCircle,
  IconComponent,
} from 'reicon-react-native';

interface StatusBadgeProps {
  status: ParameterStatus;
  size?: 'sm' | 'md';
}

const icons: Record<ParameterStatus, IconComponent> = {
  normal: CheckCircle,
  warning: AlertTriangle,
  critical: XCircle,
  no_data: MinusCircle,
};

const statusColorKeys: Record<ParameterStatus, keyof ReturnType<typeof useTheme>['colors']> = {
  normal: 'success',
  warning: 'warning',
  critical: 'danger',
  no_data: 'textMuted',
};

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const { colors } = useTheme();
  const Icon = icons[status];

  return (
    <View style={styles.container}>
      <Icon size={size === 'sm' ? 14 : 16} color={colors[statusColorKeys[status]]} />
      <Text
        variant={size === 'sm' ? 'caption' : 'body'}
        color={colors[statusColorKeys[status]]}
        style={styles.label}
      >
        {getStatusLabel(status)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  },
  label: {
    fontWeight: '500',
  },
});
