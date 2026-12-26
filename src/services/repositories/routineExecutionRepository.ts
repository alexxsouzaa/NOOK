import { localAddDoc, localGetDocs, localUpdateDoc, localDeleteDoc } from '~/services/local/localDb';
import { RoutineExecution, RoutineExecutionInput, RoutineType } from '~/types/rotina';

function routineExecutionsPath(userId: string): string {
  return `users/${userId}/routineExecutions`;
}

function mapExecution(doc: Record<string, unknown>): RoutineExecution {
  return {
    id: doc.id as string,
    routineId: doc.routineId as string,
    aquariumId: doc.aquariumId as string,
    type: doc.type as RoutineType,
    executedAt: doc.executedAt as string,
    value: doc.value as number | undefined,
    unit: doc.unit as string | undefined,
    notes: doc.notes as string | undefined,
    createdAt: doc.createdAt as string,
    updatedAt: doc.updatedAt as string,
  };
}

/** Todas as execuções de um usuário (ordenadas por data, mais recentes primeiro). */
export async function getRoutineExecutions(userId: string): Promise<RoutineExecution[]> {
  const docs = await localGetDocs(routineExecutionsPath(userId));
  return docs.map(mapExecution).sort((a, b) => (a.executedAt > b.executedAt ? -1 : 1));
}

/** Execuções de uma rotina específica (mais recentes primeiro). */
export async function getExecutionsByRoutine(
  userId: string,
  routineId: string
): Promise<RoutineExecution[]> {
  const all = await getRoutineExecutions(userId);
  return all.filter((e) => e.routineId === routineId);
}

export async function createRoutineExecution(
  userId: string,
  data: RoutineExecutionInput
): Promise<RoutineExecution> {
  const now = new Date().toISOString();
  const id = await localAddDoc(routineExecutionsPath(userId), {
    ...data,
    createdAt: now,
    updatedAt: now,
  });
  return { id, ...data, createdAt: now, updatedAt: now };
}

export async function deleteRoutineExecution(userId: string, executionId: string): Promise<void> {
  await localDeleteDoc(routineExecutionsPath(userId), executionId);
}

export async function updateRoutineExecution(
  userId: string,
  executionId: string,
  data: Partial<RoutineExecutionInput>
): Promise<void> {
  await localUpdateDoc(routineExecutionsPath(userId), executionId, {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}
