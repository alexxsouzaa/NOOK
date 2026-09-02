import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';
import { ParameterStatus } from '../../types/measurement';
import { getStatusColor, getStatusLabel } from '../../utils/parameterRules';
import { CheckCircle, AlertTriangle, XCircle, MinusCircle } from 'reicon-react-native';

interface ParameterCardProps {
  label: string;
  value?: number;
  unit?: string;
  status: ParameterStatus;
  target?: number;
}

const icons = {
  normal: CheckCircle,
  warning: AlertTriangle,
  critical: XCircle,
  no_data: MinusCircle,
};

export function ParameterCard({ label, value, unit, status, target }: ParameterCardProps) {
  const { colors, isDark } = useTheme();
  const Icon = icons[status];
  const statusColor = getStatusColor(status, isDark ? 'dark' : 'light');

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        padding: spacing[4],
        borderWidth: 1,
        borderColor: colors.border,
        flex: 1,
        minWidth: '45%',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 14, color: colors.textSecondary }}>{label}</Text>
        <Icon size={16} color={statusColor} />
      </View>
      <Text
        style={{
          fontSize: 24,
          fontWeight: '700',
          color: colors.textPrimary,
          marginTop: spacing[2],
        }}
      >
        {value !== undefined ? value.toFixed(1) : '--'}
        {unit && (
          <Text style={{ fontSize: 14, fontWeight: '400', color: colors.textMuted }}> {unit}</Text>
        )}
      </Text>
      <Text style={{ fontSize: 12, color: statusColor, marginTop: spacing[1] }}>
        {getStatusLabel(status)}
      </Text>
      {target !== undefined && (
        <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: spacing[0.5] }}>
          Meta: {target.toFixed(1)} {unit}
        </Text>
      )}
    </View>
  );
}
