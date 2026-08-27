export type ActivityType = 'medicao' | 'troca' | 'alimentacao' | 'manutencao';

export interface Activity {
  id: string;
  type: ActivityType;
  text: string;
  time: string;
  aquarium: string;
  createdAt: string;
}

export type ActivityInput = Omit<Activity, 'id' | 'createdAt'>;
