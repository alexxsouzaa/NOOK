import React from 'react';
import { View, Pressable, Animated, ViewStyle, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Text } from './Text';
import { useSlidingPill } from './motion/useSlidingPill';

interface TabsProps {
  tabs: string[];
  activeTab: number;
  onTabChange: (index: number) => void;
  style?: ViewStyle;
}

export function Tabs({ tabs, activeTab, onTabChange, style }: TabsProps) {
  const { colors } = useTheme();
  const { onContainerLayout, animatedStyle } = useSlidingPill({
    itemCount: tabs.length,
    activeIndex: activeTab,
    padding: 4,
    gap: 0,
  });

  return (
    <View
      onLayout={onContainerLayout}
      style={[styles.container, { backgroundColor: colors.surfaceSecondary }, style]}
    >
      {animatedStyle ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.pill, { backgroundColor: colors.surface }, animatedStyle]}
        />
      ) : null}

      {tabs.map((tab, index) => {
        const active = activeTab === index;
        return (
          <Pressable
            key={tab}
            onPress={() => onTabChange(index)}
            style={styles.item}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
          >
            <Text
              variant="bodySmall"
              color={active ? colors.textPrimary : colors.textMuted}
              style={{ fontWeight: active ? '600' : '400' }}
            >
              {tab}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 8,
    padding: 4,
  },
  pill: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: 6,
  },
  item: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
});
