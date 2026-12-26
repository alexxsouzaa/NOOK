import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { ChevronRight, IconComponent } from 'reicon-react-native';
import { Sheet } from '~/components/ui/Sheet';
import { Text } from '~/components/ui/Text';
import { useTheme } from '~/theme/ThemeContext';
import { radius, spacing } from '~/theme';

export type FabAction = {
  key: string;
  icon: IconComponent;
  label: string;
  desc: string;
  tint: { bg: string; fg: string };
  onPress: () => void;
};

interface FabActionSheetProps {
  visible: boolean;
  actions: FabAction[];
  onClose: () => void;
}

export function FabActionSheet({ visible, actions, onClose }: FabActionSheetProps) {
  const { colors } = useTheme();

  return (
    <Sheet visible={visible} onClose={onClose} title="Ações rápidas" maxHeight="70%">
      <View style={styles.sheetBody}>
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <TouchableOpacity
              key={action.key}
              accessibilityRole="button"
              accessibilityLabel={action.label}
              onPress={action.onPress}
              style={[styles.actionItem, { borderColor: colors.border }]}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.tint.bg }]}>
                <Icon size={20} color={action.tint.fg} />
              </View>
              <View style={styles.actionText}>
                <Text variant="body" color={colors.textPrimary} style={styles.actionLabel}>
                  {action.label}
                </Text>
                <Text variant="caption" color={colors.textMuted}>
                  {action.desc}
                </Text>
              </View>
              <ChevronRight size={16} color={colors.textMuted} />
            </TouchableOpacity>
          );
        })}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  sheetBody: {
    padding: spacing[5],
    gap: spacing[2],
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[3.5],
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  actionText: {
    flex: 1,
  },
  actionLabel: {
    fontWeight: '600',
  },
});
