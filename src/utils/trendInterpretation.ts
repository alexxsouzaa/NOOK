import type { ParameterLimits } from '../types/measurement';

/** Tipo de parâmetro aceito pela interpretação de tendência. */
export type TrendKey = string;

export type TrendVerdict = 'melhorando' | 'piorando' | 'estavel';

export interface TrendInterpretation {
  verdict: TrendVerdict;
  tone: 'success' | 'danger' | 'warning' | 'neutral';
  icon: 'up' | 'down' | 'flat';
  title: string;
  detail: string;
}

/**
 * Tolerância (em unidades do parâmetro) abaixo da qual a variação é tratada como estável.
 * health é tratado como se estivesse em pontos (0–100).
 */
const TREND_TOLERANCE: Record<string, number> = {
  health: 3,
  temperature: 0.4,
  ph: 0.05,
  ammonia: 0.02,
  nitrite: 0.02,
  nitrate: 1,
  kh: 0.3,
  gh: 0.3,
  tds: 5,
};

/**
 * Interpreta a direção de uma série temporal: "melhorando / piorando / estável".
 * Depende do domínio do parâmetro:
 *   - `netPositive`: subir é bom (ex.: health/saúde).
 *   - toxinas (`downIsGood`): cair é bom (amônia/nitrito/nitrato).
 *   - parâmetros com faixa ideal: a qualidade é medida pela aproximação da faixa.
 * Retorna `null` quando há menos de 2 pontos (sem série suficiente).
 */
export function trendInterpretation(
  key: string,
  data: { value: number }[],
  limits: Record<string, ParameterLimits>,
  opts?: { netPositive?: boolean; downIsGood?: boolean; label?: string; unit?: string }
): TrendInterpretation | null {
  if (data.length < 2) return null;
  const { netPositive = false, downIsGood = false, label = key, unit = '' } = opts ?? {};

  // Média da primeira metade vs. da segunda (robusto a picos isolados).
  const half = Math.floor(data.length / 2);
  const first = data.slice(0, half).reduce((a, p) => a + p.value, 0) / half;
  const last = data.slice(-half).reduce((a, p) => a + p.value, 0) / half;
  const delta = last - first;
  const tol = TREND_TOLERANCE[key] ?? Math.max(Math.abs(first) * 0.02, 0.01);

  if (Math.abs(delta) <= tol) {
    // Estável, mas pode estar fora da faixa ideal — "estável" sozinho esconderia o problema (§19).
    const range = limits[key];
    const lastValue = data[data.length - 1].value;
    const hasBand = range && range.warningMin !== undefined && range.warningMax !== undefined;
    const bandOut = hasBand
      ? lastValue > (range.warningMax ?? Infinity) || lastValue < (range.warningMin ?? -Infinity)
      : false;
    if (bandOut)
      return {
        verdict: 'estavel',
        tone: 'warning',
        icon: 'flat',
        title: 'Estável, fora da faixa',
        detail: `${label} não variou, mas segue ${
          lastValue > (range.warningMax ?? 0) ? 'acima' : 'abaixo'
        } do ideal.`,
      };
    return {
      verdict: 'estavel',
      tone: 'neutral',
      icon: 'flat',
      title: 'Estável',
      detail: 'Sem variação relevante no período.',
    };
  }

  // Direção que conta como "melhorar".
  const improving = netPositive ? delta > 0 : downIsGood ? delta < 0 : null;

  if (improving !== null) {
    const magnitude = Math.round(Math.abs(delta) * 100) / 100;
    // O ícone representa a direção da série (sinal de delta), não o juízo de valor.
    const icon = delta > 0 ? 'up' : 'down';
    return improving
      ? {
          verdict: 'melhorando',
          tone: 'success',
          icon,
          title: 'Melhorando',
          detail: detailForImproving(label, unit, delta, magnitude),
        }
      : {
          verdict: 'piorando',
          tone: 'danger',
          icon,
          title: 'Piorando',
          detail: detailForWorsening(label, unit, delta, magnitude),
        };
  }

  // Parâmetros com faixa ideal (pH, temperatura, dureza, TDS): importa a distância ao ideal.
  const range = limits[key];
  if (!range || range.warningMin === undefined || range.warningMax === undefined) {
    const dir = delta > 0 ? 'subiu' : 'caiu';
    return {
      verdict: 'estavel',
      tone: 'neutral',
      icon: delta > 0 ? 'up' : 'down',
      title: `Variação (${dir})`,
      detail: `Movimento de ${Math.abs(delta).toFixed(2)}${unit ? ` ${unit}` : ''} no período.`,
    };
  }
  const lastValue = data[data.length - 1].value;
  const outsideAbove = lastValue > (range.warningMax ?? Infinity);
  const outsideBelow = lastValue < (range.warningMin ?? -Infinity);
  const towardIdeal = (outsideAbove && delta < 0) || (outsideBelow && delta > 0);
  const bandImproving = outsideAbove || outsideBelow ? towardIdeal : true; // dentro da faixa => ok
  return bandImproving
    ? {
        verdict: 'melhorando',
        tone: 'success',
        icon: outsideBelow ? 'up' : 'down',
        title: 'Melhorando',
        detail: detailForBand(label, lastValue, range, towardIdeal),
      }
    : {
        verdict: 'piorando',
        tone: 'danger',
        icon: outsideBelow ? 'down' : 'up',
        title: 'Piorando',
        detail: detailForBand(label, lastValue, range, towardIdeal),
      };
}

function detailForImproving(label: string, unit: string, delta: number, magnitude: number): string {
  if (label.toLowerCase().includes('saúde')) return `Saúde aumentou ${magnitude} pts no período.`;
  const dirWord = delta < 0 ? 'caiu' : 'subiu';
  const extra =
    label.includes('mônia') || label.includes('nitrito') || label.includes('nitrato')
      ? 'Segue caindo, o que é bom.'
      : 'Seguindo na direção correta.';
  return `${label} ${dirWord} ${magnitude}${unit ? ` ${unit}` : ''}. ${extra}`;
}

function detailForWorsening(label: string, unit: string, delta: number, magnitude: number): string {
  if (label.toLowerCase().includes('saúde')) return `Saúde diminuiu ${magnitude} pts no período.`;
  const dirWord = delta > 0 ? 'subiu' : 'caiu';
  const extra =
    label.includes('mônia') || label.includes('nitrito') || label.includes('nitrato')
      ? 'Seguindo na direção errada — requer atenção.'
      : 'Requer atenção.';
  return `${label} ${dirWord} ${magnitude}${unit ? ` ${unit}` : ''}. ${extra}`;
}

function detailForBand(
  label: string,
  lastValue: number,
  range: ParameterLimits,
  towardIdeal: boolean
): string {
  const high = lastValue > (range.warningMax ?? range.max);
  const zone = high ? 'acima' : 'abaixo';
  return `${label} segue ${zone} da faixa ideal e ${towardIdeal ? 'se aproximando dela' : 'se afastando dela'}.`;
}
