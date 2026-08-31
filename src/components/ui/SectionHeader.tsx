import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';

interface SectionHeaderProps {
  title: string;
  /** Conteúdo à direita do título (ex.: Badge de contagem). */
  trailing?: React.ReactNode;
  /** Variante de tipografia do título (padrão: body). */
  variant?: 'body' | 'bodySmall';
  style?: ViewStyle;
}

/**
 * Cabeçalho de seção reutilizável — padrão visual compacto do app.
 * Substitui o `sectionHeader`/`sectionTitle` duplicado em cada tela.
 */
export function SectionHeader({ title, trailing, variant = 'body', style }: SectionHeaderProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.header, style]}>
      <Text variant={variant} color={colors.textPrimary} style={styles.title}>
        {title}
      </Text>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
    marginBottom: spacing[2],
  },
  title: {
    fontWeight: '600',
    flexShrink: 1,
  },
  trailing: {
    flexShrink: 0,
  },
});
