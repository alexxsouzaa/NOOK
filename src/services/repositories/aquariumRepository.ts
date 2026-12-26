import {
  localAddDoc,
  localGetDocs,
  localGetDoc,
  localUpdateDoc,
  localDeleteDoc,
} from '~/services/local/localDb';
import { Aquarium, AquariumInput } from '~/types/aquarium';

function userAquariumsPath(userId: string): string {
  return `users/${userId}/aquariums`;
}

export async function createAquarium(userId: string, data: AquariumInput): Promise<Aquarium> {
  const now = new Date().toISOString();
  const id = await localAddDoc(userAquariumsPath(userId), {
    ...data,
    createdAt: now,
    updatedAt: now,
  });

  return {
    id,
    ...data,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export async function getAquariums(userId: string): Promise<Aquarium[]> {
  const docs = await localGetDocs(userAquariumsPath(userId));

  return docs
    .map((doc) => ({
      id: doc.id,
      name: doc.name as string,
      volume: doc.volume as number,
      usableVolume: doc.usableVolume as number | undefined,
      photo: doc.photo as string | undefined,
      dimensions: doc.dimensions as Aquarium['dimensions'],
      type: doc.type as Aquarium['type'],
      setupDate: doc.setupDate ? new Date(doc.setupDate as string) : undefined,
      substrate: doc.substrate as string | undefined,
      filtration: doc.filtration as string | undefined,
      lighting: doc.lighting as string | undefined,
      co2: doc.co2 as boolean | undefined,
      heater: doc.heater as boolean | undefined,
      fauna: doc.fauna as Aquarium['fauna'],
      flora: doc.flora as Aquarium['flora'],
      temperatureTarget: doc.temperatureTarget as number | undefined,
      phTarget: doc.phTarget as number | undefined,
      khTarget: doc.khTarget as number | undefined,
      ghTarget: doc.ghTarget as number | undefined,
      createdAt: new Date(doc.createdAt as string),
      updatedAt: new Date(doc.updatedAt as string),
    }))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function getAquarium(userId: string, aquariumId: string): Promise<Aquarium | null> {
  const doc = await localGetDoc(userAquariumsPath(userId), aquariumId);

  if (!doc) return null;

  return {
    id: doc.id as string,
    name: doc.name as string,
    volume: doc.volume as number,
    usableVolume: doc.usableVolume as number | undefined,
    photo: doc.photo as string | undefined,
    dimensions: doc.dimensions as Aquarium['dimensions'],
    type: doc.type as Aquarium['type'],
    setupDate: doc.setupDate ? new Date(doc.setupDate as string) : undefined,
    substrate: doc.substrate as string | undefined,
    filtration: doc.filtration as string | undefined,
    lighting: doc.lighting as string | undefined,
    co2: doc.co2 as boolean | undefined,
    heater: doc.heater as boolean | undefined,
    fauna: doc.fauna as Aquarium['fauna'],
    flora: doc.flora as Aquarium['flora'],
    temperatureTarget: doc.temperatureTarget as number | undefined,
    phTarget: doc.phTarget as number | undefined,
    khTarget: doc.khTarget as number | undefined,
    ghTarget: doc.ghTarget as number | undefined,
    createdAt: new Date(doc.createdAt as string),
    updatedAt: new Date(doc.updatedAt as string),
  };
}

export async function updateAquarium(
  userId: string,
  aquariumId: string,
  data: Partial<AquariumInput>
): Promise<void> {
  await localUpdateDoc(userAquariumsPath(userId), aquariumId, data as Record<string, unknown>);
}

export async function deleteAquarium(userId: string, aquariumId: string): Promise<void> {
  await localDeleteDoc(userAquariumsPath(userId), aquariumId);
}
