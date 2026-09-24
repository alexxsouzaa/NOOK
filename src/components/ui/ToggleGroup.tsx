import React from 'react';
import { View, Pressable, StyleProp, ViewStyle, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';
import { Text } from './Text';

type ToggleGroupType = 'single' | 'multiple';

interface ToggleGroupContextValue {
  type: ToggleGroupType;
  value: string | string[];
  onValueChange: (value: string | string[]) => void;
  disabled?: boolean;
}

const ToggleGroupContext = React.createContext<ToggleGroupContextValue | null>(null);

interface ToggleGroupProps {
  /** 'single' permite apenas um item selecionado; 'multiple' permite vários. */
  type?: ToggleGroupType;
  value: string | string[];
  onValueChange: (value: string | string[]) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

export function ToggleGroup({
  type = 'single',
  value,
  onValueChange,
  disabled = false,
  style,
  children,
}: ToggleGroupProps) {
  const { colors } = useTheme();
  const items = React.Children.toArray(children);

  return (
    <ToggleGroupContext.Provider value={{ type, value, onValueChange, disabled }}>
      <View
        style={[
          styles.container,
          { backgroundColor: colors.surface, borderColor: colors.border },
          style,
        ]}
      >
        {items.map((child, index) => (
          <View
            key={index}
            style={[
              styles.itemWrap,
              index < items.length - 1 && {
                borderRightWidth: 1,
                borderColor: colors.border,
              },
            ]}
          >
            {child}
          </View>
        ))}
      </View>
    </ToggleGroupContext.Provider>
  );
}

interface ToggleGroupItemProps {
  value: string;
  label: string;
  disabled?: boolean;
}

export function ToggleGroupItem({ value: itemValue, label, disabled }: ToggleGroupItemProps) {
  const { colors } = useTheme();
  const ctx = React.useContext(ToggleGroupContext);
  if (!ctx) {
    throw new Error('ToggleGroupItem deve ser usado dentro de ToggleGroup');
  }

  const { type, value, onValueChange, disabled: groupDisabled } = ctx;
  const isDisabled = disabled || groupDisabled;
  const isSelected =
    type === 'multiple' ? (value as string[]).includes(itemValue) : value === itemValue;

  const handlePress = () => {
    if (type === 'multiple') {
      const current = value as string[];
      const next = current.includes(itemValue)
        ? current.filter((v) => v !== itemValue)
        : [...current, itemValue];
      onValueChange(next);
    } else {
      onValueChange(itemValue);
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: isSelected, disabled: isDisabled }}
      style={({ pressed }) => [
        styles.item,
        isSelected && { backgroundColor: colors.primary },
        pressed && !isSelected && { backgroundColor: colors.accentLight },
        isDisabled && styles.disabled,
      ]}
    >
      <Text
        variant="bodySmall"
        color={isSelected ? colors.onPrimary : colors.textSecondary}
        style={{ fontWeight: '500' }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: radius.field,
    borderWidth: 1,
    overflow: 'hidden',
  },
  itemWrap: {
    flex: 1,
  },
  item: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: spacing[3],
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
});
