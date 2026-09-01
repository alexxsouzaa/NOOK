import { z } from 'zod';

export const routineExecutionSchema = z.object({
  routineId: z.string().min(1, 'Rotina inválida.'),
  aquariumId: z.string().min(1, 'Aquário inválido.'),
  type: z.string().min(1, 'Tipo de rotina inválido.'),
  executedAt: z.date().optional(),
  value: z.number().min(0, 'Valor inválido.').optional(),
  unit: z.string().optional(),
  notes: z.string().max(500, 'A observação deve ter no máximo 500 caracteres.').optional(),
});

export type RoutineExecutionFormData = z.infer<typeof routineExecutionSchema>;
