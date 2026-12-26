import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from '~/components/ui/Text';
import { Avatar } from '~/components/ui/Avatar';
import { ChevronDown, Bell } from 'reicon-react-native';
import { useTheme } from '~/theme/ThemeContext';
import { spacing, radius } from '~/theme';

export interface AquariumHeaderProps {
  name: string;
  subtitle: string;
  /** Foto do aquário (URI). */
  photo?: string;
  /** Estado legível do aquário, lido junto do nome por leitores de tela. */
  statusLabel?: string;
  hasUnreadNotifications?: boolean;
  onPressSelector?: () => void;
  onPressNotifications?: () => void;
}

export function AquariumHeader({
  name,
  subtitle,
  photo,
  statusLabel,
  hasUnreadNotifications,
  onPressSelector,
  onPressNotifications,
}: AquariumHeaderProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Pressable
        style={[styles.selector, { backgroundColor: colors.surface }]}
        onPress={onPressSelector}
        accessibilityRole="button"
        accessibilityLabel={`Aquário selecionado: ${name}${statusLabel ? `. ${statusLabel}` : ''}. Toque para trocar de aquário.`}
      >
        <Avatar size="sm" label={name} uri={photo} />
        <View style={styles.selectorTextWrap}>
          <Text
            variant="body"
            color={colors.textPrimary}
            numberOfLines={1}
            style={styles.selectorName}
          >
            {name}
          </Text>
          <Text variant="caption" color={colors.textMuted} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        <ChevronDown size={16} color={colors.textSecondary} />
      </Pressable>

      <Pressable
        style={[styles.notifBtn, { backgroundColor: colors.surface }]}
        onPress={onPressNotifications}
        accessibilityRole="button"
        accessibilityLabel={hasUnreadNotifications ? 'Notificações, há novas' : 'Notificações'}
      >
        <Bell size={18} color={colors.textPrimary} />
        {hasUnreadNotifications ? (
          <View style={[styles.notifDot, { backgroundColor: colors.danger }]} />
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2.5],
  },
  selector: {
    minWidth: 0,
    maxWidth: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2.5],
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    paddingVertical: spacing[1.5],
    paddingLeft: spacing[2],
    paddingRight: spacing[4],
  },
  selectorTextWrap: {
    minWidth: 0,
    flex: 1,
    gap: 1,
  },
  selectorName: {
    fontWeight: '600',
  },
  notifBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  notifDot: {
    position: 'absolute',
    right: 11,
    top: 10,
    width: 7,
    height: 7,
    borderRadius: radius.full,
  },
});
