import { evaluateAllParameters } from './parameterRules';
import type { Measurement, ParameterLimits } from '../types/measurement';

type HealthParamKey =
  'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh' | 'gh' | 'tds';

const HEALTH_KEYS: HealthParamKey[] = [
  'temperature',
  'ph',
  'ammonia',
  'nitrite',
  'nitrate',
  'kh',
  'gh',
  'tds',
];

/**
 * Pontuação de saúde da água (0–100) para uma medição: proporção de parâmetros
 * medidos que estão dentro da faixa 'normal', com base em `evaluateAllParameters`.
 *
 * É a MESMA regra usada pelo WaterQualityCard — fonte única de verdade. Retorna
 * `null` quando a medição não traz nenhum parâmetro (impossível pontuar).
 */
export function healthScore(
  measurement: Measurement,
  limits: Record<string, ParameterLimits>
): number | null {
  const present = HEALTH_KEYS.filter(
    (k) => measurement[k] !== undefined && measurement[k] !== null
  );
  if (present.length === 0) return null;
  const statuses = evaluateAllParameters(measurement, limits);
  const okCount = present.filter((k) => statuses[k] === 'normal').length;
  return Math.round((okCount / present.length) * 100);
}
