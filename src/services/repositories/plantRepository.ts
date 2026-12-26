import {
  localAddDoc,
  localGetDocs,
  localGetDoc,
  localUpdateDoc,
  localDeleteDoc,
} from '~/services/local/localDb';
import { Plant, PlantInput } from '~/types/plant';

function userPlantsPath(userId: string, aquariumId: string): string {
  return `users/${userId}/aquariums/${aquariumId}/plants`;
}

function mapPlant(doc: Record<string, unknown>): Plant {
  return {
    id: doc.id as string,
    aquariumId: doc.aquariumId as string,
    name: doc.name as string,
    species: doc.species as string | undefined,
    commonName: doc.commonName as string | undefined,
    quantity: doc.quantity as number,
    addedAt: new Date(doc.addedAt as string),
    location: doc.location as string | undefined,
    notes: doc.notes as string | undefined,
    createdAt: new Date(doc.createdAt as string),
    updatedAt: new Date(doc.updatedAt as string),
  };
}

export async function getPlants(userId: string, aquariumId: string): Promise<Plant[]> {
  const docs = await localGetDocs(userPlantsPath(userId, aquariumId));
  return docs.map(mapPlant).sort((a, b) => a.addedAt.getTime() - b.addedAt.getTime());
}

export async function getPlant(
  userId: string,
  aquariumId: string,
  plantId: string
): Promise<Plant | null> {
  const doc = await localGetDoc(userPlantsPath(userId, aquariumId), plantId);
  if (!doc) return null;
  return mapPlant(doc);
}

export async function createPlant(userId: string, data: PlantInput): Promise<Plant> {
  const now = new Date().toISOString();
  const addedAt = data.addedAt ? data.addedAt.toISOString() : now;

  const id = await localAddDoc(userPlantsPath(userId, data.aquariumId), {
    aquariumId: data.aquariumId,
    name: data.name,
    species: data.species,
    commonName: data.commonName,
    quantity: data.quantity,
    addedAt,
    location: data.location,
    notes: data.notes,
    createdAt: now,
    updatedAt: now,
  });

  return {
    id,
    ...data,
    addedAt: new Date(addedAt),
    createdAt: new Date(now),
    updatedAt: new Date(now),
  };
}

export async function updatePlant(
  userId: string,
  aquariumId: string,
  plantId: string,
  data: Partial<PlantInput>
): Promise<void> {
  const patch: Record<string, unknown> = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  if (data.addedAt) patch.addedAt = data.addedAt.toISOString();
  await localUpdateDoc(userPlantsPath(userId, aquariumId), plantId, patch);
}

export async function deletePlant(
  userId: string,
  aquariumId: string,
  plantId: string
): Promise<void> {
  await localDeleteDoc(userPlantsPath(userId, aquariumId), plantId);
}
