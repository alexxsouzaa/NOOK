import React from 'react';
import { TouchableOpacity, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { ArrowLeft2 } from 'reicon-react-native';
import { spacing } from '../../theme';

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
  /** Borda inferior (padrão: true). */
  hasBorder?: boolean;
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
  style,
}: TopBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const large = titleSize === 'lg';

  return (
    <View
      style={[
        {
          backgroundColor: colors.background,
          paddingTop: large ? insets.top + spacing[4] : insets.top + spacing[2],
          paddingHorizontal: spacing[3],
          paddingBottom: large ? spacing[4] : spacing[2],
          minHeight: large ? undefined : 56,
          justifyContent: 'center',
          borderBottomWidth: hasBorder ? 1 : 0,
          borderBottomColor: colors.borderSubtle,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1] }}>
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
              <Text variant="caption" color={colors.textMuted} style={{ marginTop: 4 }}>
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
    </View>
  );
}
