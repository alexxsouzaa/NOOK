import { z } from 'zod';

export const faunaEntrySchema = z.object({
  species: z.string().min(1, 'Informe a espécie.').max(80, 'Nome muito longo.'),
  quantity: z
    .number()
    .int('Quantidade deve ser inteira.')
    .min(1, 'A quantidade deve ser maior que zero.'),
});

export const floraEntrySchema = z.object({
  plant: z.string().min(1, 'Informe a planta.').max(80, 'Nome muito longo.'),
  quantity: z
    .number()
    .int('Quantidade deve ser inteira.')
    .min(1, 'A quantidade deve ser maior que zero.'),
});

const dimensionsSchema = z
  .object({
    length: z.number().min(1, 'Informe o comprimento.'),
    width: z.number().min(1, 'Informe a largura.'),
    height: z.number().min(1, 'Informe a altura.'),
    substrateHeight: z.number().min(0, 'A altura do substrato não pode ser negativa.'),
  })
  .refine((d) => d.substrateHeight < d.height, {
    path: ['substrateHeight'],
    message: 'A altura do substrato não pode ser maior ou igual à altura do aquário.',
  });

export const aquariumSchema = z.object({
  name: z
    .string()
    .min(1, 'Informe o nome do aquário.')
    .max(100, 'O nome deve ter no máximo 100 caracteres.'),
  volume: z
    .number()
    .min(1, 'Informe um volume válido.')
    .max(10000, 'O volume deve ser menor que 10.000 litros.'),
  usableVolume: z.number().min(0).optional(),
  dimensions: dimensionsSchema.optional(),
  type: z.enum(['freshwater', 'saltwater', 'brackish', 'paludarium', 'riparium', 'vivarium'], {
    message: 'Selecione o tipo de aquário.',
  }),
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
  fauna: z.array(faunaEntrySchema).optional(),
  flora: z.array(floraEntrySchema).optional(),
});

export type AquariumFormData = z.infer<typeof aquariumSchema>;
