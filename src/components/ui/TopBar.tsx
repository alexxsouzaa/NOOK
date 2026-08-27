import React from 'react';
import { TouchableOpacity, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { ArrowLeft } from 'lucide-react-native';
import { spacing } from '../../theme';

interface TopBarAction {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}

interface TopBarProps {
  title: string;
  onBack?: () => void;
  action?: TopBarAction;
  style?: ViewStyle;
}

export function TopBar({ title, onBack, action, style }: TopBarProps) {
  const { colors } = useTheme();

  return (
    <SafeAreaView
      edges={['top']}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing[2],
          paddingHorizontal: spacing[3],
          minHeight: 56,
          borderBottomWidth: 1,
          borderBottomColor: colors.borderSubtle,
        },
        style,
      ]}
    >
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Voltar"
        onPress={() => (onBack ? onBack() : router.back())}
        style={{
          width: 40,
          height: 40,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 20,
        }}
      >
        <ArrowLeft size={22} color={colors.textSecondary} />
      </TouchableOpacity>

      <Text variant="h4" color={colors.textPrimary} style={{ flex: 1 }}>
        {title}
      </Text>

      {action && (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={action.label}
          onPress={action.onPress}
          style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
        >
          {action.icon}
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}
