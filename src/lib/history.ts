// Portfolio history built from real daily snapshots recorded as the user
// uses the app — no synthetic data. The chart and range stats grow honestly
// from the day an account first has holdings.
import type { CategoryId, RangeKey, Snapshot } from '../types';

export interface SeriesPoint {
  v: number;
  d: Date;
}

export const todayKey = (): string => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
};

const RANGE_DAYS: Record<RangeKey, number> = {
  '1M': 30,
  '3M': 91,
  '6M': 182,
  '1Y': 365,
  ALL: Number.POSITIVE_INFINITY,
};

export const rangeLabels: Record<RangeKey, string> = {
  '1M': 'month',
  '3M': 'quarter',
  '6M': 'six months',
  '1Y': 'year',
  ALL: 'all time',
};

function parseDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Snapshot totals inside the range, oldest first. */
export function seriesFor(snapshots: Snapshot[], range: RangeKey): SeriesPoint[] {
  const days = RANGE_DAYS[range];
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return snapshots
    .filter((s) => range === 'ALL' || parseDate(s.date).getTime() >= cutoff)
    .map((s) => ({ v: s.total, d: parseDate(s.date) }));
}

/** Absolute + percentage change over the range; null when history is too short. */
export function rangeStats(
  snapshots: Snapshot[],
  range: RangeKey,
): { abs: number; pct: number } | null {
  const pts = seriesFor(snapshots, range);
  if (pts.length < 2) return null;
  const f = pts[0].v;
  const l = pts[pts.length - 1].v;
  if (f === 0) return null;
  return { abs: l - f, pct: ((l - f) / f) * 100 };
}

/** Per-category value series (last `limit` snapshots) for sparklines. */
export function catSeries(
  snapshots: Snapshot[],
  cat: CategoryId,
  limit = 30,
): number[] {
  return snapshots.slice(-limit).map((s) => s.byCat[cat] ?? 0);
}
