import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

const SIZES = { sm: 24, md: 32, lg: 40, xl: 56 };

interface AvatarProps {
  size?: keyof typeof SIZES;
  label?: string;
}

export function Avatar({ size = 'md', label = '?' }: AvatarProps) {
  const { colors } = useTheme();
  const px = SIZES[size];
  const initial = (label || '?').trim().slice(0, 1).toUpperCase();

  return (
    <View
      style={[
        styles.circle,
        {
          width: px,
          height: px,
          borderRadius: px / 2,
          backgroundColor: colors.surfaceSecondary,
        },
      ]}
    >
      <Text style={{ color: colors.textPrimary, fontSize: px * 0.4, fontWeight: '600' }}>
        {initial}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
