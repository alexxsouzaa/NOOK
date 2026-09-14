import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const USERS_KEY = '@aquamonitor:users';
const SESSION_KEY = '@aquamonitor:session';

/** Iteraciones de hash (key stretching) aplicadas sobre SHA-256. */
const HASH_ITERATIONS = 100;

export interface LocalUser {
  uid: string;
  email: string;
  displayName?: string;
  createdAt: string;
}

/** Registro persistido: incluye hash/salt, jamás la contraseña en claro. */
interface StoredUser extends LocalUser {
  passwordHash: string;
  passwordSalt: string;
  /** Solo usuarios migrados desde la v1 (contraseña en claro) pueden tenerlo. */
  password?: string;
}

async function getUsers(): Promise<Record<string, Partial<StoredUser>>> {
  const raw = await AsyncStorage.getItem(USERS_KEY);
  return raw ? (JSON.parse(raw) as Record<string, Partial<StoredUser>>) : {};
}

async function saveUsers(users: Record<string, Partial<StoredUser>>): Promise<void> {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}

async function generateSalt(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(16);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  let data = `${salt}:${password}`;
  for (let i = 0; i < HASH_ITERATIONS; i++) {
    data = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, data);
  }
  return data;
}

function toPublicUser(record: Partial<StoredUser>): LocalUser {
  return {
    uid: record.uid as string,
    email: record.email as string,
    displayName: record.displayName,
    createdAt: record.createdAt as string,
  };
}

async function verifyPassword(record: Partial<StoredUser>, password: string): Promise<boolean> {
  if (record.passwordHash && record.passwordSalt) {
    return (await hashPassword(password, record.passwordSalt)) === record.passwordHash;
  }
  if (typeof record.password === 'string') {
    return record.password === password;
  }
  return false;
}

async function migrateLegacyPassword(record: Partial<StoredUser>, password: string): Promise<void> {
  if (!record.password) return;
  const salt = await generateSalt();
  record.passwordHash = await hashPassword(password, salt);
  record.passwordSalt = salt;
  delete record.password;
}

export async function localSignUp(email: string, password: string): Promise<LocalUser> {
  const users = await getUsers();

  const existing = Object.values(users).find((u) => u.email === email);
  if (existing) {
    throw new Error('auth/email-already-in-use');
  }

  const salt = await generateSalt();
  const uid = generateId();
  const record: StoredUser = {
    uid,
    email,
    createdAt: new Date().toISOString(),
    passwordHash: await hashPassword(password, salt),
    passwordSalt: salt,
  };

  users[uid] = record;
  await saveUsers(users);
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ uid }));

  return toPublicUser(record);
}

export async function localSignIn(email: string, password: string): Promise<LocalUser> {
  const users = await getUsers();
  const user = Object.values(users).find((u) => u.email === email);

  if (!user) throw new Error('auth/user-not-found');
  if (!(await verifyPassword(user, password))) throw new Error('auth/wrong-password');

  if (user.password) {
    await migrateLegacyPassword(user, password);
    await saveUsers(users);
  }

  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ uid: user.uid }));
  return toPublicUser(user);
}

/** Cria uma conta de teste para desenvolvimento, se ainda não existir. */
export async function localEnsureTestUser(): Promise<void> {
  const email = 'teste@aquamonitor.app';
  const password = 'Teste1234!';

  const users = await getUsers();
  const existing = Object.values(users).find((u) => u.email === email);
  if (existing) return;

  const salt = await generateSalt();
  const uid = generateId();
  const record: StoredUser = {
    uid,
    email,
    createdAt: new Date().toISOString(),
    passwordHash: await hashPassword(password, salt),
    passwordSalt: salt,
  };

  users[uid] = record;
  await saveUsers(users);
}

export async function localSignOut(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_KEY);
}

export async function localResetPassword(email: string): Promise<void> {
  const users = await getUsers();
  const user = Object.values(users).find((u) => u.email === email);
  if (!user) throw new Error('auth/user-not-found');
}

export async function localGetCurrentUser(): Promise<LocalUser | null> {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  if (!raw) return null;

  const { uid } = JSON.parse(raw);
  const users = await getUsers();
  const record = users[uid];
  return record ? toPublicUser(record) : null;
}

export function onLocalAuthStateChanged(callback: (user: LocalUser | null) => void): () => void {
  localGetCurrentUser().then(callback);

  const interval = setInterval(async () => {
    const user = await localGetCurrentUser();
    callback(user);
  }, 1000);

  return () => clearInterval(interval);
}
