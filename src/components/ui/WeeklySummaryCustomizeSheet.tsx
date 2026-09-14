import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Check } from 'reicon-react-native';
import { Sheet } from './Sheet';
import { Text } from './Text';
import { Button } from './Button';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { useWeeklySummaryConfig, useSaveWeeklySummaryConfig } from '../../hooks/useWeeklySummary';
import {
  WeeklySummaryParam,
  WeeklySummaryConfig,
  MAX_WEEKLY_SUMMARY_PARAMS,
  DEFAULT_WEEKLY_SUMMARY_PARAMS,
} from '../../types/weeklySummary';
import { WEEKLY_PARAM_META, WEEKLY_PARAM_ORDER } from '../../utils/weeklySummary';

interface WeeklySummaryCustomizeSheetProps {
  visible: boolean;
  onClose: () => void;
  aquariumId: string;
}

export function WeeklySummaryCustomizeSheet({
  visible,
  onClose,
  aquariumId,
}: WeeklySummaryCustomizeSheetProps) {
  const { data: config } = useWeeklySummaryConfig(aquariumId);
  const saveConfig = useSaveWeeklySummaryConfig(aquariumId);

  const handleSave = (params: WeeklySummaryParam[]) => {
    saveConfig.mutate({ params }, { onSuccess: onClose });
  };

  return (
    <Sheet visible={visible} onClose={onClose} title="Personalizar resumo" maxHeight="80%">
      <SelectionList
        key={visible ? 'open' : 'closed'}
        config={config}
        saving={saveConfig.isPending}
        onSave={handleSave}
      />
    </Sheet>
  );
}

interface SelectionListProps {
  config?: WeeklySummaryConfig;
  saving: boolean;
  onSave: (params: WeeklySummaryParam[]) => void;
}

function SelectionList({ config, saving, onSave }: SelectionListProps) {
  const { colors } = useTheme();
  const [selected, setSelected] = useState<WeeklySummaryParam[]>(
    config?.params ?? DEFAULT_WEEKLY_SUMMARY_PARAMS
  );

  const toggle = (param: WeeklySummaryParam) => {
    setSelected((prev) => {
      if (prev.includes(param)) {
        if (prev.length === 1) return prev;
        return prev.filter((p) => p !== param);
      }
      if (prev.length >= MAX_WEEKLY_SUMMARY_PARAMS) return prev;
      return [...prev, param];
    });
  };

  const handleRestore = () => {
    setSelected(DEFAULT_WEEKLY_SUMMARY_PARAMS);
  };

  return (
    <>
      <Text variant="caption" color={colors.textMuted} style={styles.subtitle}>
        Selecione até {MAX_WEEKLY_SUMMARY_PARAMS} parâmetros para exibir no resumo.
      </Text>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {WEEKLY_PARAM_ORDER.map((param) => {
          const isSelected = selected.includes(param);
          const disabled = !isSelected && selected.length >= MAX_WEEKLY_SUMMARY_PARAMS;
          return (
            <Pressable
              key={param}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isSelected, disabled }}
              disabled={disabled}
              onPress={() => toggle(param)}
              style={({ pressed }) => [
                styles.row,
                { borderBottomColor: colors.border },
                pressed && { backgroundColor: colors.surfaceSecondary },
                disabled && styles.rowDisabled,
              ]}
            >
              <Text variant="body" color={disabled ? colors.textMuted : colors.textPrimary}>
                {WEEKLY_PARAM_META[param].label}
              </Text>
              <View
                style={[
                  styles.check,
                  { borderColor: isSelected ? colors.primary : colors.borderStrong },
                  isSelected && { backgroundColor: colors.primary },
                ]}
              >
                {isSelected ? <Check size={12} color={colors.onPrimary} /> : null}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          variant="ghost"
          title="Restaurar padrão"
          onPress={handleRestore}
          style={styles.footerButton}
        />
        <Button
          title="Concluir"
          onPress={() => onSave(selected)}
          loading={saving}
          style={styles.footerButton}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[2],
  },
  list: {
    flexGrow: 0,
    paddingHorizontal: spacing[4],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowDisabled: {
    opacity: 0.5,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  footerButton: {
    flex: 1,
  },
});
