import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import * as aquariumRepo from '../services/repositories/aquariumRepository';
import { AquariumInput } from '../types/aquarium';

export function useAquariums() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['aquariums', user?.uid],
    queryFn: () => aquariumRepo.getAquariums(user!.uid),
    enabled: !!user,
  });
}

export function useAquarium(aquariumId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['aquarium', user?.uid, aquariumId],
    queryFn: () => aquariumRepo.getAquarium(user!.uid, aquariumId),
    enabled: !!user && !!aquariumId,
  });
}

export function useCreateAquarium() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AquariumInput) => aquariumRepo.createAquarium(user!.uid, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aquariums', user?.uid] });
    },
  });
}

export function useUpdateAquarium() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ aquariumId, data }: { aquariumId: string; data: Partial<AquariumInput> }) =>
      aquariumRepo.updateAquarium(user!.uid, aquariumId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['aquariums', user?.uid] });
      queryClient.invalidateQueries({ queryKey: ['aquarium', user?.uid, variables.aquariumId] });
    },
  });
}

export function useDeleteAquarium() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (aquariumId: string) => aquariumRepo.deleteAquarium(user!.uid, aquariumId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aquariums', user?.uid] });
    },
  });
}
