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

export function useRotina(rotinaId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['rotina', user?.uid, rotinaId],
    queryFn: () => rotinaRepo.getRotina(user!.uid, rotinaId),
    enabled: !!user && !!rotinaId,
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

/** Cria várias rotinas de uma vez (batch, ex.: rotinas padrão de um novo aquário). */
export function useBulkCreateRotinas() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const create = useCreateRotina();

  return useMutation({
    mutationFn: async (dataList: RoutineInput[]) => {
      for (const data of dataList) {
        await create.mutateAsync(data);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['rotinas', user?.uid] }),
  });
}

export function useUpdateRotina() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ rotinaId, data }: { rotinaId: string; data: RoutineInput }) =>
      rotinaRepo.updateRotina(user!.uid, rotinaId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['rotinas', user?.uid] });
      queryClient.invalidateQueries({ queryKey: ['rotina', user?.uid, variables.rotinaId] });
    },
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
