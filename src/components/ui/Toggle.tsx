import React, { useEffect, useState } from 'react';
import { Pressable, Animated } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { motion } from '../../theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface ToggleProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel?: string;
}

export function Toggle({ value, onValueChange, accessibilityLabel }: ToggleProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const thumbColor = value ? colors.background : '#FFFFFF';
  const translateX = useState(() => new Animated.Value(value ? 18 : 0))[0];

  useEffect(() => {
    if (reduced) {
      translateX.setValue(value ? 18 : 0);
      return;
    }
    Animated.timing(translateX, {
      toValue: value ? 18 : 0,
      duration: motion.duration.fast,
      easing: motion.easing.inOut,
      useNativeDriver: true,
    }).start();
  }, [value, reduced, translateX]);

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
        padding: spacing[0.5],
        justifyContent: 'center',
      }}
    >
      <Animated.View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9999,
          backgroundColor: thumbColor,
          transform: [{ translateX }],
        }}
      />
    </Pressable>
  );
}
