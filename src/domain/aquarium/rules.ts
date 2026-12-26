import { evaluateAllParameters } from '../../utils/parameterRules';
import type { Measurement, ParameterLimits } from '../../types/measurement';

/** Avalia o status geral do aquário com base na medição mais recente e limites. */
export function evaluateOverall(
  measurement: Measurement | null,
  limits: Record<string, ParameterLimits>
): 'sem_dados' | 'estavel' | 'atencao' | 'critico' {
  if (!measurement) return 'sem_dados';
  const statuses = evaluateAllParameters(measurement, limits);
  const values = Object.values(statuses);
  if (values.includes('critical')) return 'critico';
  if (values.includes('warning')) return 'atencao';
  return 'estavel';
}
