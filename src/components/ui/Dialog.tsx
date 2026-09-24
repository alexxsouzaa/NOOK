import React, { createContext, useContext, useEffect, useState } from 'react';
import { Modal, Pressable, Animated, StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'reicon-react-native';
import { Text } from './Text';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { useTheme } from '../../theme/ThemeContext';
import { motion, radius, shadows, spacing } from '../../theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/* ------------------------------------------------------------------ */
/* Contexto                                                            */
/* ------------------------------------------------------------------ */

interface DialogContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialogContext() {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error('Componentes do Dialog devem ser usados dentro de <Dialog>.');
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

interface DialogProps {
  /** Modo controlado: define se o diálogo está aberto. */
  open?: boolean;
  /** Modo controlado: chamado quando o diálogo pede para abrir/fechar. */
  onOpenChange?: (open: boolean) => void;
  /** Modo não controlado: estado inicial. */
  defaultOpen?: boolean;
  children: React.ReactNode;
}

/**
 * Raiz do diálogo (padrão shadcn `AlertDialog`, otimizado para mobile).
 * Suporta modo controlado (`open`/`onOpenChange`) e não controlado
 * (`defaultOpen` + `DialogTrigger`).
 */
export function Dialog({ open, onOpenChange, defaultOpen = false, children }: DialogProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <DialogContext.Provider value={{ open: isOpen, setOpen }}>{children}</DialogContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Trigger                                                             */
/* ------------------------------------------------------------------ */

interface DialogTriggerProps {
  /** Repassa o `onPress` ao filho em vez de envolver em um Pressable. */
  asChild?: boolean;
  children: React.ReactNode;
}

export function DialogTrigger({ asChild, children }: DialogTriggerProps) {
  const { setOpen } = useDialogContext();

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<{ onPress?: () => void }>, {
      onPress: () => {
        (children.props as { onPress?: () => void }).onPress?.();
        setOpen(true);
      },
    });
  }

  return <Pressable onPress={() => setOpen(true)}>{children}</Pressable>;
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

type Phase = 'closed' | 'opening' | 'open' | 'closing';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface DialogContentProps {
  children: React.ReactNode;
  /** Rótulo de acessibilidade do backdrop e do botão fechar. */
  closeLabel?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

/**
 * Painel do diálogo em Modal nativo.
 *
 * Padrão de abertura: fade do backdrop + fade/scale do painel (zoom-in 95%).
 * O fechamento reproduz o movimento inverso. Com redução de movimento, o
 * painel só aparece/desaparece via opacidade (sem scale).
 *
 * O estado de "montado" + "animando" é derivado por enum (`phase`) para evitar
 * chamadas de setState síncronas dentro de effects (regras react-hooks).
 */
export function DialogContent({
  children,
  closeLabel = 'Fechar',
  containerStyle,
}: DialogContentProps) {
  const { open, setOpen } = useDialogContext();
  const { colors } = useTheme();
  const reduced = useReducedMotion();

  const [phase, setPhase] = useState<Phase>(open ? 'open' : 'closed');
  const [opacity] = useState(() => new Animated.Value(reduced && open ? 1 : 0));
  const [scale] = useState(() => new Animated.Value(reduced && open ? 1 : 0.95));

  useEffect(() => {
    if (open) {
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
  }, [open, phase, reduced]);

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
      onRequestClose={() => setOpen(false)}
    >
      <View style={styles.root}>
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
          style={[StyleSheet.absoluteFill, styles.backdrop, { opacity }]}
          onPress={() => setOpen(false)}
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
              onPress={() => setOpen(false)}
              accessibilityLabel={closeLabel}
              style={styles.close}
            />
            {children}
          </Animated.View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Header / Title / Description                                        */
/* ------------------------------------------------------------------ */

export function DialogHeader({ children }: { children: React.ReactNode }) {
  return <View style={styles.header}>{children}</View>;
}

export function DialogTitle({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <Text variant="h3" color={colors.textPrimary} style={styles.title}>
      {children}
    </Text>
  );
}

export function DialogDescription({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <Text variant="bodySmall" color={colors.textSecondary} style={styles.description}>
      {children}
    </Text>
  );
}

/* ------------------------------------------------------------------ */
/* Footer / Cancel / Action                                            */
/* ------------------------------------------------------------------ */

export function DialogFooter({ children }: { children: React.ReactNode }) {
  return <View style={styles.footer}>{children}</View>;
}

interface DialogCancelProps {
  title: string;
  variant?:
    'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'success' | 'danger' | 'link';
  style?: StyleProp<ViewStyle>;
}

/** Botão que fecha o diálogo (equivalente ao `AlertDialogCancel`). */
export function DialogCancel({ title, variant = 'ghost', style }: DialogCancelProps) {
  const { setOpen } = useDialogContext();
  return <Button variant={variant} title={title} onPress={() => setOpen(false)} style={style} />;
}

interface DialogActionProps {
  title: string;
  variant?:
    'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'success' | 'danger' | 'link';
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/** Botão de ação principal (equivalente ao `AlertDialogAction`). */
export function DialogAction({ title, variant = 'primary', onPress, style }: DialogActionProps) {
  return <Button variant={variant} title={title} onPress={onPress} style={style} />;
}

/* ------------------------------------------------------------------ */
/* Estilos                                                             */
/* ------------------------------------------------------------------ */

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
  header: {
    alignItems: 'center',
    gap: spacing[1.5],
  },
  title: {
    textAlign: 'center',
    paddingRight: spacing[8],
  },
  description: {
    textAlign: 'center',
  },
  footer: {
    marginTop: spacing[5],
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing[3],
  },
});
