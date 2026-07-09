import { cats } from '../data/portfolio';
import { Icon } from '../lib/icons';
import { iconMap } from '../lib/nav';
import { useApp } from '../store/store';
import { HoverButton } from './ui/Hover';
import type { ScreenId } from '../types';

interface PalItem {
  id: string;
  label: string;
  screen: ScreenId;
  hint: string;
}

const palAll: PalItem[] = [
  { id: 'overview', label: 'Dashboard', screen: 'overview', hint: 'Overview' },
  ...cats.map((c) => ({ id: c.id, label: c.label, screen: c.screen, hint: 'Asset' })),
  { id: 'concierge', label: 'AI Concierge', screen: 'concierge', hint: 'Advisory' },
];

export function CommandPalette() {
  const { paletteOpen, paletteQuery, setPaletteQuery, closePalette, go } = useApp();
  if (!paletteOpen) return null;

  const q = paletteQuery.toLowerCase();
  const items = palAll.filter((p) => p.label.toLowerCase().includes(q));

  return (
    <div
      onClick={closePalette}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(20,24,26,.42)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '14vh',
        animation: 'pbFade .18s ease both',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(560px, 92vw)',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 18,
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          animation: 'pbPop .2s ease both',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 18px', borderBottom: '1px solid var(--border)' }}>
          <span style={{ color: 'var(--text-mute)', display: 'flex' }}>
            <Icon name="search" size={18} />
          </span>
          <input
            value={paletteQuery}
            onChange={(e) => setPaletteQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && items[0]) go(items[0].screen);
            }}
            placeholder="Jump to a screen or asset…"
            autoFocus
            style={{ flex: 1, border: 'none', background: 'none', outline: 'none', fontSize: 15 }}
          />
          <span style={{ fontSize: 11, padding: '2px 7px', borderRadius: 6, background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text-mute)' }}>
            ESC
          </span>
        </div>
        <div style={{ maxHeight: '52vh', overflowY: 'auto', padding: 8 }}>
          {items.map((it) => (
            <HoverButton
              key={it.id}
              onClick={() => go(it.screen)}
              baseStyle={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                width: '100%',
                padding: '11px 12px',
                borderRadius: 11,
                background: 'transparent',
              }}
              hoverStyle={{ background: 'var(--surface-2)' }}
            >
              <span style={{ width: 32, height: 32, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-2)', color: 'var(--text-dim)' }}>
                <Icon name={iconMap[it.id]} size={17} />
              </span>
              <span style={{ flex: 1, textAlign: 'left', fontSize: 14 }}>{it.label}</span>
              <span style={{ fontSize: 11.5, color: 'var(--text-mute)' }}>{it.hint}</span>
            </HoverButton>
          ))}
        </div>
      </div>
    </div>
  );
}
