import React from 'react';
import { View, Pressable, StyleProp, ViewStyle, StyleSheet, LayoutChangeEvent } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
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

/** Spring da pill ativa — espelha a transição do motion toggle group (bounce 0). */
const SPRING_CONFIG = { damping: 25, stiffness: 200, mass: 1 };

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
  const [containerWidth, setContainerWidth] = React.useState(0);
  const hasMeasured = React.useRef(false);

  const selectedIndex = React.useMemo(() => {
    if (type === 'multiple') return -1;
    const selected = value as string;
    return items.findIndex((child) => {
      if (React.isValidElement<{ value?: string }>(child)) {
        return child.props.value === selected;
      }
      return false;
    });
  }, [items, value, type]);

  const pillTranslateX = useSharedValue(0);

  const handleLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    setContainerWidth(width);
    if (!hasMeasured.current && width > 0 && items.length > 0) {
      hasMeasured.current = true;
      if (selectedIndex >= 0) {
        const itemWidth = (width - spacing[0.5] * 2) / items.length;
        pillTranslateX.value = selectedIndex * itemWidth;
      }
    }
  };

  React.useEffect(() => {
    if (hasMeasured.current && containerWidth > 0 && selectedIndex >= 0 && items.length > 0) {
      const itemWidth = (containerWidth - spacing[0.5] * 2) / items.length;
      pillTranslateX.value = withSpring(selectedIndex * itemWidth, SPRING_CONFIG);
    }
  }, [selectedIndex, containerWidth, items.length, pillTranslateX]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillTranslateX.value }],
  }));

  const itemWidth =
    containerWidth > 0 && items.length > 0 ? (containerWidth - spacing[0.5] * 2) / items.length : 0;

  return (
    <ToggleGroupContext.Provider value={{ type, value, onValueChange, disabled }}>
      <View
        onLayout={handleLayout}
        style={[styles.container, { backgroundColor: colors.primaryMuted }, style]}
      >
        {type === 'single' && selectedIndex >= 0 && containerWidth > 0 && (
          <Animated.View
            style={[
              styles.activePill,
              { backgroundColor: colors.background, width: itemWidth },
              pillStyle,
            ]}
          />
        )}
        {items.map((child, index) => (
          <View key={index} style={styles.itemWrap}>
            {child}
          </View>
        ))}
      </View>
    </ToggleGroupContext.Provider>
  );
}

interface ToggleGroupItemProps {
  value: string;
  label?: string;
  disabled?: boolean;
  children?: React.ReactNode;
}

export function ToggleGroupItem({
  value: itemValue,
  label,
  disabled,
  children,
}: ToggleGroupItemProps) {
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
        type === 'multiple' && isSelected && { backgroundColor: colors.background },
        pressed && !isDisabled && styles.itemPressed,
        isDisabled && styles.disabled,
      ]}
    >
      {children ?? (
        <Text variant="bodySmall" color={colors.textPrimary} style={{ fontWeight: '500' }}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: radius.sm,
    padding: spacing[0.5],
    overflow: 'hidden',
  },
  itemWrap: {
    flex: 1,
  },
  item: {
    flex: 1,
    height: spacing[7],
    minWidth: spacing[7],
    paddingHorizontal: spacing[1],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  itemPressed: {
    transform: [{ scale: 0.9 }],
  },
  activePill: {
    position: 'absolute',
    left: spacing[0.5],
    top: spacing[0.5],
    bottom: spacing[0.5],
    borderRadius: radius.sm,
  },
  disabled: {
    opacity: 0.5,
  },
});
