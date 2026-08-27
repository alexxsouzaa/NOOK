import React from 'react';
import { View, Pressable, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Text } from './Text';

interface TabsProps {
  tabs: string[];
  activeTab: number;
  onTabChange: (index: number) => void;
  style?: ViewStyle;
}

export function Tabs({ tabs, activeTab, onTabChange, style }: TabsProps) {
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
      {tabs.map((tab, index) => (
        <Pressable
          key={tab}
          onPress={() => onTabChange(index)}
          style={{
            flex: 1,
            paddingVertical: 8,
            paddingHorizontal: 12,
            borderRadius: 6,
            backgroundColor: activeTab === index ? colors.surface : 'transparent',
            alignItems: 'center',
          }}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === index }}
        >
          <Text
            variant="bodySmall"
            color={activeTab === index ? colors.textPrimary : colors.textMuted}
            style={{ fontWeight: activeTab === index ? '600' : '400' }}
          >
            {tab}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
