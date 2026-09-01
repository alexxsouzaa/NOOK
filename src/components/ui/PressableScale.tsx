import React, { useMemo } from 'react';
import {
  Pressable,
  Animated as RNAnimated,
  ViewStyle,
  PressableProps,
  StyleProp,
} from 'react-native';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  scaleTo?: number;
  style?: StyleProp<ViewStyle>;
}

export function PressableScale({
  children,
  scaleTo = 0.96,
  style,
  onPressIn,
  onPressOut,
  ...props
}: PressableScaleProps) {
  const reduced = useReducedMotion();
  const scale = useMemo(() => new RNAnimated.Value(1), []);

  const animateTo = (toValue: number) => {
    if (reduced) return;
    RNAnimated.spring(scale, {
      toValue,
      useNativeDriver: true,
      damping: 18,
      stiffness: 260,
      mass: 0.6,
    }).start();
  };

  return (
    <RNAnimated.View style={{ transform: [{ scale }] }}>
      <Pressable
        style={style}
        onPressIn={(e) => {
          animateTo(scaleTo);
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          animateTo(1);
          onPressOut?.(e);
        }}
        {...props}
      >
        {children}
      </Pressable>
    </RNAnimated.View>
  );
}
