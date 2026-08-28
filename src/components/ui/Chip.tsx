import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  count?: number;
}

export function Chip({ label, selected, onPress, count }: ChipProps) {
  const { colors, isDark } = useTheme();
  const onPrimary = isDark ? '#101010' : '#FFFFFF';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        {
          borderColor: selected ? colors.primary : colors.border,
          backgroundColor: selected ? colors.primary : 'transparent',
        },
      ]}
    >
      <Text
        style={{
          color: selected ? onPrimary : colors.textSecondary,
          fontSize: 13,
          fontWeight: '500',
        }}
      >
        {label}
      </Text>
      {count !== undefined && count !== null && (
        <View
          style={[
            styles.count,
            { backgroundColor: selected ? 'rgba(255,255,255,0.25)' : colors.surfaceSecondary },
          ]}
        >
          <Text
            style={{
              color: selected ? onPrimary : colors.textMuted,
              fontSize: 11,
              fontWeight: '600',
            }}
          >
            {count}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 9999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
  },
  count: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
});
