import { useMemo } from 'react';
import { useMeasurements } from './useMeasurements';
import { useEffectiveLimits } from './useParameterLimits';
import { deriveHealthSummary } from '../utils/healthSummary';
import { deriveParamStats } from '../utils/paramStats';
import { calculateBioload } from '../utils/bioload';
import { countRecentMeasurements, deriveStability } from '../utils/aquariumTrends';
import { Aquarium } from '../types/aquarium';

/**
 * Estado de saúde de um aquário — fonte única para a Home e demais seções
 * que exibem saúde, parâmetros e bioload.
 *
 * Usa maxLimit 10 para compartilhar o cache de measurements com a seção de
 * atividades recentes (mesma queryKey), evitando fetches redundantes.
 */
export function useAquariumHealth(aquarium: Aquarium | null) {
  const aquariumId = aquarium?.id ?? '';
  const { data: measurements, isLoading, isError, refetch } = useMeasurements(aquariumId, 10);
  const effectiveLimits = useEffectiveLimits(aquariumId);

  const latest = measurements?.[0] ?? null;

  const healthSummary = useMemo(
    () => deriveHealthSummary(latest, effectiveLimits),
    [latest, effectiveLimits]
  );
  const paramStats = useMemo(
    () => deriveParamStats(latest, effectiveLimits),
    [latest, effectiveLimits]
  );
  const bioload = useMemo(
    () =>
      aquarium ? calculateBioload(aquarium.volume, aquarium.fauna ?? [], aquarium.type) : null,
    [aquarium]
  );
  const recentCount = useMemo(() => countRecentMeasurements(measurements ?? []), [measurements]);
  const stability = useMemo(
    () => deriveStability(measurements ?? [], effectiveLimits),
    [measurements, effectiveLimits]
  );

  return {
    measurements,
    latest,
    healthSummary,
    paramStats,
    bioload,
    recentCount,
    stability,
    isLoading,
    isError,
    refetch,
  };
}
