import React, { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { Check, ChevronDown } from 'reicon-react-native';
import { Text } from './Text';
import { Sheet } from './Sheet';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme';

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
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);

  const selected =
    groups && groups.length > 0
      ? groups.reduce<SelectOption | undefined>(
          (acc, g) => acc ?? g.options.find((o) => o.value === value),
          undefined
        )
      : options.find((o) => o.value === value);

  const handleSelect = (option: SelectOption) => {
    Keyboard.dismiss();
    onChange(option.value);
    setOpen(false);
  };

  const triggerBg = disabled ? colors.surfaceSecondary : colors.surface;
  const triggerBorder = error ? colors.danger : colors.border;

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text variant="bodySmall" color={colors.textPrimary} style={styles.label}>
          {label}
        </Text>
      )}

      <Pressable
        disabled={disabled}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={label ?? placeholder}
        accessibilityState={{ disabled }}
        style={[
          styles.trigger,
          { backgroundColor: triggerBg, borderColor: triggerBorder },
          disabled && styles.triggerDisabled,
        ]}
      >
        <Text
          variant="body"
          color={selected ? colors.textPrimary : colors.textMuted}
          numberOfLines={1}
        >
          {selected ? selected.label : placeholder}
        </Text>
        <ChevronDown size={16} color={disabled ? colors.textFaint : colors.textMuted} />
      </Pressable>

      {error && (
        <Text variant="caption" style={[styles.error, { color: colors.danger }]}>
          {error}
        </Text>
      )}

      <Sheet visible={open} onClose={() => setOpen(false)} title={label ?? placeholder}>
        <ScrollView keyboardShouldPersistTaps="always" style={styles.menu}>
          {groups && groups.length > 0
            ? groups.map((group) => (
                <View key={group.label}>
                  <Text variant="microCaps" color={colors.textMuted} style={styles.groupLabel}>
                    {group.label}
                  </Text>
                  {group.options.map((o) => (
                    <OptionRow
                      key={o.value}
                      option={o}
                      selected={o.value === value}
                      onPress={() => handleSelect(o)}
                    />
                  ))}
                </View>
              ))
            : options.map((o) => (
                <OptionRow
                  key={o.value}
                  option={o}
                  selected={o.value === value}
                  onPress={() => handleSelect(o)}
                />
              ))}
          <Pressable
            onPress={() => setOpen(false)}
            style={({ pressed }) => [styles.cancel, pressed && styles.cancelPressed]}
            accessibilityRole="button"
          >
            <Text variant="body" color={colors.textMuted}>
              Cancelar
            </Text>
          </Pressable>
        </ScrollView>
      </Sheet>
    </View>
  );
}

function OptionRow({
  option,
  selected,
  onPress,
}: {
  option: SelectOption;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.option, pressed && { backgroundColor: colors.surfaceHover }]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <Text variant="body" color={colors.textPrimary} numberOfLines={1} style={styles.optionLabel}>
        {option.label}
      </Text>
      {selected ? (
        <View style={styles.checkWrap}>
          <Check size={16} color={colors.textPrimary} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing[4],
  },
  label: {
    opacity: 0.7,
    fontWeight: '500',
    marginBottom: spacing[1.5],
  },
  trigger: {
    height: 42,
    borderRadius: radius.field,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
    paddingHorizontal: spacing[3],
  },
  triggerDisabled: {
    opacity: 0.6,
  },
  error: {
    marginTop: spacing[1.5],
  },
  menu: {
    paddingHorizontal: spacing[1],
    paddingBottom: spacing[2],
  },
  groupLabel: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[2],
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.sm,
    paddingVertical: spacing[3],
    paddingLeft: spacing[3],
    paddingRight: spacing[8],
  },
  optionLabel: {
    flex: 1,
  },
  checkWrap: {
    position: 'absolute',
    right: spacing[2],
  },
  cancel: {
    alignItems: 'center',
    paddingVertical: spacing[3],
    marginTop: spacing[1],
  },
  cancelPressed: {
    opacity: 0.6,
  },
});
