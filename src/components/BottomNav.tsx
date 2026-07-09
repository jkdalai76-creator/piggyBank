import { Icon } from '../lib/icons';
import { iconMap } from '../lib/nav';
import { useApp } from '../store/store';
import type { ScreenId } from '../types';

const ITEMS: Array<{ id: string; label: string; screen: ScreenId }> = [
  { id: 'overview', label: 'Home', screen: 'overview' },
  { id: 'stocks', label: 'Stocks', screen: 'stocks' },
  { id: 'realestate', label: 'Estate', screen: 'realestate' },
  { id: 'insurance', label: 'Insure', screen: 'insurance' },
  { id: 'concierge', label: 'Kiki', screen: 'concierge' },
];

export function BottomNav() {
  const { screen, go } = useApp();
  return (
    <nav
      id="pb-bottom"
      style={{
        display: 'none',
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 40,
        background: 'color-mix(in oklab, var(--surface) 94%, transparent)',
        backdropFilter: 'blur(14px)',
        borderTop: '1px solid var(--border)',
        padding: '8px 8px calc(8px + env(safe-area-inset-bottom))',
        justifyContent: 'space-around',
      }}
    >
      {ITEMS.map((item) => {
        const active = screen === item.screen;
        return (
          <button
            key={item.id}
            onClick={() => go(item.screen)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              padding: '6px 10px',
              borderRadius: 12,
              flex: 1,
              color: active ? 'var(--accent-deep)' : 'var(--text-mute)',
              background: active ? 'var(--accent-soft)' : 'transparent',
            }}
          >
            <span style={{ display: 'flex' }}>
              <Icon name={iconMap[item.id]} size={21} />
            </span>
            <span style={{ fontSize: 10.5, fontWeight: 500 }}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
