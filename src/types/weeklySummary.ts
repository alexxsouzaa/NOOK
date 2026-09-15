/** Parâmetro de medição exibível no Resumo semanal (mesmos campos de Measurement). */
export type WeeklySummaryParamKey =
  'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh' | 'gh' | 'tds';

/** Parâmetro exibível no Resumo semanal: saúde do aquário ou um parâmetro de medição. */
export type WeeklySummaryParam = 'health' | WeeklySummaryParamKey;

export interface WeeklySummaryConfig {
  /** Parâmetros na ordem de exibição (máx. 4). */
  params: WeeklySummaryParam[];
}

export const MAX_WEEKLY_SUMMARY_PARAMS = 4;

export const MIN_WEEKLY_SUMMARY_PARAMS = 2;

export const DEFAULT_WEEKLY_SUMMARY_PARAMS: WeeklySummaryParam[] = [
  'temperature',
  'ammonia',
  'nitrate',
  'ph',
];

export const DEFAULT_WEEKLY_SUMMARY_CONFIG: WeeklySummaryConfig = {
  params: DEFAULT_WEEKLY_SUMMARY_PARAMS,
};
