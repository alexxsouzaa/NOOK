import { AquariumType } from '../types/aquarium';
import { Measurement, ParameterLimits } from '../types/measurement';

/**
 * Lógica de domínio para o Feedback da Qualidade da Água.
 *
 * Separada dos componentes de UI para ser a fonte única da verdade:
 *    Dados dos testes
 *      ↓  regras de parâmetros (faixas/limites)
 *    Pontuação individual (0–100)
 *      ↓  ponderação por risco
 *    Pontuação geral (0–100)
 *      ↓  classificação textual
 *    Avaliação
 *
 * A pontuação de um parâmetro é derivada exclusivamente das faixas
 * configuradas (ParameterLimits / useEffectiveLimits), sem valores mágicos.
 */

export type WaterParamKey =
  'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh' | 'gh' | 'tds';

export const WATER_PARAM_KEYS: WaterParamKey[] = [
  'temperature',
  'ph',
  'ammonia',
  'nitrite',
  'nitrate',
  'kh',
  'gh',
  'tds',
];

export const WATER_PARAM_UI: Record<WaterParamKey, { label: string; unit: string }> = {
  temperature: { label: 'Temperatura', unit: '°C' },
  ph: { label: 'pH', unit: '' },
  ammonia: { label: 'Amônia', unit: 'ppm' },
  nitrite: { label: 'Nitrito', unit: 'ppm' },
  nitrate: { label: 'Nitrato', unit: 'ppm' },
  kh: { label: 'KH', unit: 'dKH' },
  gh: { label: 'GH', unit: 'dGH' },
  tds: { label: 'TDS', unit: 'ppm' },
};

/**
 * Prioridade relativa de cada parâmetro por tipo de sistema.
 * Foco em segurança (tóxicos) e nos parâmetros estruturantes do tipo.
 * Nitrito não é exibido no feedback. Temperatura sempre em primeiro.
 */
const PARAM_PRIORITY: Record<AquariumType, WaterParamKey[]> = {
  freshwater: ['temperature', 'ammonia', 'ph', 'nitrate', 'kh'],
  saltwater: ['temperature', 'ph', 'nitrate', 'kh', 'ammonia'],
  brackish: ['temperature', 'ph', 'ammonia', 'nitrate', 'kh'],
  paludarium: ['temperature', 'ph', 'ammonia', 'nitrate', 'kh'],
  riparium: ['temperature', 'ph', 'ammonia', 'nitrate', 'kh'],
  vivarium: ['temperature', 'ph', 'ammonia', 'nitrate', 'kh'],
};

/** Parâmetros realmente presentes no teste, mantendo a ordem de prioridade. */
function measuredKeys(measurement: Measurement): WaterParamKey[] {
  return WATER_PARAM_KEYS.filter(
    (k) => k !== 'nitrite' && measurement[k] !== undefined && measurement[k] !== null
  );
}

/** Valor numérico de um parâmetro no teste, ou `undefined` quando ausente. */
export function getParamValue(measurement: Measurement, key: WaterParamKey): number | undefined {
  return measurement[key] as number | undefined;
}

/**
 * Seleciona os principais parâmetros: respeita a prioridade do tipo e,
 * quando faltam dados, completa com os demais parâmetros medidos (até 5).
 */
export function selectPrimaryParams(
  measurement: Measurement,
  type: AquariumType,
  limit = 5
): WaterParamKey[] {
  const priority = PARAM_PRIORITY[type] ?? PARAM_PRIORITY.freshwater;
  const measured = measuredKeys(measurement);
  const ordered: WaterParamKey[] = [];
  for (const key of priority) if (measured.includes(key)) ordered.push(key);
  for (const key of measured) if (!ordered.includes(key)) ordered.push(key);
  return ordered.slice(0, limit);
}

const IDEAL_BEST = 100;
const WARNING_MAX = 79;
const CRITICAL_MAX = 39;

export interface Range {
  min: number;
  max: number;
}

/**
 * Faixa ideal de um parâmetro, derivada dos limites de atenção quando
 * disponíveis (fallback para os limites críticos). Fonte única da regra de
 * "faixa ideal", reutilizada pelo feedback e pelos cards que exibem status.
 */
export function idealRange(limits: ParameterLimits): Range {
  return {
    min: limits.warningMin ?? limits.min,
    max: limits.warningMax ?? limits.max,
  };
}

function clampScore(n: number): number {
  return Math.max(0, Math.min(100, n));
}

/**
 * Pontuação 0–100 de um parâmetro com base na distância ao centro da faixa
 * ideal (warningMin–warningMax). Dentro da faixa → mais próximo de 100.
 */
export function scoreParameter(value: number, limits: ParameterLimits): number {
  const { min, max } = limits;
  const { min: lo, max: hi } = idealRange(limits);

  // Fora da faixa crítica de tolerância.
  if (value < min || value > max) {
    // As faixas do projeto partem de min=0, então `value > max` é o caso real;
    // o ramo inferior é mantido por segurança/completude.
    const depth =
      value > max
        ? Math.min(1, (value - max) / (max || 1))
        : Math.min(1, (min - value) / (min || 1));
    return clampScore(CRITICAL_MAX * depth);
  }

  const center = (lo + hi) / 2;
  const half = (hi - lo) / 2 || 1;
  const distance = Math.abs(value - center) / half;

  if (value >= lo && value <= hi) {
    return clampScore(IDEAL_BEST - distance * (IDEAL_BEST - 100)); // 79..100
  }
  // Zona de atenção entre o limite crítico e a faixa ideal.
  const attentionSpan = value < lo ? lo - min : max - hi;
  const depth =
    attentionSpan <= 0 ? 1 : Math.min(1, (value < lo ? lo - value : value - hi) / attentionSpan);
  return clampScore(WARNING_MAX - depth * (WARNING_MAX - 40));
}

const RISK_CRITICAL_PENALTY = 0.6;
const RISK_WARNING_PENALTY = 0.85;

/**
 * Pontuação geral 0–100. Média dos parâmetros principais penalizada pela
 * gravidade (crítico derruba mais que atenção), refletindo o risco real.
 */
export function scoreOverall(selected: { score: number }[]): number {
  if (selected.length === 0) return 0;
  const baseline = selected.reduce((a, b) => a + b.score, 0) / selected.length;
  const hasCritical = selected.some((s) => s.score <= CRITICAL_MAX);
  const hasWarning = selected.some((s) => s.score > CRITICAL_MAX && s.score <= WARNING_MAX);
  const penalty = hasCritical ? RISK_CRITICAL_PENALTY : hasWarning ? RISK_WARNING_PENALTY : 1;
  return clampScore(Math.round(baseline * penalty));
}

export type WaterGrade = 'critica' | 'ruim' | 'regular' | 'boa' | 'muito_boa';

export const WATER_GRADE_META: Record<WaterGrade, { label: string }> = {
  critica: { label: 'Crítica' },
  ruim: { label: 'Ruim' },
  regular: { label: 'Regular' },
  boa: { label: 'Boa' },
  muito_boa: { label: 'Muito boa' },
};

/** Classificação textual derivada da pontuação geral (regra central do projeto). */
export function gradeFromScore(score: number): WaterGrade {
  if (score <= 20) return 'critica';
  if (score <= 40) return 'ruim';
  if (score <= 60) return 'regular';
  if (score <= 80) return 'boa';
  return 'muito_boa';
}

export interface WaterParamResult {
  key: WaterParamKey;
  label: string;
  unit: string;
  value: number;
  score: number;
}

export interface WaterQualityResult {
  overall: number;
  grade: WaterGrade;
  gradeLabel: string;
  params: WaterParamResult[];
  hasData: boolean;
}

/**
 * Calcula o feedback completo. Retorna `hasData: false` quando o teste não
 * possui parâmetros suficientes para uma avaliação honesta.
 *
 * A pontuação geral considera TODOS os parâmetros medidos (sem nitrito), para
 * que a nota reflita o estado real da água; `limit` controla apenas quantos
 * parâmetros principais são exibidos como destaque no card.
 */
export function calculateWaterQuality(
  measurement: Measurement | null,
  limits: Record<string, ParameterLimits>,
  type: AquariumType,
  limit = 5
): WaterQualityResult {
  const empty: WaterQualityResult = {
    overall: 0,
    grade: 'critica',
    gradeLabel: WATER_GRADE_META.critica.label,
    params: [],
    hasData: false,
  };
  if (!measurement) return empty;

  const keys = measuredKeys(measurement);
  if (keys.length === 0) return empty;

  const toResult = (key: WaterParamKey): WaterParamResult => {
    const value = measurement[key] as number;
    return {
      key,
      label: WATER_PARAM_UI[key].label,
      unit: WATER_PARAM_UI[key].unit,
      value,
      score: scoreParameter(value, limits[key]),
    };
  };

  // Nota geral baseada em todos os parâmetros medidos; só os principais destacados.
  const overall = scoreOverall(keys.map(toResult));
  const results = selectPrimaryParams(measurement, type, limit).map(toResult);
  const grade = gradeFromScore(overall);
  return {
    overall,
    grade,
    gradeLabel: WATER_GRADE_META[grade].label,
    params: results,
    hasData: true,
  };
}
