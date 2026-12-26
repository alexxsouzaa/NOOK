import {
  localAddDoc,
  localGetDocs,
  localGetDoc,
  localUpdateDoc,
  localDeleteDoc,
} from '~/services/local/localDb';
import { Livestock, LivestockInput } from '~/types/livestock';

function userLivestockPath(userId: string, aquariumId: string): string {
  return `users/${userId}/aquariums/${aquariumId}/livestock`;
}

function mapLivestock(doc: Record<string, unknown>): Livestock {
  return {
    id: doc.id as string,
    aquariumId: doc.aquariumId as string,
    name: doc.name as string,
    species: doc.species as string | undefined,
    commonName: doc.commonName as string | undefined,
    quantity: doc.quantity as number,
    addedAt: new Date(doc.addedAt as string),
    notes: doc.notes as string | undefined,
    createdAt: new Date(doc.createdAt as string),
    updatedAt: new Date(doc.updatedAt as string),
  };
}

export async function getLivestock(userId: string, aquariumId: string): Promise<Livestock[]> {
  const docs = await localGetDocs(userLivestockPath(userId, aquariumId));
  return docs.map(mapLivestock).sort((a, b) => a.addedAt.getTime() - b.addedAt.getTime());
}

export async function getLivestockItem(
  userId: string,
  aquariumId: string,
  livestockId: string
): Promise<Livestock | null> {
  const doc = await localGetDoc(userLivestockPath(userId, aquariumId), livestockId);
  if (!doc) return null;
  return mapLivestock(doc);
}

export async function createLivestock(userId: string, data: LivestockInput): Promise<Livestock> {
  const now = new Date().toISOString();
  const addedAt = data.addedAt ? data.addedAt.toISOString() : now;

  const id = await localAddDoc(userLivestockPath(userId, data.aquariumId), {
    aquariumId: data.aquariumId,
    name: data.name,
    species: data.species,
    commonName: data.commonName,
    quantity: data.quantity,
    addedAt,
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

export async function updateLivestock(
  userId: string,
  aquariumId: string,
  livestockId: string,
  data: Partial<LivestockInput>
): Promise<void> {
  const patch: Record<string, unknown> = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  if (data.addedAt) patch.addedAt = data.addedAt.toISOString();
  await localUpdateDoc(userLivestockPath(userId, aquariumId), livestockId, patch);
}

export async function deleteLivestock(
  userId: string,
  aquariumId: string,
  livestockId: string
): Promise<void> {
  await localDeleteDoc(userLivestockPath(userId, aquariumId), livestockId);
}
