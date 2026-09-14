import { healthScore } from './healthScore';
import { Measurement, ParameterLimits } from '../types/measurement';

export type HealthStatus = 'ok' | 'attention' | 'empty';

export function deriveHealthSummary(
  latest: Measurement | null,
  limits: Record<string, ParameterLimits>
): { score: number | null; status: HealthStatus; detail: string; noData: boolean } {
  const score = latest ? healthScore(latest, limits) : null;
  const noData = !latest;
  const status: HealthStatus = score === null ? 'empty' : score >= 80 ? 'ok' : 'attention';
  const detail =
    score === null
      ? 'Registre uma medição para começar'
      : score >= 80
        ? 'Tudo sob controle — siga monitorando'
        : score >= 50
          ? 'Água fora do ideal — revise os testes'
          : 'Saúde crítica — ação recomendada';

  return { score, status, detail, noData };
}
