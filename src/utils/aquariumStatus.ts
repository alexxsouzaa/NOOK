export const aquariumStatusMap = {
  estavel: { label: 'Estável', variant: 'success', color: '#10B981' },
  atencao: { label: 'Atenção', variant: 'warning', color: '#F59E0B' },
  critico: { label: 'Crítico', variant: 'danger', color: '#EF4444' },
  sem_dados: { label: 'Sem dados', variant: 'neutral', color: '#94A3B8' },
} as const;

export type AquariumStatus = keyof typeof aquariumStatusMap;

export function getAquariumStatus(status: AquariumStatus) {
  return aquariumStatusMap[status];
}
