/**
 * Agrupamento temporal por período (Hoje / Ontem / Esta semana / Semana passada / data).
 * Compartilhado entre a tela de histórico e o card de atividades recentes.
 */

export interface PeriodBounds {
  startToday: number;
  startWeek: number;
  startLastWeek: number;
}

export interface TimeSection<T> {
  title: string;
  data: T[];
}

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Bordas dos períodos usadas no agrupamento. `now` é a data de referência. */
export function periodBounds(now: Date): PeriodBounds {
  const startToday = startOfDay(now);
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const startWeek = startOfDay(monday);
  return { startToday, startWeek, startLastWeek: startWeek - 7 * 86400000 };
}

/** Rótulo do agrupamento temporal de uma data. */
export function sectionTitle(date: Date, bounds: PeriodBounds): string {
  const startD = startOfDay(date);
  const days = Math.round((bounds.startToday - startD) / 86400000);
  if (days === 0) return 'Hoje';
  if (days === 1) return 'Ontem';
  if (startD >= bounds.startWeek) return 'Esta semana';
  if (startD >= bounds.startLastWeek) return 'Semana passada';
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

/** Agrupa itens ordenados por data em seções temporais consecutivas. */
export function groupByPeriod<T>(
  items: T[],
  bounds: PeriodBounds,
  getTime: (item: T) => number
): TimeSection<T>[] {
  const sections: TimeSection<T>[] = [];
  for (const item of items) {
    const title = sectionTitle(new Date(getTime(item)), bounds);
    const last = sections[sections.length - 1];
    if (last && last.title === title) last.data.push(item);
    else sections.push({ title, data: [item] });
  }
  return sections;
}
