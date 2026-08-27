import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import * as atividadeRepo from '../services/repositories/atividadeRepository';
import { ActivityInput } from '../types/atividade';

export function useAtividades() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['atividades', user?.uid],
    queryFn: () => atividadeRepo.getAtividades(user!.uid),
    enabled: !!user,
  });
}

export function useCreateAtividade() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ActivityInput) => atividadeRepo.createAtividade(user!.uid, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['atividades', user?.uid] }),
  });
}
