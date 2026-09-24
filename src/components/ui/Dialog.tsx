import React, { useEffect, useState } from 'react';
import { Modal, Pressable, Animated, StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'reicon-react-native';
import { Text } from './Text';
import { IconButton } from './IconButton';
import { useTheme } from '../../theme/ThemeContext';
import { motion, radius, shadows, spacing } from '../../theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface DialogProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  /** Ações do rodapé (ex.: botões Cancelar/Confirmar). */
  footer?: React.ReactNode;
  /** Rótulo de acessibilidade do backdrop e do botão fechar. */
  closeLabel?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Diálogo centralizado em Modal nativo (padrão shadcn dialog, otimizado p/ mobile).
 *
 * Padrão de abertura: fade do backdrop + fade/scale do painel (zoom-in 95%).
 * O fechamento reproduz o movimento inverso. Com redução de movimento, o
 * painel só aparece/desaparece via opacidade (sem scale).
 *
 * O estado de "montado" + "animando" é derivado por enum (`phase`) para evitar
 * chamadas de setState síncronas dentro de effects (regras react-hooks).
 */
type Phase = 'closed' | 'opening' | 'open' | 'closing';

export function Dialog({
  visible,
  onClose,
  title,
  description,
  children,
  footer,
  closeLabel = 'Fechar',
  containerStyle,
}: DialogProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();

  const [phase, setPhase] = useState<Phase>(visible ? 'open' : 'closed');
  const [opacity] = useState(() => new Animated.Value(reduced && visible ? 1 : 0));
  const [scale] = useState(() => new Animated.Value(reduced && visible ? 1 : 0.95));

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

    const entering = phase === 'opening';

    if (reduced) {
      opacity.setValue(1);
      scale.setValue(1);
      const raf = requestAnimationFrame(() => setPhase(entering ? 'open' : 'closed'));
      return () => cancelAnimationFrame(raf);
    }

    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: entering ? 1 : 0,
        duration: entering ? motion.duration.slow : motion.duration.normal,
        easing: entering ? motion.easing.standard : motion.easing.inOut,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: entering ? 1 : 0.95,
        duration: entering ? motion.duration.slow : motion.duration.normal,
        easing: entering ? motion.easing.standard : motion.easing.inOut,
        useNativeDriver: true,
      }),
    ]);
    animation.start(({ finished }) => {
      if (finished) setPhase(entering ? 'open' : 'closed');
    });
    return () => animation.stop();
  }, [phase, reduced, opacity, scale]);

  const closed = phase === 'closed';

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
            accessibilityViewIsModal
            style={[
              styles.dialog,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                shadowColor: '#000',
              },
              containerStyle,
              { opacity, transform: [{ scale }] },
            ]}
          >
            <IconButton
              icon={<X size={18} color={colors.textMuted} />}
              onPress={onClose}
              accessibilityLabel={closeLabel}
              style={styles.close}
            />
            {title ? (
              <Text variant="h3" color={colors.textPrimary} style={styles.title}>
                {title}
              </Text>
            ) : null}
            {description ? (
              <Text variant="bodySmall" color={colors.textSecondary} style={styles.description}>
                {description}
              </Text>
            ) : null}
            {children ? <View style={styles.content}>{children}</View> : null}
            {footer ? <View style={styles.footer}>{footer}</View> : null}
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  safe: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[6],
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing[5],
    ...shadows.lg,
  },
  close: {
    position: 'absolute',
    top: spacing[3],
    right: spacing[3],
  },
  title: {
    textAlign: 'center',
    paddingRight: spacing[8],
  },
  description: {
    textAlign: 'center',
    marginTop: spacing[1.5],
  },
  content: {
    marginTop: spacing[4],
  },
  footer: {
    marginTop: spacing[5],
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing[3],
  },
});
