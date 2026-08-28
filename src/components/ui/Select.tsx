import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Modal,
  ScrollView,
  TouchableOpacity,
  ViewStyle,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { ChevronDown, Check } from 'reicon-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';

export interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps {
  label?: string;
  value?: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  containerStyle?: ViewStyle;
}

export function Select({
  label,
  value,
  options,
  onChange,
  placeholder = 'Selecione...',
  error,
  disabled,
  containerStyle,
}: SelectProps) {
  const { colors, isDark } = useTheme();
  const { height } = useWindowDimensions();
  const [open, setOpen] = useState(false);

  const selected = options.find((o) => o.value === value);

  return (
    <View style={[{ marginBottom: spacing[4] }, containerStyle]}>
      {label && <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: !!disabled, expanded: open }}
        onPress={() => !disabled && setOpen(true)}
        disabled={disabled}
        style={[
          styles.field,
          {
            borderColor: error ? colors.danger : open ? colors.primary : colors.cardBorder,
            backgroundColor: disabled
              ? colors.surfaceSecondary
              : isDark
                ? '#171717'
                : colors.surfaceElevated,
          },
        ]}
      >
        <Text
          style={[styles.value, { color: selected ? colors.textPrimary : colors.textMuted }]}
          numberOfLines={1}
        >
          {selected ? selected.label : placeholder}
        </Text>
        <ChevronDown
          size={16}
          color={disabled ? colors.textFaint : colors.textMuted}
          style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}
        />
      </Pressable>

      {error && <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>}

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              maxHeight: height * 0.6,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.borderStrong }]} />
          <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
            {label || 'Selecione'}
          </Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            {options.map((o) => {
              const active = o.value === value;
              return (
                <TouchableOpacity
                  key={o.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={o.label}
                  onPress={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  style={[styles.option, { borderBottomColor: colors.borderSubtle }]}
                >
                  <Text
                    style={[
                      styles.optionLabel,
                      { color: active ? colors.primary : colors.textPrimary },
                    ]}
                  >
                    {o.label}
                  </Text>
                  {active && <Check size={16} color={colors.primary} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 6,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: radius.field,
    paddingHorizontal: spacing[3],
    height: 42,
  },
  value: {
    fontSize: 14,
    flex: 1,
    marginRight: 8,
  },
  error: {
    fontSize: 12,
    marginTop: spacing[1],
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.4)',
  },
  sheet: {
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderTopWidth: 1,
    paddingTop: 8,
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    marginBottom: 12,
    opacity: 0.6,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
});
