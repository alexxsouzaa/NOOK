import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { ParameterStatus } from '../../types/measurement';
import { getStatusColor, getStatusLabel } from '../../utils/parameterRules';
import { CheckCircle, AlertTriangle, XCircle, MinusCircle } from 'reicon-react-native';

interface StatusBadgeProps {
  status: ParameterStatus;
  size?: 'sm' | 'md';
}

const icons = {
  normal: CheckCircle,
  warning: AlertTriangle,
  critical: XCircle,
  no_data: MinusCircle,
};

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const { isDark } = useTheme();
  const Icon = icons[status];
  const statusColor = getStatusColor(status, isDark ? 'dark' : 'light');

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Icon
        size={size === 'sm' ? 14 : 16}
        color={statusColor}
        style={{ marginRight: spacing[1] }}
      />
      <Text style={{ color: statusColor, fontSize: size === 'sm' ? 12 : 14, fontWeight: '500' }}>
        {getStatusLabel(status)}
      </Text>
    </View>
  );
}
