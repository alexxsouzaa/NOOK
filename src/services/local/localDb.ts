import AsyncStorage from '@react-native-async-storage/async-storage';

const DB_KEY = '@aquamonitor:db';

export interface LocalDoc {
  id: string;
  data: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

interface LocalCollection {
  [docId: string]: LocalDoc;
}

interface LocalDB {
  [collectionPath: string]: LocalCollection;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}

async function getDB(): Promise<LocalDB> {
  const raw = await AsyncStorage.getItem(DB_KEY);
  return raw ? JSON.parse(raw) : {};
}

async function saveDB(db: LocalDB): Promise<void> {
  await AsyncStorage.setItem(DB_KEY, JSON.stringify(db));
}

function buildPath(...segments: string[]): string {
  return segments.join('/');
}

export async function localAddDoc(
  collectionPath: string,
  data: Record<string, unknown>
): Promise<string> {
  const db = await getDB();
  const id = generateId();
  const now = new Date().toISOString();

  if (!db[collectionPath]) db[collectionPath] = {};

  db[collectionPath][id] = {
    id,
    data,
    createdAt: now,
    updatedAt: now,
  };

  await saveDB(db);
  return id;
}

export async function localGetDocs(
  collectionPath: string
): Promise<{ id: string; [key: string]: unknown }[]> {
  const db = await getDB();
  const collection = db[collectionPath] || {};

  return Object.values(collection).map((doc) => ({
    id: doc.id,
    ...doc.data,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }));
}

export async function localGetDoc(
  collectionPath: string,
  docId: string
): Promise<Record<string, unknown> | null> {
  const db = await getDB();
  const collection = db[collectionPath] || {};
  const doc = collection[docId];

  if (!doc) return null;

  return {
    id: doc.id,
    ...doc.data,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function localUpdateDoc(
  collectionPath: string,
  docId: string,
  data: Record<string, unknown>
): Promise<void> {
  const db = await getDB();
  const collection = db[collectionPath] || {};
  const doc = collection[docId];

  if (!doc) throw new Error('Document not found');

  doc.data = { ...doc.data, ...data };
  doc.updatedAt = new Date().toISOString();

  await saveDB(db);
}

export async function localDeleteDoc(collectionPath: string, docId: string): Promise<void> {
  const db = await getDB();
  const collection = db[collectionPath] || {};

  delete collection[docId];
  await saveDB(db);
}

export { buildPath };
