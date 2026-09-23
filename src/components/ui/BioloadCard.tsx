import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from './Text';
import { Badge, BadgeVariant } from './Badge';
import { Card, CardContent, CardFooter, CardHeader } from './Card';
import { ScoreRing } from './ScoreRing';
import { List, ListRow } from './List';
import { useTheme } from '../../theme/ThemeContext';
import { calculateBioload, BIOLOAD_STATUS_META, BiotloadResult } from '../../utils/bioload';
import { FaunaEntry, AquariumType } from '../../types/aquarium';
import { Droplet } from 'reicon-react-native';
import { spacing } from '../../theme';

interface BioloadCardProps {
  volumeLiters: number;
  fauna: FaunaEntry[];
  type?: AquariumType;
}

const STATUS_BADGE: Record<BiotloadResult['status'], BadgeVariant> = {
  understocked: 'info',
  optimal: 'success',
  warning: 'warning',
  overstocked: 'danger',
};

const STATUS_RING_COLOR_KEY: Record<
  BiotloadResult['status'],
  'info' | 'success' | 'warning' | 'danger'
> = {
  understocked: 'info',
  optimal: 'success',
  warning: 'warning',
  overstocked: 'danger',
};

function formatCm(v: number): string {
  return String(Math.round(v));
}

export function BioloadCard({ volumeLiters, fauna, type = 'freshwater' }: BioloadCardProps) {
  const { colors } = useTheme();
  const result = calculateBioload(volumeLiters, fauna, type);
  const meta = BIOLOAD_STATUS_META[result.status];
  const ringColor = colors[STATUS_RING_COLOR_KEY[result.status]];
  const displayPct = Math.min(result.percentage, 100);

  if (fauna.length === 0) {
    return (
      <Card>
        <CardHeader>
          <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
            Biomassa
          </Text>
        </CardHeader>
        <CardContent>
          <Text variant="bodySmall" color={colors.textMuted}>
            Cadastre a fauna para estimar a biomassa do aquário.
          </Text>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader style={styles.bioHeader}>
        <Text
          variant="bodySmall"
          color={colors.textMuted}
          style={[styles.sectionTitle, styles.bioTitleFlex]}
        >
          Biomassa
        </Text>
        <Badge variant={STATUS_BADGE[result.status]}>{meta.label}</Badge>
      </CardHeader>

      <CardContent style={styles.bioContent}>
        <ScoreRing
          size={80}
          strokeWidth={8}
          value={displayPct}
          color={ringColor}
          accessibilityLabel={`Biomassa: ${result.percentage}% — ${meta.label}`}
        >
          <Text variant="h3" color={colors.textPrimary} style={styles.ringText}>
            {result.percentage}%
          </Text>
        </ScoreRing>

        <View style={styles.bioStats}>
          <Text variant="caption" color={colors.textMuted}>
            {result.totalCount} {result.totalCount === 1 ? 'animal' : 'animais'}
          </Text>
          <Text variant="caption" color={colors.textMuted}>
            {formatCm(result.totalCm)} / {formatCm(result.capacityCm)} cm
          </Text>
          <Text variant="caption" color={colors.textMuted}>
            {meta.description}
          </Text>
        </View>
      </CardContent>

      {result.species.length > 0 ? (
        <CardFooter style={styles.speciesFooter}>
          <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
            Detalhes por espécie
          </Text>
          <List>
            {result.species.map((sp) => (
              <ListRow
                key={sp.species}
                icon={<Droplet size={14} color={colors.textMuted} />}
                iconBg={colors.surfaceSecondary}
                title={`${sp.commonName}${sp.isEstimate ? ' *' : ''}`}
                subtitle={`${sp.quantity}× · ~${sp.avgSizeCm} cm · fator ${sp.bioloadFactor}`}
              />
            ))}
          </List>
          {result.species.some((s) => s.isEstimate) ? (
            <Text variant="caption" color={colors.textMuted} style={styles.estimateNote}>
              * Espécie não encontrada na tabela de referência — estimativa genérica.
            </Text>
          ) : null}
        </CardFooter>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.6,
  },
  bioTitleFlex: {
    flex: 1,
  },
  bioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  bioContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    marginTop: spacing[3],
  },
  ringText: {
    fontVariant: ['tabular-nums'],
    fontWeight: '400',
  },
  bioStats: {
    flex: 1,
    gap: spacing[0.5],
  },
  speciesFooter: {
    gap: spacing[1],
    marginTop: spacing[6],
  },
  estimateNote: {
    fontStyle: 'italic',
    marginTop: spacing[1],
  },
});
