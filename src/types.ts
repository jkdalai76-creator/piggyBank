export type Theme = 'light' | 'dark';
export type Currency = 'INR' | 'USD';
export type Accent = 'forest' | 'sky' | 'gold' | 'rose';

export type ScreenId =
  | 'overview'
  | 'stocks'
  | 'funds'
  | 'realestate'
  | 'insurance'
  | 'cash'
  | 'crypto'
  | 'gold'
  | 'concierge';

export type CategoryId =
  | 'stocks'
  | 'funds'
  | 'realestate'
  | 'insurance'
  | 'cash'
  | 'crypto'
  | 'gold';

export interface Category {
  id: CategoryId;
  label: string;
  color: string;
  screen: ScreenId;
}

/** A user-entered holding. Values are stored in INR. */
export interface Holding {
  id: string;
  name: string;
  cat: CategoryId;
  val: number;
  addedAt: number;
}

export type ActivityKind = 'add' | 'edit' | 'del';

export interface ActivityEvent {
  id: string;
  kind: ActivityKind;
  title: string;
  sub: string;
  raw: number;
  at: number;
}

/** One recorded portfolio snapshot (per day, per account). */
export interface Snapshot {
  date: string; // YYYY-MM-DD
  total: number;
  byCat: Partial<Record<CategoryId, number>>;
}

export type ChatRole = 'bot' | 'user';
export interface ChatMessage {
  role: ChatRole;
  text: string;
}

export type DashLayout = 'command' | 'focus' | 'columns';
export type RangeKey = '1M' | '3M' | '6M' | '1Y' | 'ALL';

/** A browser-local account (public part; the hash stays in lib/auth). */
export interface SessionUser {
  id: string;
  name: string;
  email: string;
}
