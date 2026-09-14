import { z } from 'zod';

const maintenanceTypeEnum = z.enum([
  'water_change',
  'filter_cleaning',
  'substrate_cleaning',
  'glass_cleaning',
  'equipment_check',
  'other',
]);

export const maintenanceSchema = z.object({
  aquariumId: z.string().min(1, 'Selecione um aquário.'),
  title: z.string().min(1, 'Informe um título.').max(80, 'Título muito longo.'),
  description: z.string().max(500, 'Descrição muito longa.').optional(),
  type: maintenanceTypeEnum,
  scheduledAt: z.date().optional(),
  completedAt: z.date().optional(),
  isCompleted: z.boolean().optional(),
});

export type MaintenanceFormData = z.infer<typeof maintenanceSchema>;

export const MAINTENANCE_TYPE_LABEL: Record<z.infer<typeof maintenanceTypeEnum>, string> = {
  water_change: 'Troca de água',
  filter_cleaning: 'Limpeza de filtro',
  substrate_cleaning: 'Limpeza de substrato',
  glass_cleaning: 'Limpeza de vidro',
  equipment_check: 'Verificação de equipamento',
  other: 'Outro',
};

export const MAINTENANCE_TYPES = Object.entries(MAINTENANCE_TYPE_LABEL) as [
  z.infer<typeof maintenanceTypeEnum>,
  string,
][];
