import React, { useCallback, useState } from 'react';
import {
  View,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  StyleSheet,
  Image as RNImage,
} from 'react-native';
import { router } from 'expo-router';
import { BlurView } from 'expo-blur';

import { Screen } from '~/components/ui/Screen';
import { BlurredScreen } from '~/components/navigation/blurTarget';
import { Text } from '~/components/ui/Text';
import { TopBar } from '~/components/ui/TopBar';
import { Button } from '~/components/ui/Button';
import { Skeleton } from '~/components/ui/Skeleton';
import { EmptyState } from '~/components/ui/EmptyState';
import { Card } from '~/components/ui/Card';
import { useTheme } from '~/theme/ThemeContext';
import { radius, spacing } from '~/theme';
import { useAquariums } from '~/hooks/useAquariums';
import { useMeasurements } from '~/hooks/useMeasurements';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { evaluateAllParameters } from '~/utils/parameterRules';
import { formatLiter } from '~/utils/aquariumCapacity';
import { Aquarium, AquariumType } from '~/types/aquarium';
import { Measurement, ParameterLimits } from '~/types/measurement';
import { Drops, Plus, PlusCircle, Grid2, List as ListIcon } from 'reicon-react-native';

type StatusTone = 'success' | 'warning' | 'danger' | 'neutral';

const TYPE_LABEL: Record<AquariumType, string> = {
  freshwater: 'Água Doce',
  saltwater: 'Marinho',
  brackish: 'Salobra',
  paludarium: 'Paludário',
  riparium: 'Ripário',
  vivarium: 'Vivário',
};

function statusMeta(status: string): { label: string; tone: StatusTone } {
  switch (status) {
    case 'estavel':
      return { label: 'Estável', tone: 'success' };
    case 'atencao':
      return { label: 'Atenção', tone: 'warning' };
    case 'critico':
      return { label: 'Crítico', tone: 'danger' };
    default:
      return { label: 'Sem medições', tone: 'neutral' };
  }
}

/** Chip de status sobre a capa: texto branco em caixa alta sobre blur. */
function StatusChip({
  label,
  isDark,
  compact = false,
}: {
  label: string;
  isDark: boolean;
  compact?: boolean;
}) {
  return (
    <BlurView
      intensity={50}
      tint={isDark ? 'dark' : 'light'}
      style={[
        styles.statusChip,
        compact && styles.statusChipCompact,
        {
          backgroundColor: isDark ? 'rgba(17, 17, 17, 0.25)' : 'rgba(255, 255, 255, 0.1)',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.7)',
        },
      ]}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <Text
        variant="caption"
        className="font-semibold uppercase text-white"
        color="#ffffff"
        style={compact ? { fontSize: 11, lineHeight: 12 } : undefined}
      >
        {label}
      </Text>
    </BlurView>
  );
}

function AquariumCardItem({
  aquarium,
  onPress,
  variant = 'list',
}: {
  aquarium: Aquarium;
  onPress: () => void;
  variant?: 'list' | 'grid';
}) {
  const { colors, isDark } = useTheme();
  const { data: latestMeasurements } = useMeasurements(aquarium.id, 1);
  const effectiveLimits = useEffectiveLimits(aquarium.id);
  const latest = latestMeasurements?.[0] ?? null;

  const overall = evaluateOverall(latest, effectiveLimits);
  const meta = statusMeta(overall);
  const isGrid = variant === 'grid';

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`Ver detalhes de ${aquarium.name}. Status: ${meta.label}`}
      style={[isGrid ? styles.gridItem : undefined, { overflow: 'hidden', padding: 0 }]}
    >
      <View
        style={[
          styles.cover,
          isGrid && styles.coverGrid,
          { backgroundColor: colors.primarySubtle },
        ]}
      >
        {aquarium.photo ? (
          <RNImage source={{ uri: aquarium.photo }} style={styles.coverImage} resizeMode="cover" />
        ) : (
          <View style={styles.coverPlaceholder}>
            <Drops size={isGrid ? 28 : 40} color={colors.textMuted} />
          </View>
        )}

        <StatusChip label={meta.label} isDark={isDark} compact={isGrid} />
      </View>

      <View style={[styles.cardBody, isGrid && styles.cardBodyGrid]}>
        <Text
          variant={isGrid ? 'bodySmall' : 'h4'}
          className="min-w-0 text-foreground"
          numberOfLines={1}
        >
          {aquarium.name}
        </Text>
        <Text variant="caption" className="text-muted-foreground" numberOfLines={1}>
          {TYPE_LABEL[aquarium.type]} · {formatLiter(aquarium.volume)} L
        </Text>
        {isGrid ? null : (
          <View style={styles.cardActions}>
            <Button
              title="Ver aquário"
              variant="outline"
              size="sm"
              style={{ flex: 1 }}
              onPress={onPress}
            />
          </View>
        )}
      </View>
    </Card>
  );
}

function evaluateOverall(measurement: Measurement | null, limits: Record<string, ParameterLimits>) {
  if (!measurement) return 'sem_dados';
  const statuses = evaluateAllParameters(measurement, limits);
  const values = Object.values(statuses);
  if (values.includes('critical')) return 'critico';
  if (values.includes('warning')) return 'atencao';
  return 'estavel';
}

function CardSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={[styles.aqCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.cover, { backgroundColor: colors.surfaceSecondary }]} />
      <View style={styles.cardBody}>
        <Skeleton width="60%" height={16} borderRadius={6} />
        <Skeleton width="40%" height={12} borderRadius={6} />
      </View>
    </View>
  );
}

export default function AquariumsScreen() {
  const { colors } = useTheme();
  const onPrimary = colors.onPrimary;
  const { data: aquariums, isLoading, isRefetching, refetch } = useAquariums();
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const subtitle =
    !aquariums || aquariums.length === 0
      ? 'Gerencie seus tanques'
      : aquariums.length === 1
        ? '1 tanque'
        : `${aquariums.length} tanques`;

  const isGrid = viewMode === 'grid';
  const viewIcon = isGrid ? (
    <Grid2 size={20} color={colors.onPrimary} />
  ) : (
    <ListIcon size={20} color={colors.textPrimary} />
  );

  const header = (
    <TopBar
      title="Aquários"
      titleSize="lg"
      subtitle={subtitle}
      showBack={false}
      right={
        <View style={styles.headerActions}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={
              isGrid ? 'Alternar para visualização em lista' : 'Alternar para visualização em grade'
            }
            onPress={() => setViewMode(isGrid ? 'list' : 'grid')}
            style={[
              styles.headerAction,
              isGrid ? { backgroundColor: colors.primary } : { backgroundColor: colors.surface },
            ]}
            hitSlop={8}
          >
            {viewIcon}
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Adicionar aquário"
            onPress={() => router.push('/criar-aquario')}
            style={[styles.headerAction, { backgroundColor: colors.surface }]}
            hitSlop={8}
          >
            <PlusCircle size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
      }
    />
  );

  const empty = (
    <EmptyState
      icon={<Drops size={30} color={onPrimary} />}
      title="Nenhum aquário cadastrado"
      message="Adicione seu primeiro tanque para acompanhar parâmetros, rotinas e manutenções."
      action={
        <Button
          title="Criar primeiro aquário"
          onPress={() => router.push('/criar-aquario')}
          variant="primary"
          icon={<Plus size={18} color={onPrimary} />}
        />
      }
    />
  );

  return (
    <BlurredScreen>
      <Screen padding={false} safeArea={false}>
        {header}
        {isLoading ? (
          <View style={styles.list}>
            <CardSkeleton />
            <CardSkeleton />
          </View>
        ) : !aquariums || aquariums.length === 0 ? (
          empty
        ) : (
          <FlatList
            key={viewMode}
            data={aquariums}
            keyExtractor={(a) => a.id}
            numColumns={isGrid ? 2 : 1}
            columnWrapperStyle={isGrid ? styles.gridRow : undefined}
            renderItem={({ item }) => (
              <View style={isGrid ? styles.gridCell : undefined}>
                <AquariumCardItem
                  aquarium={item}
                  variant={viewMode}
                  onPress={() => router.push(`/(app)/aquarium/${item.id}`)}
                />
              </View>
            )}
            contentContainerStyle={isGrid ? styles.gridContent : styles.listContent}
            ItemSeparatorComponent={isGrid ? null : () => <View style={{ height: 12 }} />}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={onRefresh}
                tintColor={colors.primary}
              />
            }
            showsVerticalScrollIndicator={false}
          />
        )}
      </Screen>
    </BlurredScreen>
  );
}

const styles = StyleSheet.create({
  headerAction: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  list: {
    paddingHorizontal: 16,
    gap: 12,
  },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 110,
    paddingTop: 16,
  },

  gridRow: {
    justifyContent: 'space-between',
  },
  gridCell: {
    width: '48.5%',
  },
  gridItem: {
    width: '100%',
  },
  gridContent: {
    paddingHorizontal: 16,
    paddingBottom: 110,
    paddingTop: 16,
    rowGap: 12,
  },

  aqCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cover: {
    height: 165,
    overflow: 'hidden',
  },
  coverGrid: {
    height: 110,
  },
  coverImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  coverPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusChip: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  statusChipCompact: {
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  cardBody: {
    padding: 14,
    gap: 4,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: spacing[2],
  },
  cardBodyGrid: {
    padding: 10,
    gap: 2,
  },
});
