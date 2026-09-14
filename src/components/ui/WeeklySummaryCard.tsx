import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'reicon-react-native';
import { Card } from './Card';
import { Text } from './Text';
import { Skeleton } from './Skeleton';
import { WeeklySummaryCustomizeSheet } from './WeeklySummaryCustomizeSheet';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';
import { useMeasurements } from '../../hooks/useMeasurements';
import { useEffectiveLimits } from '../../hooks/useParameterLimits';
import { useWeeklySummaryConfig } from '../../hooks/useWeeklySummary';
import { buildWeeklySummary } from '../../utils/weeklySummary';
import { DEFAULT_WEEKLY_SUMMARY_PARAMS } from '../../types/weeklySummary';

interface WeeklySummaryCardProps {
  aquariumId: string;
}

export function WeeklySummaryCard({ aquariumId }: WeeklySummaryCardProps) {
  const { colors } = useTheme();
  const router = useRouter();
  const [customizeVisible, setCustomizeVisible] = useState(false);

  const { data: measurements, isLoading } = useMeasurements(aquariumId, 1);
  const effectiveLimits = useEffectiveLimits(aquariumId);
  const { data: config } = useWeeklySummaryConfig(aquariumId);

  const latest = measurements?.[0] ?? null;
  const params = config?.params ?? DEFAULT_WEEKLY_SUMMARY_PARAMS;
  const items = buildWeeklySummary(latest, effectiveLimits, params, colors);

  const openWeekly = () => router.push(`/(app)/aquarium/${aquariumId}/weekly`);

  if (isLoading) {
    return (
      <Card>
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
      <Card onPress={openWeekly} accessibilityLabel="Abrir resumo semanal">
        <View style={styles.header}>
          <Text variant="body" style={styles.title}>
            Resumo semanal
          </Text>
          <ChevronRight size={16} color={colors.textMuted} />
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

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Personalizar resumo"
          hitSlop={8}
          onPress={() => setCustomizeVisible(true)}
          style={({ pressed }) => [styles.customize, pressed && styles.customizePressed]}
        >
          <Text variant="caption" color={colors.textMuted}>
            Personalizar resumo
          </Text>
        </Pressable>
      </Card>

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
    marginBottom: spacing[3],
  },
  title: {
    fontWeight: '600',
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
  customize: {
    alignSelf: 'center',
    marginTop: spacing[3],
    paddingVertical: 2,
  },
  customizePressed: {
    opacity: 0.6,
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
