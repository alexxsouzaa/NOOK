/** Cálculos de capacidade de aquário retangular (dimensões em cm, resultado em L). */

export function calculateGrossVolume(lengthCm: number, widthCm: number, heightCm: number): number {
  return (lengthCm * widthCm * heightCm) / 1000;
}

export function calculateUsableVolume(
  lengthCm: number,
  widthCm: number,
  heightCm: number,
  substrateCm: number
): number {
  const waterHeight = Math.max(0, heightCm - substrateCm);
  return (lengthCm * widthCm * waterHeight) / 1000;
}

/** Formata litros: até 1 casa quando < 100 L; inteiro acima disso. Usa vírgula decimal. */
export function formatLiter(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  const rounded = Math.round(v * 10) / 10;
  if (rounded >= 100) return String(Math.round(rounded));
  const withComma = String(rounded).replace('.', ',');
  return withComma;
}

export function toCm(value: string | undefined): number {
  const n = Number((value ?? '').replace(',', '.').trim());
  return Number.isFinite(n) ? n : 0;
}
