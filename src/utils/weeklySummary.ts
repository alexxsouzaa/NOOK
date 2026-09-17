import { ColorTheme } from '../theme/colors';
import { Measurement, ParameterLimits } from '../types/measurement';
import { WeeklySummaryParam, WeeklySummaryParamKey } from '../types/weeklySummary';
import { deriveHealthSummary } from './healthSummary';
import { evaluateParameter, getStatusLabel } from './parameterRules';
import { healthScore } from './healthScore';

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

export interface WeeklySeries {
  key: WeeklySummaryParam;
  label: string;
  color: string;
  /** Valores normalizados 0–1 por dia (0 = limite inferior, 1 = superior); null = sem medição no dia. */
  values: (number | null)[];
}

/** Número de dias exibidos no gráfico semanal (hoje e os 6 anteriores). */
export const WEEKLY_DAYS = 7;

const DAY_LABELS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

const SERIES_PALETTE = (colors: ColorTheme): string[] => [
  colors.info,
  colors.success,
  colors.warning,
  colors.danger,
];

function normalizeParam(value: number, limits?: ParameterLimits): number | null {
  if (!limits) return null;
  const lo = limits.warningMin ?? limits.min;
  const hi = limits.warningMax ?? limits.max;
  if (hi <= lo) return null;
  return Math.max(0, Math.min(1, (value - lo) / (hi - lo)));
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

/**
 * Monta as séries do gráfico semanal: uma por parâmetro selecionado, com um
 * valor normalizado por dia (últimos 7 dias). Parâmetros são normalizados
 * pela faixa ideal do aquário, permitindo comparar tendências em escalas
 * diferentes no mesmo eixo.
 */
export function buildWeeklySeries(
  measurements: Measurement[],
  limits: Record<string, ParameterLimits>,
  params: WeeklySummaryParam[],
  colors: ColorTheme,
  now: Date = new Date()
): { series: WeeklySeries[]; dayLabels: string[] } {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const DAY_MS = 24 * 60 * 60 * 1000;

  // Medição mais recente de cada um dos últimos 7 dias (índice 0 = mais antigo).
  const byDay: (Measurement | null)[] = [];
  const dayLabels: string[] = [];
  for (let i = WEEKLY_DAYS - 1; i >= 0; i--) {
    const dayStart = startOfToday - i * DAY_MS;
    const dayEnd = dayStart + DAY_MS;
    const date = new Date(dayStart);
    dayLabels.push(DAY_LABELS[date.getDay()]);
    const found = measurements.find((m) => {
      const t = m.measuredAt.getTime();
      return t >= dayStart && t < dayEnd;
    });
    byDay.push(found ?? null);
  }

  const palette = SERIES_PALETTE(colors);
  const series: WeeklySeries[] = params.map((key, index) => {
    const label = WEEKLY_PARAM_META[key].label;
    const color = palette[index % palette.length];

    if (key === 'health') {
      return {
        key,
        label,
        color,
        values: byDay.map((m) => {
          const score = m ? healthScore(m, limits) : null;
          return score === null ? null : clamp01(score / 100);
        }),
      };
    }

    return {
      key,
      label,
      color,
      values: byDay.map((m) => {
        const raw = m?.[key];
        return raw === undefined || raw === null ? null : normalizeParam(raw, limits[key]);
      }),
    };
  });

  return { series, dayLabels };
}

/**
 * Valor formatado (ou null) de cada parâmetro exibível a partir da última
 * medição — usado na lista de personalização para dar contexto de escolha.
 */
export function buildParamValues(
  latest: Measurement | null,
  limits: Record<string, ParameterLimits>
): Record<WeeklySummaryParam, string | null> {
  const values = {} as Record<WeeklySummaryParam, string | null>;

  for (const key of WEEKLY_PARAM_ORDER) {
    if (key === 'health') {
      const score = latest ? healthScore(latest, limits) : null;
      values.health = score === null ? null : `${score}/100`;
      continue;
    }

    const raw = latest?.[key];
    const meta = WEEKLY_PARAM_META[key];
    values[key] =
      raw === undefined || raw === null
        ? null
        : `${formatNumber(raw)}${meta.unit ? ` ${meta.unit}` : ''}`;
  }

  return values;
}
