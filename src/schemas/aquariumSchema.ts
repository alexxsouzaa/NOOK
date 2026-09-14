import { z } from 'zod';
import type { AquariumType } from '../types/aquarium';

export const faunaEntrySchema = z.object({
  species: z.string().min(1, 'Informe a espécie.').max(80, 'Nome muito longo.'),
  quantity: z
    .number()
    .int('Quantidade deve ser inteira.')
    .min(1, 'A quantidade deve ser maior que zero.'),
  speciesId: z.string().optional(),
  notes: z.string().max(200, 'Observação muito longa.').optional(),
});

export const floraEntrySchema = z.object({
  plant: z.string().min(1, 'Informe a planta.').max(80, 'Nome muito longo.'),
  quantity: z
    .number()
    .int('Quantidade deve ser inteira.')
    .min(1, 'A quantidade deve ser maior que zero.'),
  speciesId: z.string().optional(),
  notes: z.string().max(200, 'Observação muito longa.').optional(),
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

/* --- Schema de entrada do formulário (campos numéricos como texto) --- */

const numericText = (msg: string, min: number) =>
  z
    .string()
    .refine((v) => v.trim() !== '', msg)
    .refine((v) => !Number.isNaN(Number(v)) && Number(v) >= min, msg);

const faunaEntryFormSchema = z.object({
  species: z.string().trim().min(1, 'Informe a espécie.').max(80, 'Nome muito longo.'),
  quantity: numericText('Informe a quantidade.', 1),
  speciesId: z.string().optional(),
  notes: z.string().max(200, 'Observação muito longa.').optional(),
});

const floraEntryFormSchema = z.object({
  plant: z.string().trim().min(1, 'Informe a planta.').max(80, 'Nome muito longo.'),
  quantity: numericText('Informe a quantidade.', 1),
  speciesId: z.string().optional(),
  notes: z.string().max(200, 'Observação muito longa.').optional(),
});

/** Valores crus do formulário (inputs de texto para campos numéricos). */
export const aquariumFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Informe o nome do aquário.')
      .max(100, 'O nome deve ter no máximo 100 caracteres.'),
    type: z.enum(['freshwater', 'saltwater', 'brackish', 'paludarium', 'riparium', 'vivarium'], {
      message: 'Selecione o tipo de aquário.',
    }),
    length: numericText('Informe o comprimento.', 1),
    width: numericText('Informe a largura.', 1),
    height: numericText('Informe a altura.', 1),
    substrateHeight: z
      .string()
      .refine(
        (v) => v.trim() === '' || (!Number.isNaN(Number(v)) && Number(v) >= 0),
        'Substrato inválido.'
      ),
    hasFilter: z.boolean(),
    filtration: z.string(),
    hasLight: z.boolean(),
    lighting: z.string(),
    heater: z.boolean(),
    co2: z.boolean(),
    fauna: z.array(faunaEntryFormSchema).default([]),
    flora: z.array(floraEntryFormSchema).default([]),
  })
  .refine((d) => d.substrateHeight.trim() === '' || Number(d.substrateHeight) < Number(d.height), {
    path: ['substrateHeight'],
    message: 'A altura do substrato não pode ser maior ou igual à altura do aquário.',
  });

export interface AquariumFormValues {
  name: string;
  type: AquariumType;
  length: string;
  width: string;
  height: string;
  substrateHeight: string;
  hasFilter: boolean;
  filtration: string;
  hasLight: boolean;
  lighting: string;
  heater: boolean;
  co2: boolean;
  fauna: { species: string; quantity: string; speciesId?: string; notes?: string }[];
  flora: { plant: string; quantity: string; speciesId?: string; notes?: string }[];
}
