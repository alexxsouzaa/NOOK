import { localAddDoc, localGetDocs, localGetDoc, localDeleteDoc } from '~/services/local/localDb';
import { Measurement, MeasurementInput } from '~/types/measurement';

function userMeasurementsPath(userId: string, aquariumId: string): string {
  return `users/${userId}/aquariums/${aquariumId}/measurements`;
}

export async function createMeasurement(
  userId: string,
  data: MeasurementInput
): Promise<Measurement> {
  const now = new Date().toISOString();
  const measuredAt = data.measuredAt ? data.measuredAt.toISOString() : now;

  const id = await localAddDoc(userMeasurementsPath(userId, data.aquariumId), {
    aquariumId: data.aquariumId,
    temperature: data.temperature,
    ph: data.ph,
    ammonia: data.ammonia,
    nitrite: data.nitrite,
    nitrate: data.nitrate,
    kh: data.kh,
    gh: data.gh,
    tds: data.tds,
    notes: data.notes,
    measuredAt,
    createdAt: now,
  });

  return {
    id,
    ...data,
    measuredAt: new Date(measuredAt),
    createdAt: new Date(),
  };
}

export async function getMeasurements(
  userId: string,
  aquariumId: string,
  maxLimit?: number
): Promise<Measurement[]> {
  const docs = await localGetDocs(userMeasurementsPath(userId, aquariumId));

  const measurements = docs
    .map((doc) => ({
      id: doc.id,
      aquariumId: doc.aquariumId as string,
      temperature: doc.temperature as number | undefined,
      ph: doc.ph as number | undefined,
      ammonia: doc.ammonia as number | undefined,
      nitrite: doc.nitrite as number | undefined,
      nitrate: doc.nitrate as number | undefined,
      kh: doc.kh as number | undefined,
      gh: doc.gh as number | undefined,
      tds: doc.tds as number | undefined,
      notes: doc.notes as string | undefined,
      measuredAt: new Date(doc.measuredAt as string),
      createdAt: new Date(doc.createdAt as string),
    }))
    .sort((a, b) => b.measuredAt.getTime() - a.measuredAt.getTime());

  return maxLimit ? measurements.slice(0, maxLimit) : measurements;
}

export async function getMeasurement(
  userId: string,
  aquariumId: string,
  measurementId: string
): Promise<Measurement | null> {
  const doc = await localGetDoc(userMeasurementsPath(userId, aquariumId), measurementId);

  if (!doc) return null;

  return {
    id: doc.id as string,
    aquariumId: doc.aquariumId as string,
    temperature: doc.temperature as number | undefined,
    ph: doc.ph as number | undefined,
    ammonia: doc.ammonia as number | undefined,
    nitrite: doc.nitrite as number | undefined,
    nitrate: doc.nitrate as number | undefined,
    kh: doc.kh as number | undefined,
    gh: doc.gh as number | undefined,
    tds: doc.tds as number | undefined,
    notes: doc.notes as string | undefined,
    measuredAt: new Date(doc.measuredAt as string),
    createdAt: new Date(doc.createdAt as string),
  };
}

export async function deleteMeasurement(
  userId: string,
  aquariumId: string,
  measurementId: string
): Promise<void> {
  await localDeleteDoc(userMeasurementsPath(userId, aquariumId), measurementId);
}
