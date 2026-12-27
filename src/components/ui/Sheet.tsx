import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  Animated,
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
  LayoutChangeEvent,
  DimensionValue,
  PanResponder,
  PanResponderGestureState,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from './Text';
import { useTheme } from '~/theme/ThemeContext';
import { motion, spacing } from '~/theme';
import { useReducedMotion } from '~/hooks/useReducedMotion';

interface SheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  /** Altura máxima do painel (ex.: '70%' ou número em px). */
  maxHeight?: DimensionValue;
  containerStyle?: StyleProp<ViewStyle>;
  /** Rótulo de acessibilidade do backdrop (fechar). */
  closeLabel?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Deslocamento vertical antes de aplicar resistência ao arraste. */
const DRAG_MAX_FOLLOW = 140;
/** Fração do movimento além de DRAG_MAX_FOLLOW (efeito mola). */
const DRAG_RESISTANCE = 0.35;
/** Fração da altura do painel que define o limiar de fechamento. */
const DRAG_CLOSE_RATIO = 0.25;
/** Velocidade (px/ms) que encerra o arraste em fling. */
const DRAG_FLING_VELOCITY = 0.4;

/**
 * Painel reutilizável em Modal nativo (padrão bottom-sheet).
 *
 * Padrão de abertura: fade do backdrop + deslocamento vertical do painel
 * a partir da sua própria origem (abaixo da tela). O fechamento reproduz o
 * movimento inverso, com o backdrop saindo em sincronia.
 *
 * O painel permanece montado durante a saída, desmontando apenas quando a
 * animação termina. Com redução de movimento, ele só aparece/desaparece
 * via opacidade (sem deslocamento).
 *
 * Ocupe o estado de "montado" + "animando" por enum (`phase`) para evitar
 * chamadas de setState síncronas dentro de effects (regras react-hooks).
 */
type Phase = 'closed' | 'opening' | 'open' | 'closing';

export function Sheet({
  visible,
  onClose,
  title,
  children,
  maxHeight,
  containerStyle,
  closeLabel = 'Fechar',
}: SheetProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const { height: windowHeight } = useWindowDimensions();

  const [phase, setPhase] = useState<Phase>(visible ? 'open' : 'closed');
  const [sheetHeight, setSheetHeight] = useState(0);
  const [opacity] = useState(() => new Animated.Value(reduced && visible ? 1 : 0));
  const [translateY] = useState(() => new Animated.Value(windowHeight));

  // Arraste vertical no indicador para fechar (não interfere nos ScrollViews
  // do conteúdo, que ficam abaixo da alça). Como o painel aberto está sempre
  // em translateY = 0, o deslocamento durante o arraste é o próprio `dy` do
  // gesto, aplicado direto na Animated.Value — sem ler o valor de volta (com
  // native driver essa leitura é assíncrona e podia travar no release).
  const panResponder = useMemo(() => {
    const snapBack = () => {
      if (reduced) {
        translateY.setValue(0);
        opacity.setValue(1);
        return;
      }
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        damping: 20,
        stiffness: 220,
        mass: 0.8,
      }).start();
      Animated.timing(opacity, {
        toValue: 1,
        duration: motion.duration.fast,
        useNativeDriver: true,
      }).start();
    };

    return PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, g: PanResponderGestureState) => {
        if (reduced) return false;
        if (phase !== 'open') return false;
        const vertical = Math.abs(g.dy) > 6;
        const dominant = Math.abs(g.dy) > Math.abs(g.dx) * 1.5;
        return vertical && dominant;
      },
      onPanResponderGrant: () => {
        translateY.stopAnimation();
        opacity.stopAnimation();
      },
      onPanResponderMove: (_evt, g: PanResponderGestureState) => {
        const raw = Math.max(0, g.dy);
        const dy =
          raw > DRAG_MAX_FOLLOW ? DRAG_MAX_FOLLOW + (raw - DRAG_MAX_FOLLOW) * DRAG_RESISTANCE : raw;
        translateY.setValue(dy);
        const slide = sheetHeight > 0 ? sheetHeight : windowHeight;
        const ratio = slide > 0 ? Math.min(1, dy / slide) : 0;
        // Clareia o backdrop conforme o painel desce.
        opacity.setValue(Math.max(0.05, 1 - ratio));
      },
      onPanResponderRelease: (_evt, g: PanResponderGestureState) => {
        const slide = sheetHeight > 0 ? sheetHeight : windowHeight;
        const pushed = Math.max(0, g.dy);
        const threshold = Math.max(90, slide * DRAG_CLOSE_RATIO);
        const fling = g.vy > DRAG_FLING_VELOCITY && pushed > 40;
        if (pushed > threshold || fling) {
          onClose();
        } else {
          snapBack();
        }
      },
      onPanResponderTerminate: () => snapBack(),
      onPanResponderTerminationRequest: () => false,
    });
  }, [reduced, phase, onClose, sheetHeight, windowHeight, opacity, translateY]);

  /**
   * Deriva `phase` a partir da prop `visible`. A atualização é feita em um
   * frame (requestAnimationFrame) para não tocar em estado de forma síncrona
   * dentro do effect — o frame extra não atrasa a animação, pois é o próprio
   * efeito seguinte que inicia a transição.
   */
  useEffect(() => {
    if (visible) {
      if (phase === 'closed') {
        const raf = requestAnimationFrame(() => setPhase('opening'));
        return () => cancelAnimationFrame(raf);
      }
      return;
    }
    if (phase === 'open' || phase === 'opening') {
      if (reduced) {
        const raf = requestAnimationFrame(() => setPhase('closed'));
        return () => cancelAnimationFrame(raf);
      }
      const raf = requestAnimationFrame(() => setPhase('closing'));
      return () => cancelAnimationFrame(raf);
    }
  }, [visible, phase, reduced]);

  useEffect(() => {
    if (phase === 'closed' || phase === 'open') return;

    const slide = sheetHeight > 0 ? sheetHeight : windowHeight;
    const entering = phase === 'opening';

    if (reduced) {
      opacity.setValue(1);
      translateY.setValue(0);
      const raf = requestAnimationFrame(() => setPhase(entering ? 'open' : 'closed'));
      return () => cancelAnimationFrame(raf);
    }

    // No fechamento o painel já parte da posição atual (ex.: fim de um
    // arraste); só reposicionamos fora da tela antes da entrada.
    if (entering) {
      Animated.timing(translateY, {
        toValue: slide,
        duration: 0,
        useNativeDriver: true,
      }).start();
    }

    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: entering ? 1 : 0,
        duration: entering ? motion.duration.slow : motion.duration.normal,
        easing: entering ? motion.easing.standard : motion.easing.inOut,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: entering ? 0 : slide,
        duration: entering ? motion.duration.slow : motion.duration.normal,
        easing: entering ? motion.easing.standard : motion.easing.inOut,
        useNativeDriver: true,
      }),
    ]);
    animation.start(({ finished }) => {
      if (finished) setPhase(entering ? 'open' : 'closed');
    });
    return () => animation.stop();
  }, [phase, reduced, sheetHeight, windowHeight, opacity, translateY]);

  const closed = phase === 'closed';

  const handleLayout = (e: LayoutChangeEvent) => {
    const height = e.nativeEvent.layout.height;
    if (height > 0) setSheetHeight((prev) => (Math.abs(prev - height) > 0.5 ? height : prev));
  };

  return (
    <Modal
      visible={!closed}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
          style={[StyleSheet.absoluteFill, styles.backdrop, { opacity }]}
          onPress={onClose}
        />
        <SafeAreaView style={styles.safe} pointerEvents="box-none">
          <Animated.View
            onLayout={phase === 'opening' ? handleLayout : undefined}
            accessibilityViewIsModal
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
              },
              maxHeight ? { maxHeight } : undefined,
              containerStyle,
              { transform: [{ translateY }] },
            ]}
          >
            <View
              {...panResponder.panHandlers}
              collapsable={false}
              accessible
              accessibilityLabel="Arraste para baixo para fechar"
              style={styles.dragZone}
            >
              <View style={[styles.handle, { backgroundColor: colors.borderStrong }]} />
            </View>
            {title ? (
              <Text variant="h3" color={colors.textPrimary} style={styles.title}>
                {title}
              </Text>
            ) : null}
            {children}
          </Animated.View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  backdrop: {
    // Fundo deve cobrir a tela inteira; opcionalmente translúcido.
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  safe: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    paddingBottom: spacing[4],
  },
  handle: {
    width: 32,
    height: 2,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: spacing[1],
    marginBottom: spacing[1],
  },
  dragZone: {
    alignSelf: 'center',
    width: '100%',
    paddingVertical: spacing[0.5],
    paddingHorizontal: spacing[4],
    // Área de toque confortável para o arraste, sem destacar visualmente.
    minHeight: 48,
  },
  title: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[1.5],
  },
});
