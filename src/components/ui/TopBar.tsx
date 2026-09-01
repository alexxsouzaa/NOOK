import React, { useEffect, useMemo } from 'react';
import { Animated, TouchableOpacity, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { ArrowLeft2 } from 'reicon-react-native';
import { spacing, motion } from '../../theme';

/** Cor da borda inferior quando o conteúdo é rolado para fora do topo. */
export const TOPBAR_SCROLL_BORDER_COLOR = '#181818';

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
  /** 'md' — título h4 (padrão); 'lg' — título 32px bold + subtítulo. */
  titleSize?: 'md' | 'lg';
  /** Borda inferior estática (padrão: false). */
  hasBorder?: boolean;
  /**
   * Quando definido, adiciona automaticamente uma borda inferior na cor
   * TOPBAR_SCROLL_BORDER_COLOR sempre que o conteúdo estiver rolado para fora
   * do topo. Use com o hook useTopBarScroll para detectar o scroll do container.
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
        {
          backgroundColor: colors.background,
          paddingTop: insets.top,
          paddingHorizontal: spacing[3],
          borderBottomWidth: hasBorder ? 1 : 0,
          borderBottomColor: colors.borderSubtle,
        },
        style,
      ]}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing[1],
          height: TOPBAR_HEIGHT,
        }}
      >
        {showBack && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            onPress={() => (onBack ? onBack() : router.back())}
            style={{
              width: 40,
              height: 40,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ArrowLeft2 size={22} color={colors.textSecondary} />
          </TouchableOpacity>
        )}

        {left}

        {large ? (
          <View style={{ flex: 1 }}>
            <Text
              numberOfLines={1}
              style={{
                fontSize: 32,
                lineHeight: 40,
                fontWeight: '700',
                color: colors.textPrimary,
                flexShrink: 1,
              }}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text variant="caption" color={colors.textMuted} style={{ marginTop: spacing[1] }}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        ) : (
          <Text
            numberOfLines={1}
            style={{
              fontSize: 16,
              lineHeight: 22,
              fontWeight: '400',
              color: colors.textPrimary,
              flex: 1,
              flexShrink: 1,
            }}
          >
            {title}
          </Text>
        )}

        {right ??
          (action ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={action.label}
              onPress={action.onPress}
              style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
            >
              {action.icon}
            </TouchableOpacity>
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
            height: 1,
            backgroundColor: TOPBAR_SCROLL_BORDER_COLOR,
            opacity: scrollBorderOpacity,
          }}
        />
      ) : null}
    </View>
  );
}
