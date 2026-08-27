import { useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import * as parameterLimitsRepo from '../services/repositories/parameterLimitsRepository';
import { ParameterLimitsOverrides } from '../services/repositories/parameterLimitsRepository';

export function useAquariumLimits(aquariumId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['aquariumLimits', user?.uid, aquariumId],
    queryFn: () => parameterLimitsRepo.getAquariumLimits(user!.uid, aquariumId),
    enabled: !!user && !!aquariumId,
  });
}

export function useSaveAquariumLimits(aquariumId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (limits: ParameterLimitsOverrides) =>
      parameterLimitsRepo.saveAquariumLimits(user!.uid, aquariumId, limits),
    onSuccess: (_data, _vars, _ctx) => {
      queryClient.invalidateQueries({ queryKey: ['aquariumLimits', user?.uid, aquariumId] });
    },
  });
}

/** Effective (defaults merged with this aquarium's overrides) parameter limits. */
export function useEffectiveLimits(aquariumId: string) {
  const { data: overrides } = useAquariumLimits(aquariumId);
  return useMemo(() => parameterLimitsRepo.getEffectiveLimits(overrides ?? {}), [overrides]);
}
