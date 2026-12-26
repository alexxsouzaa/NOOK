import {
  localAddDoc,
  localGetDocs,
  localGetDoc,
  localUpdateDoc,
  localDeleteDoc,
} from '~/services/local/localDb';
import { Maintenance, MaintenanceInput } from '~/types/maintenance';

function userMaintenancePath(userId: string, aquariumId: string): string {
  return `users/${userId}/aquariums/${aquariumId}/maintenance`;
}

function mapMaintenance(doc: Record<string, unknown>): Maintenance {
  return {
    id: doc.id as string,
    aquariumId: doc.aquariumId as string,
    title: doc.title as string,
    description: doc.description as string | undefined,
    type: doc.type as Maintenance['type'],
    scheduledAt: doc.scheduledAt ? new Date(doc.scheduledAt as string) : undefined,
    completedAt: doc.completedAt ? new Date(doc.completedAt as string) : undefined,
    isCompleted: doc.isCompleted as boolean,
    createdAt: new Date(doc.createdAt as string),
    updatedAt: new Date(doc.updatedAt as string),
  };
}

export async function getMaintenance(userId: string, aquariumId: string): Promise<Maintenance[]> {
  const docs = await localGetDocs(userMaintenancePath(userId, aquariumId));
  return docs.map(mapMaintenance).sort((a, b) => {
    const aTime = a.scheduledAt?.getTime() ?? 0;
    const bTime = b.scheduledAt?.getTime() ?? 0;
    return bTime - aTime;
  });
}

export async function getMaintenanceItem(
  userId: string,
  aquariumId: string,
  maintenanceId: string
): Promise<Maintenance | null> {
  const doc = await localGetDoc(userMaintenancePath(userId, aquariumId), maintenanceId);
  if (!doc) return null;
  return mapMaintenance(doc);
}

export async function createMaintenance(
  userId: string,
  data: MaintenanceInput
): Promise<Maintenance> {
  const now = new Date().toISOString();
  const id = await localAddDoc(userMaintenancePath(userId, data.aquariumId), {
    aquariumId: data.aquariumId,
    title: data.title,
    description: data.description,
    type: data.type,
    scheduledAt: data.scheduledAt ? data.scheduledAt.toISOString() : undefined,
    completedAt: data.completedAt ? data.completedAt.toISOString() : undefined,
    isCompleted: data.isCompleted ?? false,
    createdAt: now,
    updatedAt: now,
  });

  return {
    id,
    aquariumId: data.aquariumId,
    title: data.title,
    description: data.description,
    type: data.type,
    scheduledAt: data.scheduledAt,
    completedAt: data.completedAt,
    isCompleted: data.isCompleted ?? false,
    createdAt: new Date(now),
    updatedAt: new Date(now),
  };
}

export async function updateMaintenance(
  userId: string,
  aquariumId: string,
  maintenanceId: string,
  data: Partial<MaintenanceInput>
): Promise<void> {
  const patch: Record<string, unknown> = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  if (data.scheduledAt) patch.scheduledAt = data.scheduledAt.toISOString();
  if (data.completedAt) patch.completedAt = data.completedAt.toISOString();
  await localUpdateDoc(userMaintenancePath(userId, aquariumId), maintenanceId, patch);
}

export async function deleteMaintenance(
  userId: string,
  aquariumId: string,
  maintenanceId: string
): Promise<void> {
  await localDeleteDoc(userMaintenancePath(userId, aquariumId), maintenanceId);
}
