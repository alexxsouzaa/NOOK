import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import * as maintenanceRepo from '../services/repositories/maintenanceRepository';
import { MaintenanceInput } from '../types/maintenance';

export function useMaintenance(aquariumId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['maintenance', user?.uid, aquariumId],
    queryFn: () => maintenanceRepo.getMaintenance(user!.uid, aquariumId),
    enabled: !!user && !!aquariumId,
  });
}

export function useMaintenanceItem(aquariumId: string, maintenanceId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['maintenance', user?.uid, aquariumId, maintenanceId],
    queryFn: () => maintenanceRepo.getMaintenanceItem(user!.uid, aquariumId, maintenanceId),
    enabled: !!user && !!aquariumId && !!maintenanceId,
  });
}

export function useCreateMaintenance() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: MaintenanceInput) => maintenanceRepo.createMaintenance(user!.uid, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['maintenance', user?.uid, variables.aquariumId],
      });
    },
  });
}

export function useUpdateMaintenance() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      aquariumId,
      maintenanceId,
      data,
    }: {
      aquariumId: string;
      maintenanceId: string;
      data: Partial<MaintenanceInput>;
    }) => maintenanceRepo.updateMaintenance(user!.uid, aquariumId, maintenanceId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['maintenance', user?.uid, variables.aquariumId],
      });
    },
  });
}

export function useDeleteMaintenance() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ aquariumId, maintenanceId }: { aquariumId: string; maintenanceId: string }) =>
      maintenanceRepo.deleteMaintenance(user!.uid, aquariumId, maintenanceId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['maintenance', user?.uid, variables.aquariumId],
      });
    },
  });
}
