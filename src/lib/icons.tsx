// Stroked line icons — the exact path set from the design's `ic()` helper.
import type { CSSProperties } from 'react';

export type IconName =
  | 'grid'
  | 'trend'
  | 'stocks'
  | 'funds'
  | 'home'
  | 'shield'
  | 'insurance'
  | 'health'
  | 'wallet'
  | 'crypto'
  | 'gold'
  | 'spark'
  | 'search'
  | 'sun'
  | 'moon'
  | 'plus'
  | 'chev'
  | 'send'
  | 'pin'
  | 'close'
  | 'pig'
  | 'edit'
  | 'trash'
  | 'logout'
  | 'key';

const PATHS: Record<IconName, string[]> = {
  grid: ['M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z'],
  trend: ['M3 17l6-6 4 4 8-8', 'M17 7h4v4'],
  stocks: ['M3 17l6-6 4 4 8-8', 'M17 7h4v4'],
  funds: ['M3 12a9 9 0 1 0 9-9v9z', 'M12 3v9h9'],
  home: ['M3 11l9-8 9 8', 'M5 10v10h14V10'],
  shield: ['M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z'],
  insurance: ['M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z', 'M9 12l2 2 4-4'],
  health: ['M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z', 'M12 8v6M9 11h6'],
  wallet: ['M3 7a2 2 0 0 1 2-2h12v3', 'M3 7v10a2 2 0 0 0 2 2h15V7z', 'M16 12h.01'],
  crypto: ['M12 2v20M8 5h6a3 3 0 0 1 0 6H8M8 11h7a3 3 0 0 1 0 6H8'],
  gold: [
    'M6 9a4 2.4 0 1 0 8 0 4 2.4 0 1 0-8 0',
    'M6 9v4c0 1.3 1.8 2.4 4 2.4s4-1.1 4-2.4V9',
    'M10 15v3c0 1.3 1.8 2.4 4 2.4s4-1.1 4-2.4v-4',
  ],
  spark: ['M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.5-3.5'],
  sun: [
    'M12 4V2M12 22v-2M4 12H2M22 12h-2M6 6L4.5 4.5M19.5 19.5 18 18M18 6l1.5-1.5M4.5 19.5 6 18',
    'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  ],
  moon: ['M20 14.5A8 8 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5z'],
  plus: ['M12 5v14M5 12h14'],
  chev: ['M9 6l6 6-6 6'],
  send: ['M4 12l16-8-6 16-3-6z', 'M14 14l6-10'],
  pin: ['M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z', 'M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  close: ['M6 6l12 12M18 6L6 18'],
  pig: ['M4 13a6 6 0 0 1 6-6h3l3-2v3a6 6 0 0 1 3 5c0 3.3-3.1 6-7 6s-7-2.7-7-6z', 'M8 12h.01', 'M2.5 11.5 4 12'],
  edit: ['M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z'],
  trash: ['M3 6h18', 'M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2', 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6', 'M10 11v6M14 11v6'],
  logout: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  key: ['M21 2l-2 2', 'M7.5 20.5a5 5 0 1 1 3-9l8.5-8.5 3 3-2 2-2-2-1.5 1.5 2 2-2 2-2-2-2.5 2.5a5 5 0 0 1-4.5 8.5z'],
};

interface IconProps {
  name: IconName;
  size?: number;
  sw?: number;
  style?: CSSProperties;
}

export function Icon({ name, size = 20, sw = 1.7, style }: IconProps) {
  const paths = PATHS[name] || PATHS.grid;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
    >
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
