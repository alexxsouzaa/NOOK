import { Measurement, ParameterLimits } from '../types/measurement';
import { PARAM_KEYS } from './paramStats';

/** Janela usada para contar medições "novas" (últimas 2 semanas). */
export const RECENT_MEASUREMENT_DAYS = 14;

/**
 * Conta quantas medições foram registradas na janela recente.
 *
 * A lista recebida já vem ordenada da mais nova para a mais antiga e
 * limitada pelo hook de medições; o corte por data torna o valor
 * independente da quantidade de itens carregada.
 */
export function countRecentMeasurements(
  measurements: Measurement[],
  days = RECENT_MEASUREMENT_DAYS
): number {
  if (measurements.length === 0) return 0;
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return measurements.filter((m) => m.measuredAt.getTime() >= cutoff).length;
}

export type StabilityLevel = 'stable' | 'variation' | 'unstable' | 'empty';

export interface StabilitySummary {
  level: StabilityLevel;
  label: string;
  /** 0–100: 100 = totalmente estável. Usado nas barras do gráfico. */
  score: number;
}

function idealWidth(limits: ParameterLimits): number {
  return (limits.warningMax ?? limits.max) - (limits.warningMin ?? limits.min);
}

/**
 * Estima a estabilidade dos parâmetros a partir da amplitude (máx − mín)
 * de cada parâmetro nas medições recentes, relativa à largura da faixa
 * ideal do aquário. Oscilações pequenas não penalizam; picos amplos sim.
 */
export function deriveStability(
  measurements: Measurement[],
  limits: Record<string, ParameterLimits>
): StabilitySummary {
  if (measurements.length < 2) {
    return { level: 'empty', label: 'Sem histórico', score: 0 };
  }

  let maxRatio = 0;
  let compared = 0;

  for (const key of PARAM_KEYS) {
    const values = measurements
      .map((m) => m[key])
      .filter((v): v is number => typeof v === 'number');
    if (values.length < 2) continue;

    const width = idealWidth(limits[key] ?? { min: 0, max: 1 });
    if (width <= 0) continue;

    const swing = Math.max(...values) - Math.min(...values);
    compared++;
    maxRatio = Math.max(maxRatio, swing / width);
  }

  if (compared === 0) {
    return { level: 'empty', label: 'Sem histórico', score: 0 };
  }

  // 0.4 de amplitude relativa = limite de "instável"; acima disso o score zera.
  const score = Math.max(0, Math.round(100 - (maxRatio / 0.4) * 50));

  if (maxRatio <= 0.2) {
    return { level: 'stable', label: 'Estável', score };
  }
  if (maxRatio <= 0.4) {
    return { level: 'variation', label: 'Variação leve', score };
  }
  return { level: 'unstable', label: 'Instável', score };
}
