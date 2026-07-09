import { Icon } from '../../lib/icons';
import { tint } from '../../lib/format';
import { useApp } from '../../store/store';
import { HoverButton } from '../ui/Hover';
import type { CSSProperties } from 'react';

const iconBtn: CSSProperties = {
  width: 32,
  height: 32,
  borderRadius: 10,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--text-mute)',
  background: 'var(--surface-2)',
};

export function Insurance() {
  const { catList, fmt, grandTotal, openAdd, openEdit, removeHolding } = useApp();
  const policies = catList('insurance');
  const grand = grandTotal();

  if (policies.length === 0) {
    return (
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 20,
          boxShadow: 'var(--shadow)',
          padding: '52px 30px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          animation: 'pbFade .4s ease both',
        }}
      >
        <span
          style={{
            width: 52,
            height: 52,
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: tint('#C08472'),
            color: '#C08472',
          }}
        >
          <Icon name="shield" size={26} />
        </span>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 600, marginTop: 16 }}>
          No policies yet
        </div>
        <div style={{ fontSize: 13.5, color: 'var(--text-dim)', maxWidth: 380, lineHeight: 1.7, marginTop: 6 }}>
          Add your insurance policies — term life, health, ULIPs — with their
          cover or cash value.
        </div>
        <HoverButton
          onClick={() => openAdd('insurance')}
          baseStyle={{
            marginTop: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '0 18px',
            height: 42,
            borderRadius: 12,
            background: 'var(--accent)',
            color: '#fff',
            fontWeight: 600,
            fontSize: 13.5,
            boxShadow: 'var(--shadow)',
          }}
          hoverStyle={{ filter: 'brightness(1.06)' }}
        >
          <Icon name="plus" size={17} />
          <span>Add policy</span>
        </HoverButton>
      </div>
    );
  }

  return (
    <div style={{ animation: 'pbFade .4s ease both' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 18 }}>
        {policies.map((p) => (
          <div
            key={p.id}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 20,
              padding: '20px 22px',
              boxShadow: 'var(--shadow)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 13,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: tint('#C08472'),
                  color: 'var(--rose)',
                }}
              >
                <Icon name="shield" size={20} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {p.name}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-mute)' }}>
                  Added {new Date(p.addedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
              </div>
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 600,
                  padding: '4px 9px',
                  borderRadius: 8,
                  background: 'var(--pos-soft)',
                  color: 'var(--positive)',
                }}
              >
                Active
              </span>
            </div>

            <div style={{ display: 'flex', gap: 20, marginTop: 18 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, letterSpacing: '1.1px', textTransform: 'uppercase', color: 'var(--text-mute)' }}>Value</div>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, marginTop: 3, fontVariantNumeric: 'tabular-nums' }}>
                  {fmt(p.val)}
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, letterSpacing: '1.1px', textTransform: 'uppercase', color: 'var(--text-mute)' }}>Share of net worth</div>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, marginTop: 3, fontVariantNumeric: 'tabular-nums' }}>
                  {grand > 0 ? ((p.val / grand) * 100).toFixed(1) + '%' : '—'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border-soft)' }}>
              <HoverButton title="Edit" onClick={() => openEdit(p)} baseStyle={iconBtn} hoverStyle={{ color: 'var(--text)' }}>
                <Icon name="edit" size={15} />
              </HoverButton>
              <HoverButton
                title="Remove"
                onClick={() => removeHolding(p.id)}
                baseStyle={iconBtn}
                hoverStyle={{ background: 'var(--neg-soft)', color: 'var(--negative)' }}
              >
                <Icon name="trash" size={15} />
              </HoverButton>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
