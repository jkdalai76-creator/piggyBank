// Browser-local accounts. Users are stored in localStorage with salted
// SHA-256 password hashes (via WebCrypto). This is convenience-grade account
// separation on a single device — NOT server-grade security; anyone with
// access to the browser profile can read localStorage. The UI says so.
import type { SessionUser } from '../types';

interface UserRecord {
  id: string;
  name: string;
  email: string;
  salt: string;
  passHash: string;
  createdAt: number;
}

const USERS_KEY = 'pb.users';
const SESSION_KEY = 'pb.session';

function loadUsers(): UserRecord[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as UserRecord[]) : [];
  } catch {
    return [];
  }
}

function saveUsers(users: UserRecord[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function randomHex(bytes: number): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(salt + ':' + password);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

const toPublic = (u: UserRecord): SessionUser => ({ id: u.id, name: u.name, email: u.email });

export async function signUp(
  name: string,
  email: string,
  password: string,
): Promise<SessionUser> {
  const n = name.trim();
  const e = email.trim().toLowerCase();
  if (!n) throw new Error('Please enter your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Error('Please enter a valid email.');
  if (password.length < 6) throw new Error('Password must be at least 6 characters.');

  const users = loadUsers();
  if (users.some((u) => u.email === e)) {
    throw new Error('An account with this email already exists on this browser.');
  }

  const salt = randomHex(16);
  const passHash = await hashPassword(password, salt);
  const user: UserRecord = {
    id: 'u_' + randomHex(8),
    name: n,
    email: e,
    salt,
    passHash,
    createdAt: Date.now(),
  };
  saveUsers([...users, user]);
  setSession(user.id);
  return toPublic(user);
}

export async function signIn(email: string, password: string): Promise<SessionUser> {
  const e = email.trim().toLowerCase();
  const user = loadUsers().find((u) => u.email === e);
  if (!user) throw new Error('No account found with this email on this browser.');
  const hash = await hashPassword(password, user.salt);
  if (hash !== user.passHash) throw new Error('Incorrect password.');
  setSession(user.id);
  return toPublic(user);
}

export function setSession(userId: string): void {
  localStorage.setItem(SESSION_KEY, userId);
}

export function getSession(): SessionUser | null {
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  const user = loadUsers().find((u) => u.id === id);
  return user ? toPublic(user) : null;
}

export function signOut(): void {
  localStorage.removeItem(SESSION_KEY);
}
