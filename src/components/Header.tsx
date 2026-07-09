import { Icon } from '../lib/icons';
import { crumbs, titles } from '../lib/nav';
import { useApp } from '../store/store';
import { HoverButton } from './ui/Hover';
import type { CSSProperties } from 'react';

const segOn: CSSProperties = {
  padding: '7px 13px',
  borderRadius: 9,
  fontSize: 12.5,
  fontWeight: 600,
  background: 'var(--accent)',
  color: '#fff',
};
const segOff: CSSProperties = {
  padding: '7px 13px',
  borderRadius: 9,
  fontSize: 12.5,
  fontWeight: 600,
  background: 'transparent',
  color: 'var(--text-dim)',
};

export function Header() {
  const { screen, currency, setCurrency, theme, toggleTheme, openPalette, openAdd } = useApp();
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 20,
        background: 'color-mix(in oklab, var(--bg) 82%, transparent)',
        backdropFilter: 'blur(14px)',
        borderBottom: '1px solid var(--border)',
        padding: '14px 26px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 11, letterSpacing: '1.6px', textTransform: 'uppercase', color: 'var(--text-mute)' }}>
          {crumbs[screen]}
        </div>
        <div
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontWeight: 600,
            fontSize: 26,
            lineHeight: 1.05,
            whiteSpace: 'nowrap',
          }}
        >
          {titles[screen]}
        </div>
      </div>

      <HoverButton
        id="pb-topsearch"
        onClick={openPalette}
        baseStyle={{
          marginLeft: 14,
          flex: 1,
          maxWidth: 340,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '9px 14px',
          borderRadius: 12,
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          color: 'var(--text-mute)',
          fontSize: 13.5,
        }}
        hoverStyle={{ borderColor: 'var(--accent)', color: 'var(--text-dim)' }}
      >
        <span style={{ color: 'var(--text-mute)', display: 'flex' }}>
          <Icon name="search" size={18} />
        </span>
        <span style={{ flex: 1, textAlign: 'left' }}>Search or jump to…</span>
        <span style={{ fontSize: 11, padding: '2px 7px', borderRadius: 6, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
          ⌘K
        </span>
      </HoverButton>

      <div style={{ flex: 1 }} />

      <div
        className="pb-tophide"
        style={{ display: 'flex', padding: 3, borderRadius: 11, background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <button onClick={() => setCurrency('INR')} style={currency === 'INR' ? segOn : segOff}>
          ₹ INR
        </button>
        <button onClick={() => setCurrency('USD')} style={currency === 'USD' ? segOn : segOff}>
          $ USD
        </button>
      </div>

      <HoverButton
        onClick={toggleTheme}
        title="Toggle theme"
        baseStyle={{
          width: 40,
          height: 40,
          borderRadius: 11,
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-dim)',
        }}
        hoverStyle={{ background: 'var(--surface-2)', color: 'var(--text)' }}
      >
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={19} />
      </HoverButton>

      <HoverButton
        className="pb-tophide"
        onClick={() => openAdd()}
        baseStyle={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0 16px',
          height: 40,
          borderRadius: 11,
          background: 'var(--accent)',
          color: '#fff',
          fontWeight: 600,
          fontSize: 13.5,
          boxShadow: 'var(--shadow)',
        }}
        hoverStyle={{ filter: 'brightness(1.06)' }}
      >
        <Icon name="plus" size={18} />
        <span>Add holding</span>
      </HoverButton>
    </header>
  );
}
