import { SelectOption } from '../components/ui/Select';
import { RoutineType, RoutineFrequency } from '../types/rotina';
import {
  Droplets,
  Wrench,
  FlaskConical,
  Fish,
  Leaf,
  Sparkles,
  LucideIcon,
} from 'lucide-react-native';

/** Ícone por categoria de rotina. */
export function routineIcon(type: RoutineType): LucideIcon {
  if (type === 'custom') return Sparkles;
  if (type.startsWith('test_')) return FlaskConical;
  if (type === 'feeding' || type.startsWith('fauna_')) return Fish;
  if (type === 'pruning' || type === 'replant' || type === 'fertilize' || type.startsWith('plant_'))
    return Leaf;
  if (
    type.startsWith('water_') ||
    type.startsWith('tank_') ||
    type.startsWith('glass_') ||
    type.startsWith('substrate_') ||
    type.startsWith('equipment_')
  )
    return Droplets;
  return Wrench;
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
