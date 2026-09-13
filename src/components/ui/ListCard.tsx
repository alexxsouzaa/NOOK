import React from 'react';
import { View, ViewProps, ViewStyle, StyleProp, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';

export interface ListCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Card de lista reutilizável com três áreas: Header, Body e Footer.
 *
 * - Header: padding próprio, sem divisória.
 * - Body: divisória superior recuada (não encosta nas bordas do card) + itens.
 * - Footer: divisória superior encostando nas duas bordas + conteúdo com padding próprio.
 *
 * Uso:
 * ```tsx
 * <ListCard>
 *   <ListCard.Header>...</ListCard.Header>
 *   <ListCard.Body>...</ListCard.Body>
 *   <ListCard.Footer>...</ListCard.Footer>
 * </ListCard>
 * ```
 */
function ListCardRoot({ children, style }: ListCardProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style]}
    >
      {children}
    </View>
  );
}

function ListCardHeader({ style, ...props }: ViewProps) {
  return <View style={[styles.header, style]} {...props} />;
}

function ListCardBody({ children, style }: ViewProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.body, style]}>
      {children != null ? (
        <View style={[styles.bodyDivider, { borderTopColor: colors.border }]} />
      ) : null}
      <View style={styles.bodyContent}>{children}</View>
    </View>
  );
}

function ListCardFooter({ children, style }: ViewProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.footer, style]}>
      {children != null ? (
        <View style={[styles.footerDivider, { borderTopColor: colors.border }]} />
      ) : null}
      <View style={styles.footerContent}>{children}</View>
    </View>
  );
}

export const ListCard = Object.assign(ListCardRoot, {
  Header: ListCardHeader,
  Body: ListCardBody,
  Footer: ListCardFooter,
});

const styles = StyleSheet.create({
  card: {
    borderRadius: radius['2xl'],
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  body: {},
  bodyDivider: {
    marginHorizontal: spacing[4],
    borderTopWidth: 1,
  },
  bodyContent: {
    paddingHorizontal: spacing[4],
  },
  footer: {},
  footerDivider: {
    borderTopWidth: 1,
  },
  footerContent: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
});
