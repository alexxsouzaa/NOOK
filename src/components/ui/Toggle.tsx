import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface ToggleProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel?: string;
  disabled?: boolean;
}

const TRACK_WIDTH = 45;
const TRACK_HEIGHT = 23;
const TRACK_BORDER = 2;
const THUMB_SIZE = 18;
const THUMB_OFF = 1;
const THUMB_ON = 20;

export function Toggle({
  value,
  onValueChange,
  accessibilityLabel,
  disabled = false,
}: ToggleProps) {
  const { colors } = useTheme();
  const [translateX] = useState(() => new Animated.Value(value ? THUMB_ON : THUMB_OFF));

  useEffect(() => {
    Animated.spring(translateX, {
      toValue: value ? THUMB_ON : THUMB_OFF,
      useNativeDriver: true,
      damping: 18,
      stiffness: 240,
      mass: 0.6,
    }).start();
  }, [value, translateX]);

  return (
    <Pressable
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      style={[
        styles.track,
        {
          borderColor: 'transparent',
          backgroundColor: value ? colors.primary : colors.border,
        },
        disabled && styles.disabled,
      ]}
    >
      <Animated.View
        style={[
          styles.thumb,
          { backgroundColor: colors.background },
          { transform: [{ translateX }] },
        ]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: 999,
    borderWidth: TRACK_BORDER,
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: 999,
  },
  disabled: {
    opacity: 0.5,
  },
});
