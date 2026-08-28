import React from 'react';
import { View, Pressable, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Text } from './Text';
import { radius } from '../../theme';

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
          backgroundColor: colors.surface,
          borderRadius: radius.field,
          borderWidth: 1,
          borderColor: colors.cardBorder,
          padding: 3,
          gap: 2,
        },
        style,
      ]}
    >
      {options.map((option, index) => {
        const active = selectedIndex === index;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(index)}
            style={{
              flex: 1,
              paddingVertical: 7,
              paddingHorizontal: 14,
              borderRadius: radius.xs,
              backgroundColor: active ? colors.textPrimary : 'transparent',
              alignItems: 'center',
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
          >
            <Text
              variant="bodySmall"
              color={active ? colors.background : colors.textSecondary}
              style={{ fontWeight: '500' }}
            >
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
