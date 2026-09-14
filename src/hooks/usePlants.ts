import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import * as plantRepo from '../services/repositories/plantRepository';
import { PlantInput } from '../types/plant';

export function usePlants(aquariumId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['plants', user?.uid, aquariumId],
    queryFn: () => plantRepo.getPlants(user!.uid, aquariumId),
    enabled: !!user && !!aquariumId,
  });
}

export function usePlant(aquariumId: string, plantId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['plants', user?.uid, aquariumId, plantId],
    queryFn: () => plantRepo.getPlant(user!.uid, aquariumId, plantId),
    enabled: !!user && !!aquariumId && !!plantId,
  });
}

export function useCreatePlant() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: PlantInput) => plantRepo.createPlant(user!.uid, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['plants', user?.uid, variables.aquariumId],
      });
    },
  });
}

export function useUpdatePlant() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      aquariumId,
      plantId,
      data,
    }: {
      aquariumId: string;
      plantId: string;
      data: Partial<PlantInput>;
    }) => plantRepo.updatePlant(user!.uid, aquariumId, plantId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['plants', user?.uid, variables.aquariumId],
      });
    },
  });
}

export function useDeletePlant() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ aquariumId, plantId }: { aquariumId: string; plantId: string }) =>
      plantRepo.deletePlant(user!.uid, aquariumId, plantId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['plants', user?.uid, variables.aquariumId],
      });
    },
  });
}
