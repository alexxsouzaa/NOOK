import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { radius } from '../../theme';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  count?: number;
}

export function Chip({ label, selected, onPress, count }: ChipProps) {
  const { colors } = useTheme();
  const onPrimary = colors.onPrimary;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        {
          borderColor: selected ? 'transparent' : colors.border,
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
        <Text
          style={{ fontSize: 10, color: selected ? onPrimary : colors.textMuted, opacity: 0.7 }}
        >
          {count}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 32,
    paddingHorizontal: spacing[3.5],
    borderRadius: radius.full,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[1.5],
  },
});
