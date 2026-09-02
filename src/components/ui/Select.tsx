import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TouchableOpacity,
  ViewStyle,
  StyleSheet,
} from 'react-native';
import { ChevronDown, Check } from 'reicon-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme';
import { BottomSheet } from './motion/BottomSheet';

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectGroup {
  label: string;
  options: SelectOption[];
}

interface SelectProps {
  label?: string;
  value?: string;
  options: SelectOption[];
  /** Grupos opcionais (optgroups). Quando presente, renderiza cabeçalhos de grupo no menu. */
  groups?: SelectGroup[];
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
  groups,
  onChange,
  placeholder = 'Selecione...',
  error,
  disabled,
  containerStyle,
}: SelectProps) {
  const { colors, isDark } = useTheme();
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

      <BottomSheet
        visible={open}
        onClose={() => setOpen(false)}
        title={label || 'Selecione'}
        maxHeight="60%"
      >
        <ScrollView contentContainerStyle={styles.sheetBody} showsVerticalScrollIndicator={false}>
          {(groups ?? []).map((group, gi) => (
            <View key={group.label} style={gi > 0 && styles.groupBlock}>
              <Text style={[styles.groupLabel, { color: colors.textMuted }]}>{group.label}</Text>
              {group.options.map((o) => {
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
                    style={[
                      styles.option,
                      active && {
                        backgroundColor: colors.surfaceSecondary,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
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
            </View>
          ))}
          {!groups &&
            options.map((o) => {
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
                  style={[
                    styles.option,
                    active && {
                      backgroundColor: colors.surfaceSecondary,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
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
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: spacing[1.5],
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
    marginRight: spacing[2],
  },
  error: {
    fontSize: 12,
    marginTop: spacing[1],
  },
  sheetBody: {
    paddingHorizontal: spacing[4],
  },
  groupLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: spacing[2],
    marginBottom: spacing[1.5],
  },
  groupBlock: {
    marginTop: spacing[3.5],
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[3],
    borderRadius: radius.field,
    borderWidth: 1,
    borderColor: 'transparent',
    marginBottom: spacing[1],
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
});
