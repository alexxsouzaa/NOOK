import { Measurement, ParameterLimits } from '../types/measurement';

export type ParamKey = 'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh';

export const PARAM_KEYS: ParamKey[] = ['temperature', 'ph', 'ammonia', 'nitrite', 'nitrate', 'kh'];

function idealRange(limits: ParameterLimits): { min: number; max: number } {
  return {
    min: limits.warningMin ?? limits.min,
    max: limits.warningMax ?? limits.max,
  };
}

/** Conta quantos parâmetros da medição mais recente estão na faixa ideal. */
export function deriveParamStats(
  latest: Measurement | null,
  limits: Record<string, ParameterLimits>
): { okCount: number; presentCount: number; badCount: number; noData: boolean } {
  if (!latest) {
    return { okCount: 0, presentCount: 0, badCount: 0, noData: true };
  }

  let okCount = 0;
  let presentCount = 0;
  for (const key of PARAM_KEYS) {
    const value = latest[key];
    if (value === undefined || value === null) continue;
    presentCount++;
    const l = limits[key];
    const range = l ? idealRange(l) : { min: 0, max: 1 };
    if (value >= range.min && value <= range.max) okCount++;
  }

  return { okCount, presentCount, badCount: presentCount - okCount, noData: false };
}
