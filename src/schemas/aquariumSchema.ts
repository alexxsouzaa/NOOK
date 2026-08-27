import { z } from 'zod';

export const aquariumSchema = z.object({
  name: z
    .string()
    .min(1, 'Informe o nome do aquário.')
    .max(100, 'O nome deve ter no máximo 100 caracteres.'),
  volume: z
    .number()
    .min(1, 'Informe um volume válido.')
    .max(10000, 'O volume deve ser menor que 10.000 litros.'),
  type: z.enum(['freshwater', 'saltwater', 'brackish', 'paludarium', 'riparium', 'vivarium'], {
    message: 'Selecione o tipo de aquário.',
  }),
  dimensions: z
    .object({
      width: z.number().min(1, 'Informe a largura.'),
      height: z.number().min(1, 'Informe a altura.'),
      depth: z.number().min(1, 'Informe a profundidade.'),
    })
    .optional(),
  setupDate: z.date().optional(),
  substrate: z.string().optional(),
  filtration: z.string().optional(),
  lighting: z.string().optional(),
  co2: z.boolean().optional(),
  heater: z.boolean().optional(),
  temperatureTarget: z.number().min(0).max(50).optional(),
  phTarget: z.number().min(0).max(14).optional(),
  khTarget: z.number().min(0).max(50).optional(),
  ghTarget: z.number().min(0).max(50).optional(),
});

export type AquariumFormData = z.infer<typeof aquariumSchema>;
