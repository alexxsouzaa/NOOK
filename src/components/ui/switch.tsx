import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface SwitchProps {
  /** Estado ligado/desligado. */
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}

const TRACK_WIDTH = 32;
const TRACK_HEIGHT = 18;
const THUMB_SIZE = 16;
const THUMB_OFF = 0;
const THUMB_ON = TRACK_WIDTH - THUMB_SIZE;

export function Switch({
  checked = false,
  onCheckedChange,
  disabled = false,
  accessibilityLabel,
}: SwitchProps) {
  const { colors } = useTheme();
  const [translateX] = useState(() => new Animated.Value(checked ? THUMB_ON : THUMB_OFF));

  useEffect(() => {
    Animated.spring(translateX, {
      toValue: checked ? THUMB_ON : THUMB_OFF,
      useNativeDriver: true,
      damping: 18,
      stiffness: 240,
      mass: 0.6,
    }).start();
  }, [checked, translateX]);

  return (
    <Pressable
      disabled={disabled}
      onPress={() => onCheckedChange?.(!checked)}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked, disabled }}
      style={[
        styles.track,
        {
          backgroundColor: checked ? colors.primary : colors.border,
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
    alignItems: 'center',
    flexDirection: 'row',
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
