import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import * as rotinaRepo from '../services/repositories/rotinaRepository';
import { RoutineInput, RoutineStatus } from '../types/rotina';

export function useRotinas() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['rotinas', user?.uid],
    queryFn: () => rotinaRepo.getRotinas(user!.uid),
    enabled: !!user,
  });
}

export function useCreateRotina() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: RoutineInput) => rotinaRepo.createRotina(user!.uid, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['rotinas', user?.uid] }),
  });
}

export function useUpdateRoutineStatus() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: RoutineStatus }) =>
      rotinaRepo.updateRoutineStatus(user!.uid, id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['rotinas', user?.uid] }),
  });
}

export function useDeleteRotina() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => rotinaRepo.deleteRotina(user!.uid, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['rotinas', user?.uid] }),
  });
}
