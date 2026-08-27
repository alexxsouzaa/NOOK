export interface Maintenance {
  id: string;
  aquariumId: string;
  title: string;
  description?: string;
  type:
    | 'water_change'
    | 'filter_cleaning'
    | 'substrate_cleaning'
    | 'glass_cleaning'
    | 'equipment_check'
    | 'other';
  scheduledAt?: Date;
  completedAt?: Date;
  isCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MaintenanceInput {
  aquariumId: string;
  title: string;
  description?: string;
  type: Maintenance['type'];
  scheduledAt?: Date;
  completedAt?: Date;
  isCompleted?: boolean;
}
