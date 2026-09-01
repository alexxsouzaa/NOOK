import React, { useEffect, useState } from 'react';
import { Animated, StyleProp, ViewStyle } from 'react-native';
import { motion } from '../../../theme';
import { useReducedMotion } from '../../../hooks/useReducedMotion';

interface FadeInViewProps {
  children: React.ReactNode;
  /** Duração da entrada (padrão: motion.duration.slow). */
  duration?: number;
  /** Deslocamento vertical inicial em px (padrão: 8). Use 0 para fade puro. */
  translateY?: number;
  /** Atraso antes de iniciar (ms). */
  delay?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Entrada padrão de conteúdo que aparece (estados vazios, erros,
 * seções carregadas). Anima apenas opacity + transform (GPU).
 * Com redução de movimento, o conteúdo é exibido imediatamente.
 */
export function FadeInView({
  children,
  duration = motion.duration.slow,
  translateY = 8,
  delay = 0,
  style,
}: FadeInViewProps) {
  const reduced = useReducedMotion();
  const opacity = useState(() => new Animated.Value(0))[0];
  const shift = useState(() => new Animated.Value(translateY))[0];

  useEffect(() => {
    if (reduced) {
      opacity.setValue(1);
      shift.setValue(0);
      return;
    }
    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        easing: motion.easing.standard,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(shift, {
        toValue: 0,
        duration,
        easing: motion.easing.standard,
        delay,
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [reduced, duration, translateY, delay, opacity, shift]);

  const animatedStyle = reduced
    ? undefined
    : { opacity, transform: [{ translateY: shift }] as const };

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
