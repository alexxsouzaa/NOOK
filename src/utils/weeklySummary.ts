import { ColorTheme } from '../theme/colors';
import { Measurement, ParameterLimits } from '../types/measurement';
import { WeeklySummaryParam, WeeklySummaryParamKey } from '../types/weeklySummary';
import { deriveHealthSummary } from './healthSummary';
import { evaluateParameter, getStatusLabel } from './parameterRules';

export interface WeeklyParamMeta {
  label: string;
  unit?: string;
}

export const WEEKLY_PARAM_META: Record<WeeklySummaryParam, WeeklyParamMeta> = {
  health: { label: 'Saúde' },
  temperature: { label: 'Temp.', unit: '°C' },
  ph: { label: 'pH' },
  ammonia: { label: 'Amônia', unit: 'ppm' },
  nitrite: { label: 'Nitrito', unit: 'ppm' },
  nitrate: { label: 'Nitrato', unit: 'ppm' },
  kh: { label: 'KH', unit: 'dKH' },
  gh: { label: 'GH', unit: 'dGH' },
  tds: { label: 'TDS', unit: 'ppm' },
};

/** Ordem de exibição na lista de personalização. */
export const WEEKLY_PARAM_ORDER: WeeklySummaryParam[] = [
  'health',
  'temperature',
  'ph',
  'ammonia',
  'nitrite',
  'nitrate',
  'kh',
  'gh',
  'tds',
];

export const WEEKLY_PARAM_KEYS: WeeklySummaryParamKey[] = [
  'temperature',
  'ph',
  'ammonia',
  'nitrite',
  'nitrate',
  'kh',
  'gh',
  'tds',
];

/** Formata número em pt-BR (vírgula decimal), sem zeros à direita. */
export function formatNumber(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return String(rounded).replace('.', ',');
}

export interface WeeklySummaryItem {
  key: WeeklySummaryParam;
  label: string;
  value: string;
  statusLabel: string;
  statusColor: string;
}

export function buildWeeklySummary(
  latest: Measurement | null,
  limits: Record<string, ParameterLimits>,
  params: WeeklySummaryParam[],
  colors: ColorTheme
): WeeklySummaryItem[] {
  const health = deriveHealthSummary(latest, limits);

  return params.map((key) => {
    if (key === 'health') {
      const value = health.score === null ? '—' : `${health.score}/100`;
      const statusLabel =
        health.status === 'ok'
          ? 'Estável'
          : health.status === 'attention'
            ? 'Atenção'
            : 'Sem dados';
      const statusColor =
        health.status === 'ok'
          ? colors.success
          : health.status === 'attention'
            ? colors.warning
            : colors.textMuted;
      return { key, label: WEEKLY_PARAM_META.health.label, value, statusLabel, statusColor };
    }

    const meta = WEEKLY_PARAM_META[key];
    const raw = latest?.[key];
    if (raw === undefined || raw === null) {
      return {
        key,
        label: meta.label,
        value: '—',
        statusLabel: 'Sem dados',
        statusColor: colors.textMuted,
      };
    }

    const status = evaluateParameter(raw, limits[key]);
    const value = `${formatNumber(raw)}${meta.unit ? ` ${meta.unit}` : ''}`;
    const statusColor =
      status === 'normal'
        ? colors.success
        : status === 'warning'
          ? colors.warning
          : status === 'critical'
            ? colors.danger
            : colors.textMuted;

    return { key, label: meta.label, value, statusLabel: getStatusLabel(status), statusColor };
  });
}
