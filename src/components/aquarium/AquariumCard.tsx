import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Aquarium } from '../../types/aquarium';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Thermometer, FlaskConical } from 'lucide-react-native';

interface AquariumCardProps {
  aquarium: Aquarium;
  onPress?: () => void;
}

const typeLabels: Record<string, string> = {
  freshwater: 'Água Doce',
  saltwater: 'Água Salgada',
  brackish: 'Salobra',
  paludarium: 'Paludário',
  riparium: 'Ripário',
  vivarium: 'Vivário',
};

export function AquariumCard({ aquarium, onPress }: AquariumCardProps) {
  const { colors } = useTheme();

  return (
    <Card onPress={onPress}>
      <View
        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 18, fontWeight: '600', color: colors.textPrimary }}>
            {aquarium.name}
          </Text>
          <Text style={{ fontSize: 14, color: colors.textSecondary, marginTop: 4 }}>
            {aquarium.volume}L • {typeLabels[aquarium.type] || aquarium.type}
          </Text>
        </View>
        <Badge label={typeLabels[aquarium.type] || aquarium.type} variant="default" />
      </View>

      <View style={{ flexDirection: 'row', marginTop: 16, gap: 16 }}>
        {aquarium.temperatureTarget && (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Thermometer size={14} color={colors.textMuted} style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 12, color: colors.textMuted }}>
              {aquarium.temperatureTarget}°C
            </Text>
          </View>
        )}
        {aquarium.phTarget && (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <FlaskConical size={14} color={colors.textMuted} style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 12, color: colors.textMuted }}>pH {aquarium.phTarget}</Text>
          </View>
        )}
      </View>
    </Card>
  );
}
