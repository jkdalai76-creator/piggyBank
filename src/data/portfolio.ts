// Category definitions and currency constants. All portfolio data is
// user-entered and lives in localStorage (see store/store.tsx) — the app ships
// with no dummy holdings.
import type { Category } from '../types';

/** INR per USD used for currency conversion. */
export const R = 83.4;

export const cats: Category[] = [
  { id: 'stocks', label: 'Stocks', color: '#5E8060', screen: 'stocks' },
  { id: 'funds', label: 'Mutual Funds', color: '#5F97B4', screen: 'funds' },
  { id: 'realestate', label: 'Real Estate', color: '#C29A45', screen: 'realestate' },
  { id: 'insurance', label: 'Insurance', color: '#C08472', screen: 'insurance' },
  { id: 'cash', label: 'Cash', color: '#6FA69C', screen: 'cash' },
  { id: 'crypto', label: 'Crypto', color: '#8E7CA8', screen: 'crypto' },
  { id: 'gold', label: 'Gold & Silver', color: '#CBA94E', screen: 'gold' },
];
