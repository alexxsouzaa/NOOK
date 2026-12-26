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
 * Baseado na referência shadcn/ui tabs-09:
 *   <Tabs defaultValue className='gap-4'>
 *     <TabsList className='bg-background'>
 *       <TabsTrigger className='data-active:bg-primary! data-active:text-primary-foreground! dark:data-active:border-transparent!'>
 *   Container com background de superfície, gap-4 entre as pílulas.
 *   Tab ativo: fundo primário + texto onPrimary + borda transparente.
 *   Tab inativo: fundo transparente + texto primário + borda forte.
 *   Ocupa toda a largura disponível do pai.
 */
export function PeriodTabs({
  tabs,
  value,
  onValueChange,
  style,
}: PeriodTabsProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
        style,
      ]}
    >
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
    alignSelf: 'stretch',
    width: '100%',
    gap: spacing[4],
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing[1.5],
    paddingVertical: spacing[0.5],
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    minWidth: 56,
    flex: 1,
    alignSelf: 'center',
  },
  tabText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    textAlign: 'center',
  },
});
