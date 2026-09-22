import React from 'react';
import { View, Image, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Card, CardFooter, CardHeader } from './Card';
import { Text } from './Text';
import { Bullhorn } from 'reicon-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';

export type AdImageSize = 'banner' | 'square' | 'wide';

/** Proporção (largura/altura) de cada padrão de imagem do anúncio. */
const IMAGE_ASPECT: Record<AdImageSize, number> = {
  banner: 16 / 5,
  square: 1,
  wide: 4 / 1,
};

export interface AdCardProps {
  /** Rótulo discreto do card (ex.: "Publicidade"). */
  label?: string;
  /** Imagem do anúncio: URI (string, suporta GIF) ou asset local via require(). Quando ausente, exibe placeholder. */
  image?: string | number;
  /** Padrão de proporção da imagem. */
  imageSize?: AdImageSize;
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
  image,
  imageSize = 'banner',
  actionLabel,
  style,
}: AdCardProps) {
  const { colors } = useTheme();
  const aspect = IMAGE_ASPECT[imageSize];

  return (
    <Card gap={spacing[1]} style={style}>
      <CardHeader>
        <Text variant="microCaps" color={colors.textMuted} style={styles.label}>
          {label}
        </Text>
      </CardHeader>

      {image ? (
        <View style={[styles.imageBox, { aspectRatio: aspect }]}>
          <Image
            source={typeof image === 'string' ? { uri: image } : image}
            style={styles.image}
            resizeMode="cover"
          />
        </View>
      ) : (
        <View
          style={[
            styles.imageBox,
            styles.imagePlaceholder,
            { aspectRatio: aspect, backgroundColor: colors.surfaceSecondary },
          ]}
        >
          <Bullhorn size={28} color={colors.textFaint} />
        </View>
      )}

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
  label: {
    paddingBottom: spacing[2],
  },
  imageBox: {
    width: '100%',
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
