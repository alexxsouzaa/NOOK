import { localAddDoc, localGetDocs, localUpdateDoc, localDeleteDoc } from '../local/localDb';
import { Routine, RoutineInput, RoutineStatus } from '../../types/rotina';

function userRotinasPath(userId: string): string {
  return `users/${userId}/rotinas`;
}

const DEFAULT_ROTINAS: RoutineInput[] = [
  {
    name: 'Troca de água',
    aquarium: 'Aquário Nature',
    frequency: '7 dias',
    nextDate: '2026-08-25',
    status: 'pendente',
    type: 'water',
  },
  {
    name: 'Teste de pH',
    aquarium: 'Aquário Nature',
    frequency: '2 dias',
    nextDate: '2026-08-26',
    status: 'pendente',
    type: 'test',
  },
  {
    name: 'Limpeza do vidro',
    aquarium: 'Aquário Nature',
    frequency: '7 dias',
    nextDate: '2026-08-28',
    status: 'pendente',
    type: 'clean',
  },
  {
    name: 'Alimentar peixes',
    aquarium: 'Todos',
    frequency: 'diário',
    nextDate: '2026-08-25',
    status: 'concluida',
    type: 'feed',
  },
  {
    name: 'Fertilizar plantas',
    aquarium: 'Aquário Nature',
    frequency: '3 dias',
    nextDate: '2026-08-27',
    status: 'pendente',
    type: 'fert',
  },
];

function mapRoutine(doc: Record<string, unknown>): Routine {
  return {
    id: doc.id as string,
    name: doc.name as string,
    aquarium: doc.aquarium as string,
    frequency: doc.frequency as string,
    nextDate: doc.nextDate as string,
    status: doc.status as RoutineStatus,
    type: doc.type as Routine['type'],
    createdAt: doc.createdAt as string,
    updatedAt: doc.updatedAt as string,
  };
}

export async function getRotinas(userId: string): Promise<Routine[]> {
  let docs = await localGetDocs(userRotinasPath(userId));

  if (docs.length === 0) {
    const now = new Date().toISOString();
    for (const r of DEFAULT_ROTINAS) {
      await localAddDoc(userRotinasPath(userId), { ...r, createdAt: now, updatedAt: now });
    }
    docs = await localGetDocs(userRotinasPath(userId));
  }

  return docs.map(mapRoutine).sort((a, b) => (a.nextDate < b.nextDate ? -1 : 1));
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
