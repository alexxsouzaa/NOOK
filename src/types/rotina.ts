export type RoutineStatus = 'pendente' | 'concluida';
export type RoutineType = 'water' | 'test' | 'clean' | 'feed' | 'fert';

export interface Routine {
  id: string;
  name: string;
  aquarium: string;
  frequency: string;
  nextDate: string;
  status: RoutineStatus;
  type: RoutineType;
  createdAt: string;
  updatedAt: string;
}

export type RoutineInput = Omit<Routine, 'id' | 'createdAt' | 'updatedAt'>;
