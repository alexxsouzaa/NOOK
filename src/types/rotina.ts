export type RoutineStatus = 'pendente' | 'concluida';

export type RoutineFrequency = 'daily' | 'weekly' | 'monthly' | 'custom';

export type RoutineType =
  // Manutenção
  | 'water_change'
  | 'tank_clean'
  | 'glass_clean'
  | 'substrate_clean'
  | 'equipment_clean'
  // Equipamentos
  | 'filter_clean'
  | 'media_replace'
  | 'light_maintenance'
  | 'co2_maintenance'
  | 'pump_maintenance'
  // Monitoramento
  | 'test_ph'
  | 'test_ammonia'
  | 'test_nitrite'
  | 'test_nitrate'
  | 'test_temperature'
  | 'test_other'
  // Fauna
  | 'feeding'
  | 'fauna_observation'
  | 'fauna_count'
  // Flora
  | 'pruning'
  | 'replant'
  | 'fertilize'
  | 'plant_maintenance'
  // Outros
  | 'custom';

export interface Routine {
  id: string;
  /** id do aquário (referência real) */
  aquariumId: string;
  type: RoutineType;
  /** obrigatório quando type === 'custom' */
  customTypeName?: string;
  frequency: RoutineFrequency;
  /** obrigatório quando frequency === 'custom' (nº de dias) */
  frequencyDays?: number;
  /** próxima execução (yyyy-mm-dd) */
  nextDate: string;
  /** data inicial/referência para o cálculo da próxima execução (yyyy-mm-dd) */
  startDate?: string;
  status: RoutineStatus;
  createdAt: string;
  updatedAt: string;
}

export type RoutineInput = Omit<Routine, 'id' | 'createdAt' | 'updatedAt'>;

/**
 * Execução de uma rotina (histórico). Uma rotina pendente concluída gera uma
 * execução, opcionalmente com um valor medido (testes) e uma observação.
 */
export interface RoutineExecution {
  id: string;
  /** id da rotina executada (referência real). */
  routineId: string;
  /** id do aquário (denormalizado para filtro rápido). */
  aquariumId: string;
  /** tipo da rotina executada (snapshot, independe do join). */
  type: RoutineType;
  /** quando foi executada (ISO). */
  executedAt: string;
  /** valor medido (ex.: nitrato 15, pH 7.2) — quando a rotina for de teste. */
  value?: number;
  /** unidade do valor (ex.: 'ppm', 'dKH'). */
  unit?: string;
  /** observação opcional da execução. */
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type RoutineExecutionInput = Omit<RoutineExecution, 'id' | 'createdAt' | 'updatedAt'>;
