import { colors, type ColorTheme } from '../theme';
import { ParameterStatus, ParameterLimits, defaultParameterLimits } from '../types/measurement';

export function evaluateParameter(
  value: number | undefined,
  limits: ParameterLimits
): ParameterStatus {
  if (value === undefined || value === null) return 'no_data';

  if (value < limits.min || value > limits.max) return 'critical';

  if (limits.warningMin !== undefined && value < limits.warningMin) return 'warning';
  if (limits.warningMax !== undefined && value > limits.warningMax) return 'warning';

  return 'normal';
}

export function evaluateAllParameters(
  measurement: {
    temperature?: number;
    ph?: number;
    ammonia?: number;
    nitrite?: number;
    nitrate?: number;
    kh?: number;
    gh?: number;
    tds?: number;
  },
  limits: Record<string, ParameterLimits> = defaultParameterLimits
): Record<string, ParameterStatus> {
  return {
    temperature: evaluateParameter(measurement.temperature, limits.temperature),
    ph: evaluateParameter(measurement.ph, limits.ph),
    ammonia: evaluateParameter(measurement.ammonia, limits.ammonia),
    nitrite: evaluateParameter(measurement.nitrite, limits.nitrite),
    nitrate: evaluateParameter(measurement.nitrate, limits.nitrate),
    kh: evaluateParameter(measurement.kh, limits.kh),
    gh: evaluateParameter(measurement.gh, limits.gh),
    tds: evaluateParameter(measurement.tds, limits.tds),
  };
}

export function getStatusColor(status: ParameterStatus, theme: 'light' | 'dark' = 'light'): string {
  const tokenMap: Record<ParameterStatus, keyof ColorTheme> = {
    normal: 'success',
    warning: 'warning',
    critical: 'danger',
    no_data: 'neutral',
  };
  return colors[theme][tokenMap[status]];
}

export function getStatusLabel(status: ParameterStatus): string {
  const labels: Record<ParameterStatus, string> = {
    normal: 'Normal',
    warning: 'Atenção',
    critical: 'Crítico',
    no_data: 'Sem dados',
  };
  return labels[status];
}
