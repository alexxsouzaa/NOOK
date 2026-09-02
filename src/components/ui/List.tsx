import React, { Children, isValidElement, cloneElement } from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme';

interface RowIconProps {
  icon?: React.ReactNode;
  /** Cor de fundo da bolha do ícone (padrão surface-muted). */
  iconBg?: string;
}

function RowIcon({ icon, iconBg }: RowIconProps) {
  const { colors } = useTheme();
  if (!icon) return null;
  return (
    <View
      style={[
        styles.icon,
        {
          backgroundColor: iconBg || colors.surfaceSecondary,
        },
      ]}
    >
      {icon}
    </View>
  );
}

export interface ListRowProps extends RowIconProps {
  title: string;
  /** Texto secundário (subtítulo), ex.: data, quantidade ou status. */
  subtitle?: React.ReactNode;
  /** Conteúdo à direita (ex.: Badge ou Chevron). */
  trailing?: React.ReactNode;
  /** Torna a linha interativa (usada para navegação). */
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: ViewStyle;
}

/** Linha de uma List — equivalente ao `.aq-list-row` do protótipo. */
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
          <Text
            variant="body"
            color={colors.textPrimary}
            style={{ fontWeight: '500' }}
            numberOfLines={1}
          >
            {title}
          </Text>
        )}
        {subtitle ? (
          typeof subtitle === 'string' ? (
            <Text variant="caption" color={colors.textMuted} style={styles.subtitle}>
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

  const rowStyle = [styles.row, { borderBottomColor: colors.borderSubtle }, style];

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || title}
        onPress={onPress}
        style={rowStyle}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={rowStyle}>{content}</View>;
}

interface ListProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

/** Lista em superfície com borda — equivalente ao `.aq-list` do protótipo. */
export function List({ children, style }: ListProps) {
  const { colors } = useTheme();
  const items = Children.toArray(children).filter(
    (child): child is React.ReactElement<ListRowProps> => isValidElement<ListRowProps>(child)
  );

  return (
    <View
      style={[
        styles.list,
        { backgroundColor: colors.surfaceElevated, borderColor: colors.cardBorder },
        style,
      ]}
    >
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
    borderWidth: 1,
    borderRadius: radius.card,
    overflow: 'hidden',
  } as ViewStyle,
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingVertical: spacing[3.5],
    paddingHorizontal: spacing[3.5],
    borderBottomWidth: 1,
  } as ViewStyle,
  icon: {
    width: 36,
    height: 36,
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
