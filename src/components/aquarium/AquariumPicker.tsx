import React from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../ui/Text';
import { BottomSheet } from '../ui/motion/BottomSheet';
import { useTheme } from '../../theme/ThemeContext';
import { Drops, Plus, Check } from 'reicon-react-native';

interface AquariumPickerProps {
  visible: boolean;
  aquariums: { id: string; name: string; volume: number }[];
  selectedId: string | null;
  onClose: () => void;
  onSelect: (id: string) => void;
  onAddNew: () => void;
}

export function AquariumPicker({
  visible,
  aquariums,
  selectedId,
  onClose,
  onSelect,
  onAddNew,
}: AquariumPickerProps) {
  const { colors } = useTheme();

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Trocar aquário" maxHeight="70%">
      <ScrollView contentContainerStyle={styles.sheetBody}>
        {aquariums.map((aq) => {
          const active = aq.id === selectedId;
          return (
            <TouchableOpacity
              key={aq.id}
              accessibilityRole="button"
              accessibilityLabel={aq.name}
              accessibilityState={{ selected: active }}
              onPress={() => onSelect(aq.id)}
              style={[
                styles.pickItem,
                {
                  backgroundColor: colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <View style={[styles.pickIcon, { backgroundColor: colors.surfaceSecondary }]}>
                <Drops size={20} color={colors.textMuted} />
              </View>
              <View style={styles.pickInfoCircle}>
                <Text variant="body" color={colors.textPrimary} style={{ fontWeight: '600' }}>
                  {aq.name}
                </Text>
                <Text variant="caption" color={colors.textMuted}>
                  {aq.volume} L
                </Text>
              </View>
              {active && <Check size={20} color={colors.primary} />}
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Adicionar novo aquário"
          onPress={onAddNew}
          style={[styles.addNew, { borderColor: colors.border }]}
        >
          <Plus size={18} color={colors.textMuted} />
          <Text variant="bodySmall" color={colors.textMuted}>
            Adicionar novo aquário
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBody: {
    padding: 20,
    gap: 8,
  },
  pickItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  pickIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickInfoCircle: {
    flex: 1,
  },
  addNew: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginTop: 8,
  },
});
