import { Icon } from '../../lib/icons';
import { useApp } from '../../store/store';
import { ImageSlot } from '../ImageSlot';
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

export function RealEstate() {
  const { user, catList, fmt, catTotal, grandTotal, openAdd, openEdit, removeHolding } = useApp();
  const props = catList('realestate');
  const grand = grandTotal();
  const total = catTotal('realestate');

  if (props.length === 0) {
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
            background: 'color-mix(in oklab, #C29A45 16%, var(--surface))',
            color: '#C29A45',
          }}
        >
          <Icon name="home" size={26} />
        </span>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 600, marginTop: 16 }}>
          No properties yet
        </div>
        <div style={{ fontSize: 13.5, color: 'var(--text-dim)', maxWidth: 380, lineHeight: 1.7, marginTop: 6 }}>
          Add your real estate and each property gets its own card — with a
          photo you can drop in.
        </div>
        <HoverButton
          onClick={() => openAdd('realestate')}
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
          <span>Add property</span>
        </HoverButton>
      </div>
    );
  }

  return (
    <div style={{ animation: 'pbFade .4s ease both' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 18 }}>
        {props.map((p) => (
          <div
            key={p.id}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 20,
              overflow: 'hidden',
              boxShadow: 'var(--shadow)',
            }}
          >
            <div style={{ position: 'relative', height: 172 }}>
              <ImageSlot
                storageKey={user ? `pb.u.${user.id}.photo.${p.id}` : `pb.photo.${p.id}`}
                placeholder={`Drop a photo of ${p.name}`}
              />
            </div>
            <div style={{ padding: '16px 18px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, lineHeight: 1.1 }}>{p.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-mute)', marginTop: 2 }}>
                    Added {new Date(p.addedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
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
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 16 }}>
                <div>
                  <div style={{ fontSize: 11, letterSpacing: '1.2px', textTransform: 'uppercase', color: 'var(--text-mute)' }}>Current value</div>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, lineHeight: 1, marginTop: 3, fontVariantNumeric: 'tabular-nums' }}>
                    {fmt(p.val)}
                  </div>
                </div>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-dim)', padding: '4px 9px', borderRadius: 8, background: 'var(--surface-2)' }}>
                  {total > 0 ? ((p.val / total) * 100).toFixed(0) + '% of estate' : '—'}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 18, marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border-soft)' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-mute)' }}>Share of net worth</div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginTop: 2 }}>
                    {grand > 0 ? ((p.val / grand) * 100).toFixed(1) + '%' : '—'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
