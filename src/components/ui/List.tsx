import React, { Children, isValidElement, cloneElement } from 'react';
import { View, Pressable, ViewStyle, StyleProp, StyleSheet } from 'react-native';
import { Text as RNText } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';

interface RowIconProps {
  icon?: React.ReactNode;
  /**
   * Cor de fundo opcional para envolver o ícone numa bolha discreta.
   * Quando omitida, o ícone é renderizado direto (plano, sem container) — padrão silencioso.
   * Use apenas quando a tinta importa (ex.: estado crítico de um parâmetro).
   */
  iconBg?: string;
}

function RowIcon({ icon, iconBg }: RowIconProps) {
  if (!icon) return null;
  if (!iconBg) return <View style={styles.plainIcon}>{icon}</View>;
  return <View style={[styles.iconBubble, { backgroundColor: iconBg }]}>{icon}</View>;
}

export interface ListRowProps extends RowIconProps {
  title: string;
  /**
   * Texto secundário (subtítulo), ex.: data, quantidade ou status.
   * Aceita string (renderizada como caption muted) ou um nó (ex.: Badge + texto).
   */
  subtitle?: React.ReactNode;
  /** Conteúdo à direita (ex.: Badge ou Chevron). */
  trailing?: React.ReactNode;
  /** Torna a linha interativa (usada para navegação). */
  onPress?: () => void;
  /** Cor do título (padrão: textPrimary do tema). */
  titleColor?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Linha de uma List — equivalente ao `.aq-list-row` do protótipo.
 * Ajustada para a direção plana/silenciosa: ícone sem bolha por padrão,
 * separação por divisor sutil e feedback de toque discreto.
 */
export function ListRow({
  title,
  subtitle,
  trailing,
  icon,
  iconBg,
  onPress,
  titleColor,
  accessibilityLabel,
  style,
}: ListRowProps) {
  const { colors } = useTheme();

  const content = (
    <>
      <RowIcon icon={icon} iconBg={iconBg} />
      <View style={styles.contentBody}>
        {title === '' ? null : (
          <RNText
            numberOfLines={1}
            style={[styles.title, { color: titleColor ?? colors.textPrimary }]}
          >
            {title}
          </RNText>
        )}
        {subtitle ? (
          typeof subtitle === 'string' ? (
            <RNText style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</RNText>
          ) : (
            <View style={styles.subtitleNode}>{subtitle}</View>
          )
        ) : null}
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </>
  );

  const rowStyle = [styles.row, { borderBottomColor: withAlpha(colors.border, 0.6) }];

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || title}
        onPress={onPress}
        style={({ pressed }) => [
          rowStyle,
          pressed && { backgroundColor: colors.surfaceHover },
          style,
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return <View style={[rowStyle, style]}>{content}</View>;
}

interface ListProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  gap?: number;
}

/**
 * Lista plana — sem container (sem borda/fundo próprio); as linhas se separam
 * por divisores horizontais sutis. Compatível com os padrões estruturais existentes.
 */
export function List({ children, style, gap }: ListProps) {
  const items = Children.toArray(children).filter(
    (child): child is React.ReactElement<ListRowProps> => isValidElement<ListRowProps>(child)
  );

  return (
    <View style={[{ gap: gap ?? spacing[1] }, style]}>
      {items.map((child, i) => {
        const isLast = i === items.length - 1;
        if (!isLast) return child;
        return cloneElement(child, {
          style: { borderBottomWidth: 0, ...(child.props.style as ViewStyle | undefined) },
        });
      })}
    </View>
  );
}

function withAlpha(hex: string, alpha: number): string {
  const full =
    hex.length === 4
      ? hex
          .slice(1)
          .split('')
          .map((c) => c + c)
          .join('')
      : hex.slice(1);
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const styles = StyleSheet.create({
  plainIcon: {
    width: 28,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBubble: {
    width: 32,
    height: 32,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999,
  },
  contentBody: {
    minWidth: 0,
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 21,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: spacing[0.5],
  },
  subtitleNode: {
    marginTop: spacing[0.5],
  },
  trailing: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    borderBottomWidth: 1,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[3.5],
  },
});
