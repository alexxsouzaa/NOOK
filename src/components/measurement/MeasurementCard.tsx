import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Measurement, ParameterLimits } from '../../types/measurement';
import { evaluateAllParameters } from '../../utils/parameterRules';
import { StatusBadge } from '../ui/StatusBadge';
import { Thermometer, FlaskConical, Droplets } from 'lucide-react-native';

interface MeasurementCardProps {
  measurement: Measurement;
  limits?: Record<string, ParameterLimits>;
}

export function MeasurementCard({ measurement, limits }: MeasurementCardProps) {
  const { colors } = useTheme();
  const statuses = evaluateAllParameters(measurement, limits);

  const date =
    measurement.measuredAt instanceof Date
      ? measurement.measuredAt
      : new Date(measurement.measuredAt);

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 14, fontWeight: '500', color: colors.textPrimary }}>
          {date.toLocaleDateString('pt-BR')}
        </Text>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>
          {date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        {measurement.temperature !== undefined && (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Thermometer size={14} color={colors.textMuted} style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 14, color: colors.textPrimary }}>
              {measurement.temperature.toFixed(1)}°C
            </Text>
            <View style={{ marginLeft: 4 }}>
              <StatusBadge status={statuses.temperature} size="sm" />
            </View>
          </View>
        )}
        {measurement.ph !== undefined && (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <FlaskConical size={14} color={colors.textMuted} style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 14, color: colors.textPrimary }}>
              pH {measurement.ph.toFixed(1)}
            </Text>
            <View style={{ marginLeft: 4 }}>
              <StatusBadge status={statuses.ph} size="sm" />
            </View>
          </View>
        )}
        {measurement.ammonia !== undefined && (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Droplets size={14} color={colors.textMuted} style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 14, color: colors.textPrimary }}>
              NH₃ {measurement.ammonia.toFixed(2)}
            </Text>
            <View style={{ marginLeft: 4 }}>
              <StatusBadge status={statuses.ammonia} size="sm" />
            </View>
          </View>
        )}
      </View>

      {measurement.notes && (
        <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 8 }}>
          {measurement.notes}
        </Text>
      )}
    </View>
  );
}
