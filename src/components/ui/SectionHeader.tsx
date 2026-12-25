import React from 'react';
import { View, StyleProp, ViewStyle, StyleSheet } from 'react-native';
import { Text } from './Text';
import { spacing } from '../../theme';

interface SectionHeaderProps {
  title: string;
  /** Conteúdo à direita do título (ex.: Badge de contagem). */
  trailing?: React.ReactNode;
  /** Variante de tipografia do título (padrão: body). */
  variant?: 'body' | 'bodySmall';
  style?: StyleProp<ViewStyle>;
}

/**
 * Cabeçalho de seção reutilizável — padrão visual compacto do app.
 * Substitui o `sectionHeader`/`sectionTitle` duplicado em cada tela.
 */
export function SectionHeader({ title, trailing, variant = 'body', style }: SectionHeaderProps) {
  return (
    <View style={[styles.container, style]}>
      <Text variant={variant} style={styles.title}>
        {title}
      </Text>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing[2],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  title: {
    flexShrink: 1,
    fontWeight: '600',
  },
  trailing: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
});
