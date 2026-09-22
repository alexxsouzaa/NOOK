import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Card, CardContent, CardFooter, CardHeader } from './Card';
import { Text } from './Text';
import { Bullhorn } from 'reicon-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';

export interface AdCardProps {
  /** Rótulo discreto do card (ex.: "Publicidade"). */
  label?: string;
  /** Título do anúncio. */
  title: string;
  /** Descrição do anúncio. */
  description?: string;
  /** Ilustração/imagem opcional (ReactNode). Quando ausente, exibe placeholder. */
  image?: React.ReactNode;
  /** Rótulo de ação exibido visualmente (ex.: "Saiba mais"). Sem interação. */
  actionLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Card de publicidade/anúncio reutilizável, baseado no Card do design system.
 * Puramente visual: sem interação. A imagem é opcional — quando ausente,
 * exibe um placeholder com ícone de megafone.
 */
export function AdCard({
  label = 'Publicidade',
  title,
  description,
  image,
  actionLabel,
  style,
}: AdCardProps) {
  const { colors } = useTheme();

  return (
    <Card gap={spacing[1]} style={style}>
      <CardHeader>
        <Text variant="microCaps" color={colors.textMuted}>
          {label}
        </Text>
      </CardHeader>

      {image ?? (
        <View style={[styles.imagePlaceholder, { backgroundColor: colors.surfaceSecondary }]}>
          <Bullhorn size={28} color={colors.textFaint} />
        </View>
      )}

      <CardContent gap={spacing[1]}>
        <Text variant="h3">{title}</Text>
        {description ? (
          <Text variant="bodySmall" color={colors.textMuted}>
            {description}
          </Text>
        ) : null}
      </CardContent>

      {actionLabel ? (
        <CardFooter>
          <Text variant="caption" color={colors.textSecondary}>
            {actionLabel}
          </Text>
        </CardFooter>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  imagePlaceholder: {
    height: 120,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
