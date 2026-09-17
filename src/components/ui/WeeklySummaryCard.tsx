import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MoreH } from 'reicon-react-native';
import { Card, CardFooter } from './Card';
import { Text } from './Text';
import { Skeleton } from './Skeleton';
import { Button } from './Button';
import { BottomSheet } from './BottomSheet';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger } from './Select';
import type { Option } from './Select';
import { Field } from './Field';
import { Item, ItemContent, ItemDescription, ItemTitle } from './Item';
import { List, ListRow } from './List';
import { Checkbox } from './Checkbox';
import { WeeklyTrendChart } from './WeeklyTrendChart';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme';
import { useEffectiveLimits } from '../../hooks/useParameterLimits';
import { useWeeklySummaryConfig, useSaveWeeklySummaryConfig } from '../../hooks/useWeeklySummary';
import {
  buildParamValues,
  buildWeeklySeries,
  WEEKLY_PARAM_META,
  WEEKLY_PARAM_ORDER,
} from '../../utils/weeklySummary';
import {
  DEFAULT_WEEKLY_SUMMARY_PARAMS,
  MAX_WEEKLY_SUMMARY_PARAMS,
  MIN_WEEKLY_SUMMARY_PARAMS,
} from '../../types/weeklySummary';
import type { WeeklySummaryConfig, WeeklySummaryParam } from '../../types/weeklySummary';
import type { Measurement } from '../../types/measurement';

interface WeeklySummaryCardProps {
  aquariumId: string;
  measurements: Measurement[];
  isLoading: boolean;
}

const QUANTITY_OPTIONS = [
  { name: '2', description: 'Resumo enxuto' },
  { name: '3', description: 'Equilíbrio de informação' },
  { name: '4', description: 'Visão completa' },
];

export function WeeklySummaryCard({ aquariumId, measurements, isLoading }: WeeklySummaryCardProps) {
  const { colors: themeColors } = useTheme();
  const router = useRouter();
  const [customizeVisible, setCustomizeVisible] = useState(false);

  const effectiveLimits = useEffectiveLimits(aquariumId);
  const { data: config } = useWeeklySummaryConfig(aquariumId);
  const saveConfig = useSaveWeeklySummaryConfig(aquariumId);

  const params = config?.params ?? DEFAULT_WEEKLY_SUMMARY_PARAMS;
  const { series, dayLabels } = useMemo(
    () => buildWeeklySeries(measurements, effectiveLimits, params, themeColors),
    [measurements, effectiveLimits, params, themeColors]
  );
  const latest = measurements[0] ?? null;
  const paramValues = useMemo(
    () => buildParamValues(latest, effectiveLimits),
    [latest, effectiveLimits]
  );
  const hasData = series.some((s) => s.values.some((v) => v !== null));

  const openWeekly = () => router.push(`/(app)/aquarium/${aquariumId}/weekly`);

  if (isLoading) {
    return (
      <Card style={{ backgroundColor: themeColors.surfaceSecondary }}>
        <Skeleton width="40%" height={16} borderRadius={4} />
        <Skeleton width="100%" height={132} borderRadius={12} style={styles.chartSkeleton} />
        <View style={styles.skeletonLegend}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} width={40} height={10} borderRadius={4} />
          ))}
        </View>
      </Card>
    );
  }

  return (
    <>
      <Card
        onPress={openWeekly}
        style={{ backgroundColor: themeColors.surfaceSecondary }}
        accessibilityLabel="Abrir resumo semanal"
      >
        <View style={styles.header}>
          <Text variant="body" color={themeColors.textPrimary} style={styles.title}>
            Resumo semanal
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Personalizar resumo"
            hitSlop={8}
            onPress={() => setCustomizeVisible(true)}
            style={({ pressed }) => [styles.moreButton, pressed && styles.moreButtonPressed]}
          >
            <MoreH size={18} color={themeColors.textMuted} weight="Filled" />
          </Pressable>
        </View>

        {hasData ? (
          <>
            <WeeklyTrendChart series={series} dayLabels={dayLabels} height={132} />
            <CardFooter style={styles.legendRow}>
              {series.map((s) => (
                <View key={s.key} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: s.color }]} />
                  <Text variant="caption" color={themeColors.textMuted}>
                    {s.label}
                  </Text>
                </View>
              ))}
            </CardFooter>
          </>
        ) : (
          <Text variant="bodySmall" color={themeColors.textMuted} style={styles.emptyText}>
            Sem medições nesta semana. Registre uma medição para ver a tendência.
          </Text>
        )}
      </Card>

      {customizeVisible ? (
        <BottomSheet title="Personalizar resumo" onClose={() => setCustomizeVisible(false)}>
          <CustomizeContent
            config={config}
            paramValues={paramValues}
            onSave={(next) => {
              saveConfig.mutate({ params: next }, { onSuccess: () => setCustomizeVisible(false) });
            }}
            onCancel={() => setCustomizeVisible(false)}
          />
        </BottomSheet>
      ) : null}
    </>
  );
}

interface CustomizeContentProps {
  config?: WeeklySummaryConfig;
  paramValues: Record<WeeklySummaryParam, string | null>;
  onSave: (params: WeeklySummaryParam[]) => void;
  onCancel: () => void;
}

function CustomizeContent({ config, paramValues, onSave, onCancel }: CustomizeContentProps) {
  const { colors } = useTheme();
  const [selected, setSelected] = useState<WeeklySummaryParam[]>(
    config?.params ?? DEFAULT_WEEKLY_SUMMARY_PARAMS
  );
  const [quantity, setQuantity] = useState<number>(() =>
    Math.max(MIN_WEEKLY_SUMMARY_PARAMS, Math.min(selected.length, MAX_WEEKLY_SUMMARY_PARAMS))
  );
  const selectedQuantity =
    QUANTITY_OPTIONS.find((o) => o.name === String(quantity)) ?? QUANTITY_OPTIONS[0];

  const handleQuantity = (option: Option) => {
    if (!option) return;
    const nextQuantity = Number(option.value);
    setQuantity(nextQuantity);
    if (selected.length > nextQuantity) {
      setSelected(selected.slice(0, nextQuantity));
    }
  };

  const toggle = (param: WeeklySummaryParam) => {
    if (selected.includes(param)) {
      if (selected.length <= MIN_WEEKLY_SUMMARY_PARAMS) return;
      setSelected(selected.filter((p) => p !== param));
      return;
    }
    if (selected.length >= quantity) return;
    setSelected([...selected, param]);
  };

  const allSelected = selected.length === quantity;

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelected(WEEKLY_PARAM_ORDER.slice(0, quantity));
    } else {
      setSelected(selected.slice(0, MIN_WEEKLY_SUMMARY_PARAMS));
    }
  };

  return (
    <View style={styles.customizeBody}>
      <Field>
        <Select
          value={{ label: selectedQuantity.name, value: selectedQuantity.name }}
          onValueChange={handleQuantity}
        >
          <SelectTrigger className="h-auto w-full">
            <QuantityItem option={selectedQuantity} />
          </SelectTrigger>
          <SelectContent sideOffset={4} matchTriggerWidth>
            <SelectGroup>
              {QUANTITY_OPTIONS.map((opt) => (
                <SelectItem key={opt.name} value={opt.name} label={opt.name}>
                  <QuantityItem option={opt} />
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <View style={[styles.divider, { backgroundColor: colors.divider }]} />

      <View style={[styles.paramGroup, { borderColor: colors.border }]}>
        <List>
          <ListRow
            title="Selecionar todos"
            icon={
              <Checkbox
                checked={allSelected}
                onCheckedChange={handleSelectAll}
                accessibilityLabel="Selecionar todos os parâmetros"
              />
            }
            trailing={
              <Text variant="caption" color={colors.textMuted}>
                {selected.length}/{quantity}
              </Text>
            }
            onPress={() => handleSelectAll(!allSelected)}
            accessibilityLabel="Selecionar todos os parâmetros"
          />
          {WEEKLY_PARAM_ORDER.map((param) => {
            const isSelected = selected.includes(param);
            const disabled = !isSelected && selected.length >= quantity;
            return (
              <ListRow
                key={param}
                title={WEEKLY_PARAM_META[param].label}
                titleColor={disabled ? colors.textMuted : undefined}
                icon={
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => toggle(param)}
                    disabled={disabled}
                    accessibilityLabel={WEEKLY_PARAM_META[param].label}
                  />
                }
                trailing={
                  <Text
                    variant="caption"
                    color={colors.textMuted}
                    numberOfLines={1}
                    style={styles.paramValue}
                  >
                    {paramValues[param] ?? '—'}
                  </Text>
                }
                onPress={disabled ? undefined : () => toggle(param)}
                accessibilityLabel={WEEKLY_PARAM_META[param].label}
              />
            );
          })}
        </List>
      </View>

      <View style={styles.footer}>
        <Button variant="ghost" title="Cancelar" onPress={onCancel} style={styles.footerButton} />
        <Button title="Salvar" onPress={() => onSave(selected)} style={styles.footerButton} />
      </View>
    </View>
  );
}

function QuantityItem({ option }: { option: (typeof QUANTITY_OPTIONS)[number] }) {
  return (
    <Item size="xs" className="w-auto flex-1 p-0">
      <ItemContent className="gap-0">
        <ItemTitle>{option.name}</ItemTitle>
        <ItemDescription className="text-xs">{option.description}</ItemDescription>
      </ItemContent>
    </Item>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing[3],
  },
  title: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  moreButton: {
    padding: 2,
  },
  moreButtonPressed: {
    opacity: 0.6,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
    marginTop: spacing[4],
    paddingHorizontal: spacing[4],
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1.5],
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  emptyText: {
    paddingVertical: spacing[4],
  },
  chartSkeleton: {
    marginTop: spacing[2],
  },
  skeletonLegend: {
    flexDirection: 'row',
    gap: spacing[3],
    marginTop: spacing[2],
  },
  customizeBody: {
    gap: spacing[3],
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: -spacing[4],
  },
  paramGroup: {
    borderWidth: 1,
    borderRadius: radius.md,
    overflow: 'hidden',
    paddingHorizontal: spacing[2],
  },
  paramValue: {
    fontVariant: ['tabular-nums'],
    flexShrink: 1,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing[2],
    marginTop: spacing[4],
  },
  footerButton: {
    flex: 1,
  },
});
