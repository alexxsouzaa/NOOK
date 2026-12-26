import {
  localAddDoc,
  localGetDocs,
  localGetDoc,
  localUpdateDoc,
  localDeleteDoc,
} from '~/services/local/localDb';
import {
  Routine,
  RoutineInput,
  RoutineStatus,
  RoutineType,
  RoutineFrequency,
} from '~/types/rotina';

function userRotinasPath(userId: string): string {
  return `users/${userId}/rotinas`;
}

function mapRoutine(doc: Record<string, unknown>): Routine {
  return {
    id: doc.id as string,
    aquariumId: doc.aquariumId as string,
    type: doc.type as RoutineType,
    customTypeName: doc.customTypeName as string | undefined,
    frequency: doc.frequency as RoutineFrequency,
    frequencyDays: doc.frequencyDays as number | undefined,
    nextDate: doc.nextDate as string,
    startDate: doc.startDate as string | undefined,
    status: doc.status as RoutineStatus,
    createdAt: doc.createdAt as string,
    updatedAt: doc.updatedAt as string,
  };
}

export async function getRotinas(userId: string): Promise<Routine[]> {
  const docs = await localGetDocs(userRotinasPath(userId));
  return docs.map(mapRoutine).sort((a, b) => (a.nextDate < b.nextDate ? -1 : 1));
}

export async function getRotina(userId: string, rotinaId: string): Promise<Routine | null> {
  const doc = await localGetDoc(userRotinasPath(userId), rotinaId);
  if (!doc) return null;
  return mapRoutine(doc);
}

export async function createRotina(userId: string, data: RoutineInput): Promise<Routine> {
  const now = new Date().toISOString();
  const id = await localAddDoc(userRotinasPath(userId), {
    ...data,
    createdAt: now,
    updatedAt: now,
  });
  return { id, ...data, createdAt: now, updatedAt: now };
}

export async function updateRotina(
  userId: string,
  rotinaId: string,
  data: RoutineInput
): Promise<void> {
  await localUpdateDoc(userRotinasPath(userId), rotinaId, {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

export async function updateRoutineStatus(
  userId: string,
  rotinaId: string,
  status: RoutineStatus
): Promise<void> {
  await localUpdateDoc(userRotinasPath(userId), rotinaId, {
    status,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteRotina(userId: string, rotinaId: string): Promise<void> {
  await localDeleteDoc(userRotinasPath(userId), rotinaId);
}
