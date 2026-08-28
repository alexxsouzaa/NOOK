import React from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface ToggleProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel?: string;
}

export function Toggle({ value, onValueChange, accessibilityLabel }: ToggleProps) {
  const { colors } = useTheme();
  const thumbColor = value ? colors.background : '#FFFFFF';

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      onPress={() => onValueChange(!value)}
      style={{
        width: 40,
        height: 22,
        borderRadius: 9999,
        backgroundColor: value ? colors.primary : colors.borderStrong,
        padding: 2,
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9999,
          backgroundColor: thumbColor,
          transform: [{ translateX: value ? 18 : 0 }],
        }}
      />
    </Pressable>
  );
}
