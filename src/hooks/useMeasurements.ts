import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import * as measurementRepo from '../services/repositories/measurementRepository';
import { MeasurementInput } from '../types/measurement';

export function useMeasurements(aquariumId: string, maxLimit?: number) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['measurements', user?.uid, aquariumId, maxLimit],
    queryFn: () => measurementRepo.getMeasurements(user!.uid, aquariumId, maxLimit),
    enabled: !!user && !!aquariumId,
  });
}

export function useCreateMeasurement() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: MeasurementInput) => measurementRepo.createMeasurement(user!.uid, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['measurements', user?.uid, variables.aquariumId],
      });
    },
  });
}

export function useDeleteMeasurement() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ aquariumId, measurementId }: { aquariumId: string; measurementId: string }) =>
      measurementRepo.deleteMeasurement(user!.uid, aquariumId, measurementId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['measurements', user?.uid, variables.aquariumId],
      });
    },
  });
}
