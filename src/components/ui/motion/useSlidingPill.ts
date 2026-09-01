import { useEffect, useMemo, useState } from 'react';
import { Animated, LayoutChangeEvent } from 'react-native';
import { motion } from '../../../theme';
import { useReducedMotion } from '../../../hooks/useReducedMotion';

interface UseSlidingPillOptions {
  /** Quantidade de itens (larguras iguais). */
  itemCount: number;
  /** Índice ativo. */
  activeIndex: number;
  /** Padding horizontal interno do container (px). */
  padding?: number;
  /** Espaço horizontal entre itens (px). */
  gap?: number;
}

/**
 * Indicador "pílula" deslizante para seletores segmentados (Tabs,
 * SegmentedControl). Anima apenas transform/width, com tokens de motion.
 * Com redução de movimento, o indicador assume a posição ativa sem animar.
 */
export function useSlidingPill({
  itemCount,
  activeIndex,
  padding = 0,
  gap = 0,
}: UseSlidingPillOptions) {
  const reduced = useReducedMotion();
  const [containerWidth, setContainerWidth] = useState(0);
  const progress = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    if (reduced) {
      progress.setValue(activeIndex);
      return;
    }
    Animated.timing(progress, {
      toValue: activeIndex,
      duration: motion.duration.slow,
      easing: motion.easing.inOut,
      // Largura não é animável pelo native driver.
      useNativeDriver: false,
    }).start();
  }, [activeIndex, reduced, progress]);

  useEffect(() => {
    if (reduced) progress.setValue(activeIndex);
  }, [activeIndex, reduced, progress]);

  const onContainerLayout = (e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    if (width > 0) setContainerWidth(width);
  };

  const usableWidth = Math.max(containerWidth - padding * 2 - gap * (itemCount - 1), 0);
  const itemWidth = itemCount > 0 ? usableWidth / itemCount : 0;
  const step = itemWidth + gap;

  const animatedStyle =
    itemWidth > 0 && itemCount > 1
      ? {
          width: itemWidth,
          transform: [
            {
              translateX: progress.interpolate({
                inputRange: [0, itemCount - 1],
                outputRange: [0, step * (itemCount - 1)],
                extrapolate: 'clamp',
              }),
            },
          ],
        }
      : itemWidth > 0
        ? { width: itemWidth }
        : undefined;

  return { onContainerLayout, animatedStyle };
}
