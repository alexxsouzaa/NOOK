import React from 'react';
import { View, Pressable, Animated, ViewStyle, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { Text } from './Text';
import { radius } from '../../theme';
import { useSlidingPill } from './motion/useSlidingPill';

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
  const { onContainerLayout, animatedStyle } = useSlidingPill({
    itemCount: options.length,
    activeIndex: selectedIndex,
    padding: 3,
    gap: spacing[0.5],
  });

  return (
    <View
      onLayout={onContainerLayout}
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.cardBorder,
        },
        style,
      ]}
    >
      {animatedStyle ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.pill, { backgroundColor: colors.textPrimary }, animatedStyle]}
        />
      ) : null}

      {options.map((option, index) => {
        const active = selectedIndex === index;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(index)}
            style={styles.item}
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

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: radius.field,
    borderWidth: 1,
    padding: 3,
    gap: spacing[0.5],
  },
  pill: {
    position: 'absolute',
    top: 3,
    bottom: 3,
    left: 3,
    borderRadius: radius.xs,
  },
  item: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: spacing[3.5],
    borderRadius: radius.xs,
    alignItems: 'center',
  },
});
