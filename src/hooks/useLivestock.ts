import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import * as livestockRepo from '../services/repositories/livestockRepository';
import { LivestockInput } from '../types/livestock';

export function useLivestock(aquariumId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['livestock', user?.uid, aquariumId],
    queryFn: () => livestockRepo.getLivestock(user!.uid, aquariumId),
    enabled: !!user && !!aquariumId,
  });
}

export function useLivestockItem(aquariumId: string, livestockId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['livestock', user?.uid, aquariumId, livestockId],
    queryFn: () => livestockRepo.getLivestockItem(user!.uid, aquariumId, livestockId),
    enabled: !!user && !!aquariumId && !!livestockId,
  });
}

export function useCreateLivestock() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LivestockInput) => livestockRepo.createLivestock(user!.uid, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['livestock', user?.uid, variables.aquariumId],
      });
    },
  });
}

export function useUpdateLivestock() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      aquariumId,
      livestockId,
      data,
    }: {
      aquariumId: string;
      livestockId: string;
      data: Partial<LivestockInput>;
    }) => livestockRepo.updateLivestock(user!.uid, aquariumId, livestockId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['livestock', user?.uid, variables.aquariumId],
      });
    },
  });
}

export function useDeleteLivestock() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ aquariumId, livestockId }: { aquariumId: string; livestockId: string }) =>
      livestockRepo.deleteLivestock(user!.uid, aquariumId, livestockId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['livestock', user?.uid, variables.aquariumId],
      });
    },
  });
}
