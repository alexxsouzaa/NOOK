import React from 'react';
import { View, Pressable, Animated, ViewStyle, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';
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
    padding: spacing[1],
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
    borderRadius: radius.sm,
    padding: spacing[1],
  },
  pill: {
    position: 'absolute',
    top: spacing[1],
    bottom: spacing[1],
    left: spacing[1],
    borderRadius: radius.xs,
  },
  item: {
    flex: 1,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: radius.xs,
    alignItems: 'center',
  },
});
