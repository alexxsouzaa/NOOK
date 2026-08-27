import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_KEY = '@aquamonitor:users';
const SESSION_KEY = '@aquamonitor:session';

export interface LocalUser {
  uid: string;
  email: string;
  password: string;
  displayName?: string;
  createdAt: string;
}

async function getUsers(): Promise<Record<string, LocalUser>> {
  const raw = await AsyncStorage.getItem(USERS_KEY);
  return raw ? JSON.parse(raw) : {};
}

async function saveUsers(users: Record<string, LocalUser>): Promise<void> {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}

/**
 * Seeds a test "admin" account (email/password) for development/testing only.
 * Idempotent: does nothing if the email already exists, and does NOT set the
 * active session, so it never logs the user in or overwrites the current one.
 */
export async function localSeedAdminUser(): Promise<void> {
  const email = 'admin@aquamonitor.app';
  const users = await getUsers();
  const exists = Object.values(users).some((u) => u.email === email);
  if (exists) return;

  const admin: LocalUser = {
    uid: generateId(),
    email,
    password: 'admin123',
    displayName: 'Admin',
    createdAt: new Date().toISOString(),
  };

  users[admin.uid] = admin;
  await saveUsers(users);
}

export async function localSignUp(email: string, password: string): Promise<LocalUser> {
  const users = await getUsers();

  const existing = Object.values(users).find((u) => u.email === email);
  if (existing) {
    throw new Error('auth/email-already-in-use');
  }

  const user: LocalUser = {
    uid: generateId(),
    email,
    password,
    createdAt: new Date().toISOString(),
  };

  users[user.uid] = user;
  await saveUsers(users);
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ uid: user.uid }));

  return user;
}

export async function localSignIn(email: string, password: string): Promise<LocalUser> {
  const users = await getUsers();
  const user = Object.values(users).find((u) => u.email === email);

  if (!user) throw new Error('auth/user-not-found');
  if (user.password !== password) throw new Error('auth/wrong-password');

  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ uid: user.uid }));
  return user;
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
  return users[uid] || null;
}

export function onLocalAuthStateChanged(callback: (user: LocalUser | null) => void): () => void {
  localGetCurrentUser().then(callback);

  const interval = setInterval(async () => {
    const user = await localGetCurrentUser();
    callback(user);
  }, 1000);

  return () => clearInterval(interval);
}
