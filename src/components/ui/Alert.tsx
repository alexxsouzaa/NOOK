import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';
import { InfoCircle, AlertTriangle, XCircle, CheckCircle } from 'reicon-react-native';

type AlertVariant = 'info' | 'warning' | 'danger' | 'success';

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  message: string;
  style?: ViewStyle;
}

const icons = {
  info: InfoCircle,
  warning: AlertTriangle,
  danger: XCircle,
  success: CheckCircle,
};

export function Alert({ variant = 'info', title, message, style }: AlertProps) {
  const { colors } = useTheme();
  const Icon = icons[variant];

  const getColors = () => {
    switch (variant) {
      case 'warning':
        return { bg: colors.warningBg, text: colors.warningText, icon: colors.warning };
      case 'danger':
        return { bg: colors.dangerBg, text: colors.dangerText, icon: colors.danger };
      case 'success':
        return { bg: colors.successBg, text: colors.successText, icon: colors.success };
      default:
        return { bg: colors.infoBg, text: colors.infoText, icon: colors.info };
    }
  };

  const color = getColors();

  const containerStyle: ViewStyle = {
    backgroundColor: color.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing[3],
    flexDirection: 'row',
    alignItems: 'flex-start',
  };

  const textStyle: TextStyle = { color: color.text, fontSize: 14 };

  return (
    <View style={[containerStyle, style]}>
      <Icon size={20} color={color.icon} style={{ marginRight: spacing[3], marginTop: 1 }} />
      <View style={{ flex: 1 }}>
        {title && (
          <Text style={{ fontWeight: '600', color: color.text, marginBottom: spacing[0.5] }}>
            {title}
          </Text>
        )}
        <Text style={textStyle}>{message}</Text>
      </View>
    </View>
  );
}
