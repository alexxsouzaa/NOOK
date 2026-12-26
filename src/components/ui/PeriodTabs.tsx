import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle, Pressable } from 'react-native';
import { useTheme } from '~/theme/ThemeContext';
import { spacing, radius, typography } from '~/theme';
import { Text } from './Text';

interface PeriodTabItem {
  key: string;
  label: string;
  accessibilityLabel?: string;
}

export interface PeriodTabsProps {
  tabs: PeriodTabItem[];
  value: string;
  onValueChange: (value: string) => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Seleção de período no estilo tabs-09 (solid pill-style tabs).
 * Container com fundo de superfície, cada tab é um pill com borda arredondada.
 * Tab ativo exibe fundo primário com texto em onPrimary; inativo fica com fundo
 * transparente, borda forte e texto primário.
 */
export function PeriodTabs({
  tabs,
  value,
  onValueChange,
  style,
}: PeriodTabsProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, style]}>
      {/* Fundo do container de tabs (como TabsList com bg-background) */}
      <View style={[styles.track, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border }]} />

      {tabs.map((tab) => {
        const isActive = tab.key === value;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onValueChange(tab.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab.accessibilityLabel ?? `Período: ${tab.label}`}
            hitSlop={{ top: 6, bottom: 6, left: 0, right: 0 }}
            style={[
              styles.tab,
              isActive
                ? {
                    backgroundColor: colors.primary,
                    borderColor: 'transparent',
                  }
                : {
                    backgroundColor: 'transparent',
                    borderColor: colors.borderStrong,
                  },
            ]}
          >
            <Text
              variant="label"
              style={[
                styles.tabText,
                isActive ? { color: colors.onPrimary } : { color: colors.textPrimary },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing[0.5],
    paddingVertical: spacing[0.5],
  },
  track: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: radius.full,
    zIndex: 0,
  },
  tab: {
    position: 'relative',
    zIndex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    marginHorizontal: spacing[0.5],
    minWidth: 56,
    alignSelf: 'center',
  },
  tabText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    textAlign: 'center',
  },
});
