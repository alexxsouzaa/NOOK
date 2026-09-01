import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import * as execRepo from '../services/repositories/routineExecutionRepository';
import { RoutineExecutionInput } from '../types/rotina';

/** Todas as execuções do usuário (para cards e histórico). */
export function useRoutineExecutions() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['routineExecutions', user?.uid],
    queryFn: () => execRepo.getRoutineExecutions(user!.uid),
    enabled: !!user,
  });
}

/** Cria uma execução de rotina. `executedAt` (Date) é normalizado p/ ISO. */
export function useCreateRoutineExecution() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: RoutineExecutionInput) =>
      execRepo.createRoutineExecution(user!.uid, {
        ...data,
        executedAt: (data.executedAt ? new Date(data.executedAt) : new Date()).toISOString(),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['routineExecutions', user?.uid] }),
  });
}

/** Exclui uma execução de rotina. */
export function useDeleteRoutineExecution() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (executionId: string) => execRepo.deleteRoutineExecution(user!.uid, executionId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['routineExecutions', user?.uid] }),
  });
}
