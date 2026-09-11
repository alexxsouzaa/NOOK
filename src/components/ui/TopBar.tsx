import React, { useEffect, useMemo } from 'react';
import { Animated, Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Text } from './Text';
import { ArrowLeft2 } from 'reicon-react-native';
import { motion, spacing } from '../../theme';
import { useTheme } from '../../theme/ThemeContext';

/**
 * Altura da faixa de conteúdo da TopBar (excluindo a área segura superior).
 * Fixa em todas as páginas e em ambos os modos (md/lg) para uniformidade.
 */
export const TOPBAR_HEIGHT = 72;

interface TopBarAction {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}

interface TopBarProps {
  title: string;
  /** Subtítulo exibido abaixo do título (modo grande). */
  subtitle?: string;
  onBack?: () => void;
  /** Mostra o botão de voltar (padrão: true). */
  showBack?: boolean;
  action?: TopBarAction;
  /** Conteúdo arbitrário à direita. */
  right?: React.ReactNode;
  /** Conteúdo arbitrário à esquerda (ex.: botão custom). */
  left?: React.ReactNode;
  /** 'md' — título h4 (padrão); 'lg' — título 30px bold + subtítulo. */
  titleSize?: 'md' | 'lg';
  /** Borda inferior estática (padrão: false). */
  hasBorder?: boolean;
  /**
   * Quando definido, adiciona automaticamente uma borda inferior sutil sempre
   * que o conteúdo estiver rolado para fora do topo. Use com o hook
   * useTopBarScroll para detectar o scroll do container.
   */
  scrolled?: boolean;
  style?: ViewStyle;
}

export function TopBar({
  title,
  subtitle,
  onBack,
  showBack = true,
  action,
  right,
  left,
  titleSize = 'md',
  hasBorder = false,
  scrolled,
  style,
}: TopBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const large = titleSize === 'lg';

  const scrollBorderOpacity = useMemo(() => new Animated.Value(0), []);
  useEffect(() => {
    Animated.timing(scrollBorderOpacity, {
      toValue: scrolled ? 1 : 0,
      duration: motion.duration.normal,
      useNativeDriver: true,
    }).start();
  }, [scrolled, scrollBorderOpacity]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: insets.top },
        hasBorder && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
        style,
      ]}
    >
      <View style={styles.row}>
        {showBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            onPress={() => (onBack ? onBack() : router.back())}
            hitSlop={8}
            style={({ pressed }) => [
              styles.circleBtn,
              { backgroundColor: colors.surface },
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft2 size={20} color={colors.textPrimary} />
          </Pressable>
        ) : null}

        {left}

        {large ? (
          <View style={styles.largeTitleWrap}>
            <Text
              variant="h2"
              numberOfLines={1}
              color={colors.textPrimary}
              style={styles.largeTitle}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text
                variant="caption"
                color={colors.textMuted}
                numberOfLines={1}
                style={styles.subtitle}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
        ) : (
          <Text variant="body" numberOfLines={1} color={colors.textPrimary} style={styles.mdTitle}>
            {title}
          </Text>
        )}

        {right ??
          (action ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={action.label}
              onPress={action.onPress}
              hitSlop={8}
              style={({ pressed }) => [
                styles.circleBtn,
                { backgroundColor: colors.surface },
                pressed && styles.pressed,
              ]}
            >
              {action.icon}
            </Pressable>
          ) : null)}
      </View>

      {typeof scrolled === 'boolean' ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: StyleSheet.hairlineWidth,
            backgroundColor: colors.border,
            opacity: scrollBorderOpacity,
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing[3],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
    height: TOPBAR_HEIGHT,
  },
  circleBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999,
  },
  pressed: {
    opacity: 0.8,
  },
  largeTitleWrap: {
    minWidth: 0,
    flex: 1,
    paddingHorizontal: spacing[1],
  },
  largeTitle: {
    flexShrink: 1,
  },
  subtitle: {
    marginTop: spacing[0.5],
  },
  mdTitle: {
    flexShrink: 1,
    flex: 1,
    paddingHorizontal: spacing[1],
  },
});
