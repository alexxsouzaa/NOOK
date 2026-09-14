import { SelectOption } from '../components/ui/Select';
import { RoutineType, RoutineFrequency, RoutineInput } from '../types/rotina';
import {
  Drops,
  Settings2,
  Flask,
  Leaf,
  Filter,
  Scissors,
  IconComponent,
} from 'reicon-react-native';

/** Chaves de parâmetro medíveis (batch com `Measurement`). */
export type ParamKey =
  'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh' | 'gh' | 'tds';

/** Categorias funcionais de rotina (agrupamento da tela). */
export type RoutineCategory = 'feeding' | 'water' | 'fertilize' | 'clean' | 'flora' | 'other';

/** Rótulos das categorias. */
export const CATEGORY_LABELS: Record<RoutineCategory, string> = {
  feeding: 'Alimentação',
  water: 'Água e testes',
  fertilize: 'Fertilização',
  clean: 'Limpeza',
  flora: 'Plantas',
  other: 'Outros',
};

/** Ícone por categoria. */
export const CATEGORY_ICONS: Record<RoutineCategory, IconComponent> = {
  feeding: Drops,
  water: Flask,
  fertilize: Leaf,
  clean: Filter,
  flora: Scissors,
  other: Settings2,
};

/** Categoria de um tipo de rotina. */
export function routineCategory(type: RoutineType): RoutineCategory {
  if (type.startsWith('test_') || type === 'water_change') return 'water';
  if (type === 'feeding' || type.startsWith('fauna_')) return 'feeding';
  if (type === 'fertilize' || type === 'co2_maintenance' || type === 'plant_maintenance')
    return 'fertilize';
  if (
    type.startsWith('tank_') ||
    type.startsWith('glass_') ||
    type.startsWith('substrate_') ||
    type.startsWith('equipment_') ||
    type === 'filter_clean' ||
    type === 'media_replace' ||
    type === 'pump_maintenance' ||
    type === 'light_maintenance'
  )
    return 'clean';
  if (type === 'pruning' || type === 'replant') return 'flora';
  return 'other';
}

/**
 * Rotinas críticas quando atrasadas: as que impactam a qualidade da água
 * (testes de parâmetros e troca parcial). Manutenção leve (poda, vidro) não.
 */
export function isCriticalRoutine(type: RoutineType): boolean {
  return type.startsWith('test_') || type === 'water_change';
}

/** Ícone por categoria de rotina (consistente com o agrupamento). */
export function routineIcon(type: RoutineType): IconComponent {
  return CATEGORY_ICONS[routineCategory(type)];
}

/** Tipos de rotina organizados por categoria (lista achatada para o Select). */
export const ROUTINE_TYPE_OPTIONS: SelectOption[] = [
  // Manutenção
  { label: 'Troca parcial de água', value: 'water_change' },
  { label: 'Limpeza do aquário', value: 'tank_clean' },
  { label: 'Limpeza do vidro', value: 'glass_clean' },
  { label: 'Limpeza do substrato', value: 'substrate_clean' },
  { label: 'Limpeza de equipamentos', value: 'equipment_clean' },
  // Equipamentos
  { label: 'Limpeza do filtro', value: 'filter_clean' },
  { label: 'Troca de mídia filtrante', value: 'media_replace' },
  { label: 'Manutenção de iluminação', value: 'light_maintenance' },
  { label: 'Manutenção de CO₂', value: 'co2_maintenance' },
  { label: 'Manutenção de bomba', value: 'pump_maintenance' },
  // Monitoramento
  { label: 'Medir pH', value: 'test_ph' },
  { label: 'Medir amônia', value: 'test_ammonia' },
  { label: 'Medir nitrito', value: 'test_nitrite' },
  { label: 'Medir nitrato', value: 'test_nitrate' },
  { label: 'Medir temperatura', value: 'test_temperature' },
  { label: 'Medir outros parâmetros', value: 'test_other' },
  // Fauna
  { label: 'Alimentação', value: 'feeding' },
  { label: 'Observação da fauna', value: 'fauna_observation' },
  { label: 'Contagem / avaliação dos animais', value: 'fauna_count' },
  // Flora
  { label: 'Poda', value: 'pruning' },
  { label: 'Replantio', value: 'replant' },
  { label: 'Adubação', value: 'fertilize' },
  { label: 'Manutenção das plantas', value: 'plant_maintenance' },
  // Outros
  { label: 'Personalizado', value: 'custom' },
];

export function routineLabel(r: { type: RoutineType; customTypeName?: string }): string {
  if (r.type === 'custom') return r.customTypeName || 'Rotina personalizada';
  return ROUTINE_TYPE_OPTIONS.find((o) => o.value === r.type)?.label ?? 'Rotina';
}

/** Ordem de exibição das categorias no formulário. */
export const ROUTINE_CATEGORY_ORDER: RoutineCategory[] = [
  'water',
  'feeding',
  'fertilize',
  'clean',
  'flora',
  'other',
];

/** Tipos de rotina agrupados por categoria (para seleção visual por grupo). */
export const ROUTINE_GROUPED_OPTIONS: {
  category: RoutineCategory;
  options: SelectOption[];
}[] = ROUTINE_CATEGORY_ORDER.map((category) => ({
  category,
  options: ROUTINE_TYPE_OPTIONS.filter((o) => routineCategory(o.value as RoutineType) === category),
})).filter((g) => g.options.length > 0);

/** Tipos de rotina agrupados com rótulo de categoria (para o Select com optgroups). */
export const ROUTINE_TYPE_GROUPS: { label: string; options: SelectOption[] }[] =
  ROUTINE_GROUPED_OPTIONS.map((g) => ({
    label: CATEGORY_LABELS[g.category],
    options: g.options,
  }));

export const ROUTINE_FREQUENCY_OPTIONS: SelectOption[] = [
  { label: 'Diário', value: 'daily' },
  { label: 'A cada 7 dias', value: 'weekly' },
  { label: 'Mensal', value: 'monthly' },
  { label: 'Personalizado', value: 'custom' },
];

export function frequencyLabel(f: RoutineFrequency, days?: number): string {
  switch (f) {
    case 'daily':
      return 'Diário';
    case 'weekly':
      return 'A cada 7 dias';
    case 'monthly':
      return 'Mensal';
    case 'custom':
      return `A cada ${days ?? 0} dia${(days ?? 0) === 1 ? '' : 's'}`;
  }
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const d = new Date(`${dateStr}T00:00:00`);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('pt-BR');
}

/** Cores mínimas do tema necessárias para a indicação de vencimento. */
export type DueColors = {
  danger: string;
  warning: string;
  textSecondary: string;
  textMuted: string;
};

/** Indicação de vencimento de uma rotina ("Hoje", "Amanhã", "Em Xd", "Xd atrasado"). */
export function routineDue(
  nextDate: string,
  critical: boolean,
  colors: DueColors
): { text: string; color: string } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(nextDate);
  const diffDays = Math.ceil((d.getTime() - today.getTime()) / 86400000);
  if (diffDays < 0)
    return {
      text: `${Math.abs(diffDays)}d atrasado`,
      color: critical ? colors.danger : colors.warning,
    };
  if (diffDays === 0) return { text: 'Hoje', color: colors.warning };
  if (diffDays === 1) return { text: 'Amanhã', color: colors.textSecondary };
  return { text: `Em ${diffDays}d`, color: colors.textMuted };
}

/** Próxima execução a partir da data inicial + frequência (com lógica de calendário). */
export function nextExecutionDate(
  startDate: string | undefined,
  frequency: RoutineFrequency,
  days?: number
): string {
  const base = startDate ? new Date(`${startDate}T00:00:00`) : new Date();
  if (isNaN(base.getTime())) base.setTime(new Date().getTime());

  if (frequency === 'daily') {
    base.setDate(base.getDate() + 1);
  } else if (frequency === 'weekly') {
    base.setDate(base.getDate() + 7);
  } else if (frequency === 'monthly') {
    const targetDay = base.getDate();
    base.setDate(1);
    base.setMonth(base.getMonth() + 1);
    const lastDay = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    base.setDate(Math.min(targetDay, lastDay));
  } else if (frequency === 'custom' && days && days > 0) {
    base.setDate(base.getDate() + days);
  }

  return toISODate(base);
}

/** Chave de parâmetro a que um teste de rotina corresponde (para avaliação de faixa). */
const TEST_PARAM_KEY: Record<string, ParamKey> = {
  test_ph: 'ph',
  test_ammonia: 'ammonia',
  test_nitrite: 'nitrite',
  test_nitrate: 'nitrate',
  test_temperature: 'temperature',
};

/** Unidade exibida para o valor de uma rotina (teste). */
const TEST_UNIT: Record<string, string> = {
  test_ph: '',
  test_ammonia: 'ppm',
  test_nitrite: 'ppm',
  test_nitrate: 'ppm',
  test_temperature: '°C',
};

/** Retorna true se a rotina é um teste de parâmetro que aceita valor numérico. */
export function isNumericTest(type: RoutineType): boolean {
  return type in TEST_PARAM_KEY;
}

/** Chave de parâmetro para testes numéricos de rotina (para avaliar contra as faixas). */
export function testParamKey(type: RoutineType): ParamKey | undefined {
  return TEST_PARAM_KEY[type];
}

/** Unidade do valor de uma rotina (teste). */
export function routineValueUnit(type: RoutineType): string {
  return TEST_UNIT[type] ?? '';
}

/** Converte uma sugestão de rotina padrão em RoutineInput para um aquário. */
export function suggestionToRoutineInput(
  suggestion: DefaultRoutineSuggestion,
  aquariumId: string,
  frequencyOverride?: RoutineFrequency
): RoutineInput {
  const start = new Date();
  const frequency = frequencyOverride ?? suggestion.frequency;
  const input: RoutineInput = {
    aquariumId,
    type: suggestion.type,
    frequency,
    startDate: toISODate(start),
    nextDate: nextExecutionDate(
      toISODate(start),
      frequency,
      frequency === 'custom' ? suggestion.frequencyDays : undefined
    ),
    status: 'pendente',
  };
  const days = frequency === 'custom' ? suggestion.frequencyDays : undefined;
  if (days) input.frequencyDays = days;
  return input;
}

/** Rotina sugerida como padrão ao criar um aquário novo (diretriz #5). */
export interface DefaultRoutineSuggestion {
  /** chave de identificação. */
  key: string;
  type: RoutineType;
  frequency: RoutineFrequency;
  frequencyDays?: number;
  /** rótulo exibido na sugestão. */
  label: string;
  /** descrição curta (pode exibir frequência). */
  description?: string;
}

/** Set de rotinas padrão sugeridas ao cadastrar um aquário (selecionáveis). */
export const DEFAULT_ROUTINE_SUGGESTIONS: DefaultRoutineSuggestion[] = [
  {
    key: 'feeding',
    type: 'feeding',
    frequency: 'daily',
    label: 'Alimentação diária',
    description: 'Diária',
  },
  {
    key: 'water_change',
    type: 'water_change',
    frequency: 'weekly',
    label: 'Troca parcial de água',
    description: 'A cada 7 dias',
  },
  {
    key: 'test_params',
    type: 'test_nitrate',
    frequency: 'weekly',
    label: 'Teste de parâmetros (NPK)',
    description: 'A cada 7 dias — nitrato e demais parâmetros',
  },
  {
    key: 'glass_clean',
    type: 'glass_clean',
    frequency: 'weekly',
    label: 'Limpeza do vidro',
    description: 'A cada 7 dias',
  },
  {
    key: 'filter_clean',
    type: 'filter_clean',
    frequency: 'monthly',
    label: 'Limpeza do filtro',
    description: 'Mensal',
  },
];
