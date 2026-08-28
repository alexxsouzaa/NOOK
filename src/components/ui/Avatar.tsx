import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const SIZES = { sm: 32, md: 44, lg: 56, xl: 72 };
const FONT = { sm: 14, md: 16, lg: 20, xl: 24 };

interface AvatarProps {
  size?: keyof typeof SIZES;
  label?: string;
}

export function Avatar({ size = 'md', label = '?' }: AvatarProps) {
  const px = SIZES[size];
  const initial = (label || '?').trim().slice(0, 1).toUpperCase();

  return (
    <View
      style={[
        styles.circle,
        { width: px, height: px, borderRadius: px / 2, backgroundColor: '#989898' },
      ]}
    >
      <Text style={{ color: '#070005', fontSize: FONT[size], fontWeight: '600' }}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
