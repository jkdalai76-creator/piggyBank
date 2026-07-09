import { cats } from '../data/portfolio';
import { Icon } from '../lib/icons';
import { iconMap, navStyle } from '../lib/nav';
import { useApp } from '../store/store';
import { HoverButton } from './ui/Hover';
import type { ScreenId } from '../types';

function NavRow({
  id,
  label,
  screen,
  value,
}: {
  id: string;
  label: string;
  screen: ScreenId;
  value?: string;
}) {
  const { screen: cur, go } = useApp();
  const active = cur === screen;
  return (
    <HoverButton
      onClick={() => go(screen)}
      baseStyle={navStyle(active)}
      hoverStyle={{ background: active ? 'var(--accent-soft)' : 'var(--surface-2)' }}
    >
      <span style={{ display: 'flex', color: active ? 'var(--accent-deep)' : 'var(--text-mute)' }}>
        <Icon name={iconMap[id]} size={19} />
      </span>
      <span style={{ flex: 1, textAlign: 'left' }}>{label}</span>
      {value ? (
        <span style={{ fontSize: 11.5, fontVariantNumeric: 'tabular-nums', color: 'var(--text-mute)' }}>
          {value}
        </span>
      ) : null}
    </HoverButton>
  );
}

const sectionLabel: React.CSSProperties = {
  fontSize: 10.5,
  letterSpacing: '1.8px',
  textTransform: 'uppercase',
  color: 'var(--text-mute)',
  padding: '10px 10px 6px',
};

export function Sidebar() {
  const { catTotal, fmt, user, signOut } = useApp();
  return (
    <aside
      id="pb-sidebar"
      style={{
        width: 250,
        flex: 'none',
        background: 'var(--surface)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100vh',
      }}
    >
      <div style={{ padding: '22px 22px 16px', display: 'flex', alignItems: 'center', gap: 11 }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            background: 'var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow)',
            color: '#fff',
          }}
        >
          <Icon name="pig" size={22} sw={1.8} />
        </div>
        <div>
          <div
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontWeight: 700,
              fontSize: 22,
              lineHeight: 1,
              letterSpacing: '.2px',
            }}
          >
            PiggyBank
          </div>
          <div
            style={{
              fontSize: 10.5,
              letterSpacing: '2.4px',
              textTransform: 'uppercase',
              color: 'var(--text-mute)',
              marginTop: 3,
            }}
          >
            Private Wealth
          </div>
        </div>
      </div>

      <div style={{ padding: '8px 14px', overflowY: 'auto', flex: 1 }}>
        <div style={{ ...sectionLabel }}>Overview</div>
        <NavRow id="overview" label="Dashboard" screen="overview" />

        <div style={{ ...sectionLabel, paddingTop: 16 }}>Assets</div>
        {cats.map((c) => (
          <NavRow key={c.id} id={c.id} label={c.label} screen={c.screen} value={fmt(catTotal(c.id))} />
        ))}

        <div style={{ ...sectionLabel, paddingTop: 16 }}>Advisory</div>
        <NavRow id="concierge" label="AI Concierge" screen="concierge" />
      </div>

      <div style={{ padding: 14, borderTop: '1px solid var(--border)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 11,
            padding: '9px 10px',
            borderRadius: 12,
            background: 'var(--surface-2)',
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent), var(--sky))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            {(user?.name?.[0] ?? '?').toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontWeight: 600,
                fontSize: 13,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {user?.name ?? 'Guest'}
            </div>
            <div
              style={{
                fontSize: 11,
                color: 'var(--text-mute)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {user?.email ?? ''}
            </div>
          </div>
          <HoverButton
            title="Sign out"
            onClick={signOut}
            baseStyle={{
              width: 30,
              height: 30,
              borderRadius: 9,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-mute)',
              flex: 'none',
            }}
            hoverStyle={{ background: 'var(--surface-3)', color: 'var(--text)' }}
          >
            <Icon name="logout" size={15} />
          </HoverButton>
        </div>
      </div>
    </aside>
  );
}
