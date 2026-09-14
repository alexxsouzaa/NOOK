import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import * as weeklySummaryRepo from '../services/repositories/weeklySummaryRepository';
import { WeeklySummaryConfig } from '../types/weeklySummary';

export function useWeeklySummaryConfig(aquariumId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['weeklySummary', user?.uid, aquariumId],
    queryFn: () => weeklySummaryRepo.getWeeklySummaryConfig(user!.uid, aquariumId),
    enabled: !!user && !!aquariumId,
  });
}

export function useSaveWeeklySummaryConfig(aquariumId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (config: WeeklySummaryConfig) =>
      weeklySummaryRepo.saveWeeklySummaryConfig(user!.uid, aquariumId, config),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weeklySummary', user?.uid, aquariumId] });
    },
  });
}
