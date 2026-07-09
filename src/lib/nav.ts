import type { CSSProperties } from 'react';
import type { IconName } from './icons';
import type { ScreenId } from '../types';

export const iconMap: Record<string, IconName> = {
  overview: 'grid',
  stocks: 'stocks',
  funds: 'funds',
  realestate: 'home',
  insurance: 'shield',
  cash: 'wallet',
  crypto: 'crypto',
  gold: 'gold',
  concierge: 'spark',
};

export const titles: Record<ScreenId, string> = {
  overview: 'Portfolio Overview',
  stocks: 'Stocks',
  funds: 'Mutual Funds',
  realestate: 'Real Estate',
  insurance: 'Insurance',
  cash: 'Cash & Deposits',
  crypto: 'Crypto',
  gold: 'Gold & Silver',
  concierge: 'AI Concierge',
};

export const crumbs: Record<ScreenId, string> = {
  overview: 'Home',
  stocks: 'Assets',
  funds: 'Assets',
  realestate: 'Assets',
  insurance: 'Assets',
  cash: 'Assets',
  crypto: 'Assets',
  gold: 'Assets',
  concierge: 'Advisory',
};

export function navStyle(active: boolean): CSSProperties {
  return {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    padding: '10px 12px',
    borderRadius: 12,
    marginBottom: 2,
    fontSize: 13.5,
    fontWeight: active ? 600 : 500,
    background: active ? 'var(--accent-soft)' : 'transparent',
    color: active ? 'var(--accent-deep)' : 'var(--text-dim)',
    transition: 'background .15s',
  };
}
