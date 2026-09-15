import React, { useState } from 'react';
import { Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MoreH, Setting2 } from 'reicon-react-native';
import { Card } from './Card';
import { Text } from './Text';
import { Skeleton } from './Skeleton';
import { Sheet } from './Sheet';
import { WeeklySummaryCustomizeSheet } from './WeeklySummaryCustomizeSheet';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { useEffectiveLimits } from '../../hooks/useParameterLimits';
import { useWeeklySummaryConfig } from '../../hooks/useWeeklySummary';
import { buildWeeklySummary } from '../../utils/weeklySummary';
import { DEFAULT_WEEKLY_SUMMARY_PARAMS } from '../../types/weeklySummary';
import type { Measurement } from '../../types/measurement';

interface WeeklySummaryCardProps {
  aquariumId: string;
  latest: Measurement | null;
  isLoading: boolean;
}

export function WeeklySummaryCard({ aquariumId, latest, isLoading }: WeeklySummaryCardProps) {
  const { colors } = useTheme();
  const router = useRouter();
  const [menuVisible, setMenuVisible] = useState(false);
  const [customizeVisible, setCustomizeVisible] = useState(false);

  const effectiveLimits = useEffectiveLimits(aquariumId);
  const { data: config } = useWeeklySummaryConfig(aquariumId);

  const params = config?.params ?? DEFAULT_WEEKLY_SUMMARY_PARAMS;
  const items = buildWeeklySummary(latest, effectiveLimits, params, colors);

  const openWeekly = () => router.push(`/(app)/aquarium/${aquariumId}/weekly`);

  if (isLoading) {
    return (
      <Card style={{ backgroundColor: colors.surfaceSecondary }}>
        <Skeleton width="40%" height={16} borderRadius={4} />
        <View style={styles.skeletonRow}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.skeletonColumn}>
              <Skeleton width="70%" height={11} borderRadius={4} />
              <Skeleton width="80%" height={15} borderRadius={4} />
              <Skeleton width="60%" height={11} borderRadius={4} />
            </View>
          ))}
        </View>
      </Card>
    );
  }

  return (
    <>
      <Card
        onPress={openWeekly}
        style={{ backgroundColor: colors.surfaceSecondary }}
        accessibilityLabel="Abrir resumo semanal"
      >
        <View style={styles.header}>
          <Text variant="body" style={styles.title}>
            Resumo semanal
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Opções do resumo"
            hitSlop={8}
            onPress={() => setMenuVisible(true)}
            style={({ pressed }) => [styles.moreButton, pressed && styles.moreButtonPressed]}
          >
            <MoreH size={18} color={colors.textMuted} weight="Filled" />
          </Pressable>
        </View>

        <View style={styles.paramsRow}>
          {items.map((item) => (
            <View key={item.key} style={styles.paramColumn}>
              <Text
                variant="caption"
                color={colors.textMuted}
                numberOfLines={1}
                style={styles.paramLabel}
              >
                {item.label}
              </Text>
              <Text
                variant="body"
                color={colors.textPrimary}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                style={styles.paramValue}
              >
                {item.value}
              </Text>
              <Text
                variant="caption"
                numberOfLines={1}
                style={[styles.paramStatus, { color: item.statusColor }]}
              >
                {item.statusLabel}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      <Sheet
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        title="Resumo semanal"
        maxHeight="30%"
      >
        <View style={styles.menuBody}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Personalizar resumo"
            onPress={() => {
              setMenuVisible(false);
              setCustomizeVisible(true);
            }}
            style={[styles.menuItem, { backgroundColor: colors.surfaceSecondary }]}
          >
            <Setting2 size={20} color={colors.textPrimary} />
            <Text variant="body" color={colors.textPrimary}>
              Personalizar resumo
            </Text>
          </TouchableOpacity>
        </View>
      </Sheet>

      <WeeklySummaryCustomizeSheet
        visible={customizeVisible}
        onClose={() => setCustomizeVisible(false)}
        aquariumId={aquariumId}
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing[4],
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  moreButton: {
    padding: 2,
  },
  moreButtonPressed: {
    opacity: 0.6,
  },
  paramsRow: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  paramColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  paramLabel: {
    textAlign: 'center',
  },
  paramValue: {
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  paramStatus: {
    textAlign: 'center',
  },
  menuBody: {
    padding: spacing[4],
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[3.5],
    borderRadius: 14,
  },
  skeletonRow: {
    flexDirection: 'row',
    gap: spacing[2],
    marginTop: spacing[3],
  },
  skeletonColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
});
