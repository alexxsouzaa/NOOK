import { FaunaEntry, AquariumType } from '../types/aquarium';
import {
  lookupSpecies,
  DEFAULT_SPECIES,
  FRESHWATER_CAPACITY_CM_PER_LITER,
  SALTWATER_CAPACITY_CM_PER_LITER,
} from './bioloadDatabase';

export interface BiotloadSpeciesDetail {
  species: string;
  commonName: string;
  quantity: number;
  avgSizeCm: number;
  bioloadFactor: number;
  /** Total de bioload pontos para esta espécie (qty × size × factor). */
  totalPoints: number;
  /** true se a espécie NÃO foi encontrada na tabela de referência. */
  isEstimate: boolean;
}

export interface BiotloadResult {
  /** Soma total de pontos de bioload. */
  totalPoints: number;
  /** Capacidade máxima estimada em pontos (baseada no volume e tipo). */
  capacityPoints: number;
  /** Percentual de ocupação (0–100+). */
  percentage: number;
  /** Status qualitativo. */
  status: 'understocked' | 'optimal' | 'warning' | 'overstocked';
  /** Detalhes por espécie (ordenados por contribuição). */
  species: BiotloadSpeciesDetail[];
  /** Total de indivíduos. */
  totalCount: number;
  /** Capacidade em cm de peixe. */
  capacityCm: number;
  /** Total estimado em cm de peixe. */
  totalCm: number;
}

function capacityFactorForType(type: AquariumType): number {
  switch (type) {
    case 'saltwater':
      return SALTWATER_CAPACITY_CM_PER_LITER;
    case 'brackish':
      return 2.0;
    case 'paludarium':
    case 'riparium':
    case 'vivarium':
      return 1.5;
    default:
      return FRESHWATER_CAPACITY_CM_PER_LITER;
  }
}

/**
 * Calcula o bioload estimado de um aquário com base na fauna cadastrada.
 *
 * A fórmula é:
 *   pontosPorPeixe = tamanhoCm × fatorBioload
 *   totalPontos = Σ(pontosPorPeixe × quantidade)
 *   capacidade = volumeEmLitros × fatorCapacidade
 *
 * O percentual = (totalPontos / capacidade) × 100.
 *
 * Faixas:
 *   < 50%  → understocked (subpovoado)
 *   50–80% → optimal (ideal)
 *   80–100%→ warning (próximo do limite)
 *   > 100% → overstocked (sobrepovoado)
 */
export function calculateBioload(
  volumeLiters: number,
  fauna: FaunaEntry[],
  type: AquariumType = 'freshwater'
): BiotloadResult {
  if (!fauna || fauna.length === 0 || volumeLiters <= 0) {
    return {
      totalPoints: 0,
      capacityPoints: volumeLiters * capacityFactorForType(type),
      percentage: 0,
      status: 'understocked',
      species: [],
      totalCount: 0,
      capacityCm: volumeLiters * capacityFactorForType(type),
      totalCm: 0,
    };
  }

  const capacityCm = volumeLiters * capacityFactorForType(type);
  const details: BiotloadSpeciesDetail[] = [];
  let totalPoints = 0;
  let totalCount = 0;
  let totalCm = 0;

  for (const entry of fauna) {
    const name = entry.species?.trim() || '';
    if (!name || entry.quantity <= 0) continue;

    const ref = lookupSpecies(name) ?? DEFAULT_SPECIES;
    const isEstimate = lookupSpecies(name) === null;
    const points = ref.avgSizeCm * ref.bioloadFactor * entry.quantity;
    const cm = ref.avgSizeCm * entry.quantity;

    totalPoints += points;
    totalCount += entry.quantity;
    totalCm += cm;

    details.push({
      species: name,
      commonName: ref.commonName,
      quantity: entry.quantity,
      avgSizeCm: ref.avgSizeCm,
      bioloadFactor: ref.bioloadFactor,
      totalPoints: points,
      isEstimate,
    });
  }

  // Ordena por contribuição (maior primeiro).
  details.sort((a, b) => b.totalPoints - a.totalPoints);

  const percentage = capacityCm > 0 ? Math.round((totalCm / capacityCm) * 100) : 0;

  let status: BiotloadResult['status'];
  if (percentage < 50) status = 'understocked';
  else if (percentage < 80) status = 'optimal';
  else if (percentage <= 100) status = 'warning';
  else status = 'overstocked';

  return {
    totalPoints,
    capacityPoints: capacityCm,
    percentage,
    status,
    species: details,
    totalCount,
    capacityCm,
    totalCm,
  };
}

export type BioloadStatusColor = 'info' | 'success' | 'warning' | 'danger';

export const BIOLOAD_STATUS_META: Record<
  BiotloadResult['status'],
  { label: string; color: BioloadStatusColor; description: string }
> = {
  understocked: {
    label: 'Subpovoado',
    color: 'info',
    description: 'O aquário tem capacidade para mais habitantes.',
  },
  optimal: {
    label: 'Ideal',
    color: 'success',
    description: 'Povoamento dentro da faixa recomendada.',
  },
  warning: {
    label: 'Próximo do limite',
    color: 'warning',
    description: 'O aquário está perto da capacidade máxima.',
  },
  overstocked: {
    label: 'Sobrepovoado',
    color: 'danger',
    description: 'Excede a capacidade recomendada. Considere redistribuir ou ampliar.',
  },
};
