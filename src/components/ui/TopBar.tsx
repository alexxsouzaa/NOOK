import React from 'react';
import { TouchableOpacity, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { ArrowLeft } from 'reicon-react-native';
import { spacing } from '../../theme';

interface TopBarAction {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}

interface TopBarProps {
  title: string;
  /** Subtítulo exibido abaixo do título (usado no modo grande). */
  subtitle?: string;
  onBack?: () => void;
  /** Mostra o botão de voltar (padrão: true). */
  showBack?: boolean;
  action?: TopBarAction;
  /** Conteúdo arbitrário à direita (usado no modo grande). */
  right?: React.ReactNode;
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
  titleSize = 'md',
  hasBorder = true,
  style,
}: TopBarProps) {
  const { colors } = useTheme();
  const large = titleSize === 'lg';

  return (
    <SafeAreaView
      edges={['top']}
      style={[
        {
          backgroundColor: colors.background,
          paddingHorizontal: spacing[3],
          minHeight: large ? undefined : 56,
          paddingBottom: large ? spacing[4] : 0,
          borderBottomWidth: hasBorder ? 1 : 0,
          borderBottomColor: colors.borderSubtle,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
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
            <ArrowLeft size={22} color={colors.textSecondary} />
          </TouchableOpacity>
        )}

        {large ? (
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 32, fontWeight: '700', color: colors.textPrimary }}>
              {title}
            </Text>
            {subtitle ? (
              <Text variant="caption" color={colors.textMuted} style={{ marginTop: 4 }}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        ) : (
          <Text variant="h4" color={colors.textPrimary} style={{ flex: 1 }}>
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
    </SafeAreaView>
  );
}
