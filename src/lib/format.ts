import { R } from '../data/portfolio';
import type { Currency } from '../types';

interface FmtOpts {
  exact?: boolean;
}

/**
 * Formats an INR amount for display in the active currency.
 * INR uses Cr/L abbreviations; USD uses M/K. Ported from the design's `fmt`.
 */
export function fmt(inr: number, currency: Currency, opt: FmtOpts = {}): string {
  if (currency === 'USD') {
    const v = inr / R;
    const sym = '$';
    if (Math.abs(v) >= 1e6) return sym + (v / 1e6).toFixed(2) + 'M';
    if (Math.abs(v) >= 1e3 && !opt.exact) return sym + (v / 1e3).toFixed(1) + 'K';
    return sym + Math.round(v).toLocaleString('en-US');
  }
  const sym = '₹';
  if (Math.abs(inr) >= 1e7) return sym + (inr / 1e7).toFixed(2) + ' Cr';
  if (Math.abs(inr) >= 1e5 && !opt.exact) return sym + (inr / 1e5).toFixed(2) + ' L';
  return sym + Math.round(inr).toLocaleString('en-IN');
}

/** A signed percentage string, e.g. "+1.20%". */
export function pct(v: number): string {
  return (v >= 0 ? '+' : '') + v.toFixed(2) + '%';
}

/** A soft tinted background derived from a category color. */
export function tint(color: string): string {
  return `color-mix(in oklab, ${color} 16%, var(--surface))`;
}
