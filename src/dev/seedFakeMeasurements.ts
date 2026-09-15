import { createMeasurement } from '../services/repositories/measurementRepository';

function round(value: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function jitter(amplitude: number): number {
  return (Math.random() * 2 - 1) * amplitude;
}

/**
 * Gera medições diárias falsas dos últimos `days` dias para testes de UI.
 *
 * Valores seguem padrões com tendência (ondas senoidais de temperatura e pH,
 * nitrato subindo com o tempo) para exercitar o gráfico semanal e os estados
 * de saúde/estabilidade.
 */
export async function seedFakeMeasurements(
  userId: string,
  aquariumId: string,
  days = 30
): Promise<number> {
  const today = new Date();
  let created = 0;

  for (let i = days - 1; i >= 0; i--) {
    const progress = days === 1 ? 1 : i / (days - 1);
    const measuredAt = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i, 9, 10);

    const temperature = round(25 + Math.sin(i / 4) * 1.2 + jitter(0.6), 1);
    const ph = round(7 + Math.sin(i / 6) * 0.2 + jitter(0.1), 2);
    const ammonia = Math.random() < 0.2 ? round(0.1 + jitter(0.15), 2) : 0;
    const nitrite = Math.random() < 0.15 ? round(0.1 + jitter(0.1), 2) : 0;
    const nitrate = round(5 + progress * 20 + jitter(4), 1);
    const kh = round(5 + jitter(1), 1);
    const gh = round(7 + jitter(1.2), 1);
    const tds = round(170 + jitter(35), 0);

    await createMeasurement(userId, {
      aquariumId,
      measuredAt,
      temperature,
      ph,
      ammonia,
      nitrite,
      nitrate,
      kh,
      gh,
      tds,
      notes: i === 0 ? 'Dados de teste gerados automaticamente.' : undefined,
    });
    created++;
  }

  return created;
}
