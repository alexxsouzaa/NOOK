import React from 'react';
import { View, Pressable, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Text } from './Text';

interface SegmentedControlProps {
  options: string[];
  selectedIndex: number;
  onChange: (index: number) => void;
  style?: ViewStyle;
}

export function SegmentedControl({
  options,
  selectedIndex,
  onChange,
  style,
}: SegmentedControlProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          backgroundColor: colors.surfaceSecondary,
          borderRadius: 8,
          padding: 4,
        },
        style,
      ]}
    >
      {options.map((option, index) => (
        <Pressable
          key={option}
          onPress={() => onChange(index)}
          style={{
            flex: 1,
            paddingVertical: 8,
            paddingHorizontal: 12,
            borderRadius: 6,
            backgroundColor: selectedIndex === index ? colors.primary : 'transparent',
            alignItems: 'center',
          }}
          accessibilityRole="radio"
          accessibilityState={{ checked: selectedIndex === index }}
        >
          <Text
            variant="bodySmall"
            color={selectedIndex === index ? '#FFFFFF' : colors.textSecondary}
            style={{ fontWeight: selectedIndex === index ? '600' : '400' }}
          >
            {option}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
