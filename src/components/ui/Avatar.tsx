import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

const SIZES = { sm: 32, md: 44, lg: 56, xl: 72 };
const FONT = { sm: 14, md: 16, lg: 20, xl: 24 };

interface AvatarProps {
  size?: keyof typeof SIZES;
  label?: string;
  /** URI da imagem (ex.: foto do aquário). Quando ausente, exibe a inicial. */
  uri?: string;
}

export function Avatar({ size = 'md', label = '?', uri }: AvatarProps) {
  const { colors } = useTheme();
  const px = SIZES[size];

  if (uri) {
    return (
      <View
        style={[
          styles.circle,
          styles.clip,
          { width: px, height: px, borderRadius: px / 2, backgroundColor: colors.border },
        ]}
      >
        <Image source={{ uri }} style={{ width: px, height: px }} resizeMode="cover" />
      </View>
    );
  }

  const initial = (label || '?').trim().slice(0, 1).toUpperCase();

  return (
    <View
      style={[
        styles.circle,
        { width: px, height: px, borderRadius: px / 2, backgroundColor: colors.border },
      ]}
    >
      <Text style={{ color: colors.textPrimary, fontSize: FONT[size], fontWeight: '600' }}>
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
  clip: {
    overflow: 'hidden',
  },
});
