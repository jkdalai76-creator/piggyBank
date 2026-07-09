import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { cats, R } from '../data/portfolio';
import { fmt as fmtRaw } from '../lib/format';
import { askKiki, summaryText } from '../lib/concierge';
import { getSession, signOut as authSignOut } from '../lib/auth';
import { todayKey } from '../lib/history';
import type {
  Accent,
  ActivityEvent,
  CategoryId,
  ChatMessage,
  Currency,
  DashLayout,
  Holding,
  RangeKey,
  ScreenId,
  SessionUser,
  Snapshot,
  Theme,
} from '../types';

// ---- localStorage helpers ----
const LS = {
  theme: 'pb.theme',
  currency: 'pb.currency',
  accent: 'pb.accent',
  holdings: (uid: string) => `pb.u.${uid}.holdings`,
  activity: (uid: string) => `pb.u.${uid}.activity`,
  snapshots: (uid: string) => `pb.u.${uid}.snapshots`,
  apiKey: (uid: string) => `pb.u.${uid}.apikey`,
};

function loadLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveLS(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota exceeded — keep in-memory state
  }
}

const newId = () => 'h_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export interface AppStore {
  // session
  user: SessionUser | null;
  setUser: (u: SessionUser | null) => void;
  signOut: () => void;
  // appearance
  theme: Theme;
  currency: Currency;
  accent: Accent;
  toggleTheme: () => void;
  setCurrency: (c: Currency) => void;
  // navigation
  screen: ScreenId;
  go: (screen: ScreenId) => void;
  // overview controls
  range: RangeKey;
  setRange: (r: RangeKey) => void;
  dashLayout: DashLayout;
  setDashLayout: (l: DashLayout) => void;
  // command palette
  paletteOpen: boolean;
  paletteQuery: string;
  openPalette: () => void;
  closePalette: () => void;
  setPaletteQuery: (q: string) => void;
  // add/edit-holding modal
  addOpen: boolean;
  editingId: string | null;
  formName: string;
  formCat: CategoryId;
  formValue: string;
  openAdd: (cat?: CategoryId) => void;
  openEdit: (h: Holding) => void;
  closeAdd: () => void;
  setFormName: (v: string) => void;
  setFormCat: (c: CategoryId) => void;
  setFormValue: (v: string) => void;
  submitAdd: () => void;
  removeHolding: (id: string) => void;
  // data
  holdings: Holding[];
  activity: ActivityEvent[];
  snapshots: Snapshot[];
  catList: (id: CategoryId) => Holding[];
  catTotal: (id: CategoryId) => number;
  grandTotal: () => number;
  fmt: (inr: number, opt?: { exact?: boolean }) => string;
  // concierge
  messages: ChatMessage[];
  draft: string;
  thinking: boolean;
  setDraft: (v: string) => void;
  sendChat: (text?: string) => void;
  apiKey: string | null;
  setApiKey: (k: string | null) => void;
}

const Ctx = createContext<AppStore | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<SessionUser | null>(() => getSession());

  const [theme, setTheme] = useState<Theme>(() => loadLS(LS.theme, 'light'));
  const [currency, setCurrencyState] = useState<Currency>(() => loadLS(LS.currency, 'INR'));
  const [accent] = useState<Accent>(() => loadLS(LS.accent, 'forest'));

  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [apiKey, setApiKeyState] = useState<string | null>(null);

  const [screen, setScreen] = useState<ScreenId>('overview');
  const [range, setRange] = useState<RangeKey>('1Y');
  const [dashLayout, setDashLayout] = useState<DashLayout>('command');

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');

  const [addOpen, setAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formCat, setFormCat] = useState<CategoryId>('stocks');
  const [formValue, setFormValue] = useState('');

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(false);

  // ---- load per-account data on login / account switch ----
  useEffect(() => {
    if (!user) {
      setHoldings([]);
      setActivity([]);
      setSnapshots([]);
      setApiKeyState(null);
      setMessages([]);
      setScreen('overview');
      return;
    }
    setHoldings(loadLS(LS.holdings(user.id), []));
    setActivity(loadLS(LS.activity(user.id), []));
    setSnapshots(loadLS(LS.snapshots(user.id), []));
    setApiKeyState(loadLS<string | null>(LS.apiKey(user.id), null));
    setScreen('overview');
  }, [user]);

  // ---- persistence ----
  useEffect(() => saveLS(LS.theme, theme), [theme]);
  useEffect(() => saveLS(LS.currency, currency), [currency]);
  useEffect(() => {
    if (user) saveLS(LS.holdings(user.id), holdings);
  }, [user, holdings]);
  useEffect(() => {
    if (user) saveLS(LS.activity(user.id), activity);
  }, [user, activity]);
  useEffect(() => {
    if (user) saveLS(LS.snapshots(user.id), snapshots);
  }, [user, snapshots]);

  // ---- derived ----
  const catList = useCallback(
    (id: CategoryId): Holding[] => holdings.filter((h) => h.cat === id),
    [holdings],
  );
  const catTotal = useCallback(
    (id: CategoryId): number => catList(id).reduce((a, h) => a + h.val, 0),
    [catList],
  );
  const grandTotal = useCallback(
    (): number => holdings.reduce((a, h) => a + h.val, 0),
    [holdings],
  );
  const fmt = useCallback(
    (inr: number, opt?: { exact?: boolean }) => fmtRaw(inr, currency, opt),
    [currency],
  );

  // ---- daily snapshot: record today's totals whenever holdings change ----
  useEffect(() => {
    if (!user || holdings.length === 0) return;
    const total = holdings.reduce((a, h) => a + h.val, 0);
    const byCat: Snapshot['byCat'] = {};
    for (const c of cats) {
      const v = holdings.filter((h) => h.cat === c.id).reduce((a, h) => a + h.val, 0);
      if (v > 0) byCat[c.id] = v;
    }
    const date = todayKey();
    setSnapshots((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.date === date && last.total === total) return prev;
      const next = prev.filter((s) => s.date !== date);
      next.push({ date, total, byCat });
      next.sort((a, b) => (a.date < b.date ? -1 : 1));
      return next;
    });
  }, [user, holdings]);

  // ---- session actions ----
  const setUser = useCallback((u: SessionUser | null) => setUserState(u), []);
  const signOut = useCallback(() => {
    authSignOut();
    setUserState(null);
  }, []);

  // ---- actions ----
  const go = useCallback((next: ScreenId) => {
    setScreen(next);
    setPaletteOpen(false);
    const el = document.getElementById('pb-scroll');
    if (el) el.scrollTop = 0;
  }, []);

  const setCurrency = useCallback((c: Currency) => setCurrencyState(c), []);
  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);

  const openPalette = useCallback(() => {
    setPaletteOpen(true);
    setPaletteQuery('');
  }, []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  const openAdd = useCallback((cat?: CategoryId) => {
    setEditingId(null);
    setFormName('');
    setFormValue('');
    if (cat) setFormCat(cat);
    setAddOpen(true);
  }, []);

  const openEdit = useCallback(
    (h: Holding) => {
      setEditingId(h.id);
      setFormName(h.name);
      setFormCat(h.cat);
      const v = currency === 'USD' ? h.val / R : h.val;
      setFormValue(String(Math.round(v * 100) / 100));
      setAddOpen(true);
    },
    [currency],
  );

  const closeAdd = useCallback(() => {
    setAddOpen(false);
    setEditingId(null);
  }, []);

  const pushActivity = useCallback((ev: Omit<ActivityEvent, 'id' | 'at'>) => {
    setActivity((prev) =>
      [{ ...ev, id: newId(), at: Date.now() }, ...prev].slice(0, 20),
    );
  }, []);

  const submitAdd = useCallback(() => {
    const val = parseFloat((formValue || '').replace(/[^0-9.]/g, '')) || 0;
    const name = formName.trim();
    if (!val || !name) {
      setAddOpen(false);
      setEditingId(null);
      return;
    }
    const inr = currency === 'USD' ? val * R : val;
    const catLabel = cats.find((c) => c.id === formCat)!;

    if (editingId) {
      setHoldings((prev) =>
        prev.map((h) => (h.id === editingId ? { ...h, name, cat: formCat, val: inr } : h)),
      );
      pushActivity({ kind: 'edit', title: `Updated ${name}`, sub: catLabel.label, raw: inr });
    } else {
      setHoldings((prev) => [
        ...prev,
        { id: newId(), name, cat: formCat, val: inr, addedAt: Date.now() },
      ]);
      pushActivity({ kind: 'add', title: `Added ${name}`, sub: catLabel.label, raw: inr });
    }
    setAddOpen(false);
    setEditingId(null);
    setFormName('');
    setFormValue('');
    setScreen(catLabel.screen);
  }, [formValue, formName, formCat, currency, editingId, pushActivity]);

  const removeHolding = useCallback(
    (id: string) => {
      const h = holdings.find((x) => x.id === id);
      if (!h) return;
      if (!window.confirm(`Remove “${h.name}” from your portfolio?`)) return;
      setHoldings((prev) => prev.filter((x) => x.id !== id));
      pushActivity({
        kind: 'del',
        title: `Removed ${h.name}`,
        sub: cats.find((c) => c.id === h.cat)?.label ?? '',
        raw: h.val,
      });
      // drop any stored photo for this holding
      if (user) {
        try {
          localStorage.removeItem(`pb.u.${user.id}.photo.${id}`);
        } catch {
          // ignore
        }
      }
    },
    [holdings, pushActivity, user],
  );

  const setApiKey = useCallback(
    (k: string | null) => {
      setApiKeyState(k);
      if (user) {
        if (k) saveLS(LS.apiKey(user.id), k);
        else localStorage.removeItem(LS.apiKey(user.id));
      }
    },
    [user],
  );

  // ---- concierge ----
  const ctxRef = useRef({ user, holdings, snapshots, grandTotal, catTotal, fmt, apiKey });
  ctxRef.current = { user, holdings, snapshots, grandTotal, catTotal, fmt, apiKey };

  const buildCtx = useCallback(() => {
    const c = ctxRef.current;
    return {
      userName: c.user?.name ?? 'there',
      holdings: c.holdings,
      snapshots: c.snapshots,
      grand: c.grandTotal(),
      catTotal: c.catTotal,
      fmt: c.fmt,
    };
  }, []);

  const sendChat = useCallback(
    (text?: string) => {
      const q = (text ?? draft).trim();
      if (!q) return;
      setMessages((m) => [...m, { role: 'user', text: q }]);
      setDraft('');
      setThinking(true);
      const started = Date.now();
      askKiki(q, buildCtx(), ctxRef.current.apiKey).then((reply) => {
        const wait = Math.max(0, 650 - (Date.now() - started));
        window.setTimeout(() => {
          setMessages((m) => [...m, { role: 'bot', text: reply }]);
          setThinking(false);
        }, wait);
      });
    },
    [draft, buildCtx],
  );

  // seed / reseed the opening message when the account (or its data) first loads
  const seededFor = useRef<string | null>(null);
  useEffect(() => {
    if (!user) {
      seededFor.current = null;
      return;
    }
    if (seededFor.current === user.id) return;
    seededFor.current = user.id;
    setMessages([{ role: 'bot', text: summaryText(buildCtx()) }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, holdings]);

  // ---- global keyboard ----
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
        setPaletteQuery('');
      }
      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setAddOpen(false);
        setEditingId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const value = useMemo<AppStore>(
    () => ({
      user,
      setUser,
      signOut,
      theme,
      currency,
      accent,
      toggleTheme,
      setCurrency,
      screen,
      go,
      range,
      setRange,
      dashLayout,
      setDashLayout,
      paletteOpen,
      paletteQuery,
      openPalette,
      closePalette,
      setPaletteQuery,
      addOpen,
      editingId,
      formName,
      formCat,
      formValue,
      openAdd,
      openEdit,
      closeAdd,
      setFormName,
      setFormCat,
      setFormValue,
      submitAdd,
      removeHolding,
      holdings,
      activity,
      snapshots,
      catList,
      catTotal,
      grandTotal,
      fmt,
      messages,
      draft,
      thinking,
      setDraft,
      sendChat,
      apiKey,
      setApiKey,
    }),
    [
      user,
      setUser,
      signOut,
      theme,
      currency,
      accent,
      toggleTheme,
      setCurrency,
      screen,
      go,
      range,
      dashLayout,
      paletteOpen,
      paletteQuery,
      openPalette,
      closePalette,
      addOpen,
      editingId,
      formName,
      formCat,
      formValue,
      openAdd,
      openEdit,
      closeAdd,
      submitAdd,
      removeHolding,
      holdings,
      activity,
      snapshots,
      catList,
      catTotal,
      grandTotal,
      fmt,
      messages,
      draft,
      thinking,
      sendChat,
      apiKey,
      setApiKey,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppStore {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
