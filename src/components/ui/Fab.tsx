import React, { useMemo } from 'react';
import { TouchableOpacity, Animated, StyleSheet, ViewStyle } from 'react-native';
import { Plus } from 'reicon-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { radius } from '../../theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface FabProps {
  onPress: () => void;
  accessibilityLabel: string;
  accessibilityHint?: string;
  bottom?: number;
  style?: ViewStyle | ViewStyle[];
}

export function Fab({
  onPress,
  accessibilityLabel,
  accessibilityHint,
  bottom = 96,
  style,
}: FabProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const onPrimary = colors.onPrimary;
  const scale = useMemo(() => new Animated.Value(1), []);

  const animateTo = (toValue: number) => {
    if (reduced) return;
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      damping: 18,
      stiffness: 300,
      mass: 0.5,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.fab,
        { backgroundColor: colors.primaryDark, bottom },
        style,
        { transform: [{ scale }] },
      ]}
    >
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        onPress={onPress}
        onPressIn={() => animateTo(0.92)}
        onPressOut={() => animateTo(1)}
        style={styles.inner}
        activeOpacity={0.9}
      >
        <Plus size={22} color={onPrimary} />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    width: 52,
    height: 52,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  inner: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
