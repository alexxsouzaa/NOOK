import React, { Children, isValidElement, cloneElement } from 'react';
import { View, Pressable, ViewStyle } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme';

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
  if (!iconBg) return <View style={styles.iconCol}>{icon}</View>;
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
  accessibilityLabel?: string;
  style?: ViewStyle;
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
  accessibilityLabel,
  style,
}: ListRowProps) {
  const { colors } = useTheme();

  const content = (
    <>
      <RowIcon icon={icon} iconBg={iconBg} />
      <View style={styles.main}>
        {title === '' ? null : (
          <Text variant="body" color={colors.textPrimary} style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        )}
        {subtitle ? (
          typeof subtitle === 'string' ? (
            <Text variant="caption" color={colors.textSecondary} style={styles.subtitle}>
              {subtitle}
            </Text>
          ) : (
            <View style={styles.subtitle}>{subtitle}</View>
          )
        ) : null}
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </>
  );

  const rowStyle: (ViewStyle | undefined)[] = [
    styles.row,
    { borderBottomColor: colors.borderSubtle },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || title}
        onPress={onPress}
        style={({ pressed }) => [
          ...rowStyle,
          pressed ? { backgroundColor: colors.surfaceHover } : null,
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return <View style={rowStyle}>{content}</View>;
}

interface ListProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Lista plana — sem container (sem borda/fundo próprio); as linhas se separam
 * por divisores horizontais sutis. Compatível com os padrões estruturais existentes.
 */
export function List({ children, style }: ListProps) {
  const items = Children.toArray(children).filter(
    (child): child is React.ReactElement<ListRowProps> => isValidElement<ListRowProps>(child)
  );

  return (
    <View style={[styles.list, style]}>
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

const styles = {
  list: {
    gap: spacing[1],
  } as ViewStyle,
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingVertical: spacing[3.5],
    paddingHorizontal: spacing[2],
    borderBottomWidth: 1,
  } as ViewStyle,
  iconCol: {
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  } as ViewStyle,
  iconBubble: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  } as ViewStyle,
  main: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  } as ViewStyle,
  title: {
    fontWeight: '600',
  } as ViewStyle,
  subtitle: {
    marginTop: spacing[0.5],
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    flexShrink: 0,
  } as ViewStyle,
};
