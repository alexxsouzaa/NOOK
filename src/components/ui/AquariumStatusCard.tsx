import React from 'react';
import { View, StyleProp, ViewStyle, StyleSheet } from 'react-native';
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from './Card';
import { Text } from './Text';
import { Skeleton } from './Skeleton';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme';

/**
 * Linha de informação do card de status: ponto de cor, valor em destaque
 * (por exemplo, uma porcentagem) e rótulo secundário na mesma linha.
 */
export interface AquariumStatusMetric {
  key: string;
  value: string;
  label: string;
  color?: string;
}

export interface AquariumStatusCardProps {
  title: string;
  /** Informação complementar no cabeçalho (ex.: "8/8"). */
  trailing?: string;
  /** Nome acessível da informação complementar, quando ela for uma contagem. */
  trailingAccessibilityLabel?: string;
  metrics: AquariumStatusMetric[];
  /** Visual circular à direita (anel de saúde ou de pontuação). */
  visual: React.ReactNode;
  /** Usado também no skeleton para reservar o mesmo espaço do visual. */
  visualSize?: number;
  /** Espaçamento entre cabeçalho, conteúdo e rodapé (padrão: spacing[1]). */
  gap?: number;
  detail?: string;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Layout compartilhado dos cards de status do aquário.
 * Centraliza estrutura, tipografia, espaçamentos, estados de carregamento/erro
 * e o rodapé de contexto para que Home e Testes usem a mesma linguagem visual.
 */
export function AquariumStatusCard({
  title,
  trailing,
  trailingAccessibilityLabel,
  metrics,
  visual,
  visualSize = 116,
  gap = spacing[1],
  detail,
  isLoading = false,
  isError = false,
  errorMessage = 'Não foi possível carregar os dados.',
  onPress,
  accessibilityLabel,
  style,
}: AquariumStatusCardProps) {
  const { colors } = useTheme();

  if (isLoading) {
    return (
      <Card gap={gap} style={style}>
        <CardHeader>
          <Skeleton width="40%" height={11} borderRadius={radius['2xs']} />
        </CardHeader>
        <CardContent style={styles.heroRow}>
          <View style={styles.infoColumn}>
            {metrics.map((metric) => (
              <View key={metric.key} style={styles.metricRow}>
                <Skeleton width={8} height={8} borderRadius={radius['2xs']} />
                <Skeleton width="70%" height={16} borderRadius={radius['2xs']} />
              </View>
            ))}
          </View>
          <Skeleton width={visualSize} height={visualSize} borderRadius={visualSize / 2} />
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card gap={gap} style={style}>
        <CardHeader>
          <CardDescription style={styles.cardLabel} numberOfLines={1}>
            {title}
          </CardDescription>
        </CardHeader>
        <CardDescription>{errorMessage}</CardDescription>
      </Card>
    );
  }

  return (
    <Card
      onPress={onPress}
      gap={gap}
      style={[{ padding: spacing[4] }, style]}
      accessibilityLabel={onPress ? accessibilityLabel : undefined}
    >
      <CardHeader style={styles.header}>
        <CardDescription style={styles.cardLabel}>{title}</CardDescription>
        {trailing ? (
          <Text
            variant="caption"
            color={colors.textMuted}
            accessibilityLabel={trailingAccessibilityLabel}
            style={styles.trailing}
          >
            {trailing}
          </Text>
        ) : null}
      </CardHeader>

      <CardContent style={styles.heroRow}>
        <View style={styles.infoColumn}>
          {metrics.map((metric) => (
            <View key={metric.key} style={styles.metricRow}>
              {metric.color ? (
                <View style={[styles.dot, { backgroundColor: metric.color }]} />
              ) : null}
              <Text style={[styles.metricValue, { color: colors.textPrimary }]} numberOfLines={1}>
                {metric.value}
              </Text>
              <Text
                variant="caption"
                color={colors.textMuted}
                numberOfLines={2}
                style={styles.metricLabel}
              >
                {metric.label}
              </Text>
            </View>
          ))}
        </View>

        {visual}
      </CardContent>

      {detail ? (
        <CardFooter style={[styles.footer, { backgroundColor: colors.surfaceSecondary }]}>
          <CardDescription style={styles.detail}>{detail}</CardDescription>
        </CardFooter>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  cardLabel: {
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '700',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  trailing: {
    flexShrink: 0,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  infoColumn: {
    flex: 1,
    gap: spacing[2.5],
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius['2xs'],
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 20,
    letterSpacing: -0.3,
  },
  metricLabel: {
    flexShrink: 1,
  },
  footer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: radius.sm,
  },
  detail: {
    marginTop: spacing[0.5],
  },
});
