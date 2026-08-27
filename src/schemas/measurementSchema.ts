import { z } from 'zod';

export const measurementSchema = z
  .object({
    aquariumId: z.string().min(1, 'Selecione um aquário.'),
    measuredAt: z.date().optional(),
    temperature: z
      .number()
      .min(0, 'Temperatura inválida.')
      .max(50, 'Temperatura inválida.')
      .optional(),
    ph: z.number().min(0, 'pH inválido.').max(14, 'pH inválido.').optional(),
    ammonia: z.number().min(0, 'Amônia inválida.').max(10, 'Amônia inválida.').optional(),
    nitrite: z.number().min(0, 'Nitrito inválido.').max(10, 'Nitrito inválido.').optional(),
    nitrate: z.number().min(0, 'Nitrato inválido.').max(200, 'Nitrato inválido.').optional(),
    kh: z.number().min(0, 'KH inválido.').max(50, 'KH inválido.').optional(),
    gh: z.number().min(0, 'GH inválido.').max(50, 'GH inválido.').optional(),
    tds: z.number().min(0, 'TDS inválido.').max(5000, 'TDS inválido.').optional(),
    notes: z.string().max(500, 'As notas devem ter no máximo 500 caracteres.').optional(),
  })
  .refine(
    (data) => {
      const hasAtLeastOne = [
        data.temperature,
        data.ph,
        data.ammonia,
        data.nitrite,
        data.nitrate,
        data.kh,
        data.gh,
        data.tds,
      ].some((v) => v !== undefined && v !== null);
      return hasAtLeastOne;
    },
    { message: 'Informe pelo menos um parâmetro para medição.' }
  );

export type MeasurementFormData = z.infer<typeof measurementSchema>;
