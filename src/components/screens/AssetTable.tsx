import type { CSSProperties } from 'react';
import { cats } from '../../data/portfolio';
import { tint } from '../../lib/format';
import { catSeries } from '../../lib/history';
import { Icon } from '../../lib/icons';
import { useApp } from '../../store/store';
import type { CategoryId } from '../../types';
import { Sparkline } from '../charts/Sparkline';
import { HoverBox, HoverButton } from '../ui/Hover';

const gridCols = 'minmax(0,2.4fr) minmax(0,1fr) minmax(0,1.2fr) minmax(0,1fr) minmax(0,1fr) 90px';

const colStyle = (al: CSSProperties['textAlign']): CSSProperties => ({
  fontSize: 11,
  letterSpacing: '1px',
  textTransform: 'uppercase',
  color: 'var(--text-mute)',
  textAlign: al,
});

const summaryCard: CSSProperties = {
  flex: 1,
  minWidth: 200,
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 16,
  padding: '18px 20px',
  boxShadow: 'var(--shadow)',
};
const summaryLabel: CSSProperties = {
  fontSize: 11,
  letterSpacing: '1.4px',
  textTransform: 'uppercase',
  color: 'var(--text-mute)',
};
const summaryVal: CSSProperties = {
  fontFamily: "'Cormorant Garamond', serif",
  fontSize: 34,
  lineHeight: 1,
  marginTop: 6,
  fontVariantNumeric: 'tabular-nums',
};

const iconBtn: CSSProperties = {
  width: 30,
  height: 30,
  borderRadius: 9,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--text-mute)',
};

function fmtDate(ts: number): string {
  return new Date(ts).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function AssetTable({ screen }: { screen: CategoryId }) {
  const { catList, catTotal, grandTotal, fmt, openAdd, openEdit, removeHolding, snapshots } = useApp();
  const list = catList(screen);
  const total = catTotal(screen);
  const grand = grandTotal();
  const cat = cats.find((c) => c.id === screen)!;
  const series = catSeries(snapshots, screen);

  if (list.length === 0) {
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
            background: tint(cat.color),
            color: cat.color,
          }}
        >
          <Icon name={screen === 'funds' ? 'funds' : screen === 'cash' ? 'wallet' : screen === 'crypto' ? 'crypto' : screen === 'gold' ? 'gold' : 'stocks'} size={26} />
        </span>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 600, marginTop: 16 }}>
          No {cat.label.toLowerCase()} yet
        </div>
        <div style={{ fontSize: 13.5, color: 'var(--text-dim)', maxWidth: 380, lineHeight: 1.7, marginTop: 6 }}>
          Add your {cat.label.toLowerCase()} holdings and they'll appear here with their share of your portfolio.
        </div>
        <HoverButton
          onClick={() => openAdd(screen)}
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
          <span>Add {cat.label.toLowerCase()}</span>
        </HoverButton>
      </div>
    );
  }

  return (
    <div style={{ animation: 'pbFade .4s ease both' }}>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
        <div style={summaryCard}>
          <div style={summaryLabel}>Total value</div>
          <div style={summaryVal}>{fmt(total)}</div>
        </div>
        <div style={summaryCard}>
          <div style={summaryLabel}>Holdings</div>
          <div style={summaryVal}>{list.length}</div>
        </div>
        <div style={summaryCard}>
          <div style={summaryLabel}>Share of portfolio</div>
          <div style={summaryVal}>{grand > 0 ? ((total / grand) * 100).toFixed(1) + '%' : '—'}</div>
        </div>
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, boxShadow: 'var(--shadow)', overflow: 'hidden' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: gridCols,
            gap: 12,
            alignItems: 'center',
            padding: '14px 20px',
            borderBottom: '1px solid var(--border)',
            background: 'var(--surface-2)',
          }}
        >
          <div style={colStyle('left')}>Holding</div>
          <div style={colStyle('right')}>Added</div>
          <div style={colStyle('right')}>Value</div>
          <div style={colStyle('right')}>Share</div>
          <div style={colStyle('right')}>Trend</div>
          <div style={colStyle('right')} />
        </div>

        {list.map((h) => (
          <HoverBox
            key={h.id}
            baseStyle={{
              display: 'grid',
              gridTemplateColumns: gridCols,
              gap: 12,
              alignItems: 'center',
              padding: '12px 20px',
              borderBottom: '1px solid var(--border-soft)',
            }}
            hoverStyle={{ background: 'var(--surface-2)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
              <span
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  flex: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: tint(cat.color),
                  color: cat.color,
                  fontWeight: 600,
                  fontSize: 13,
                  textTransform: 'uppercase',
                }}
              >
                {h.name.slice(0, 2)}
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {h.name}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-mute)' }}>{cat.label}</div>
              </div>
            </div>
            <div style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontSize: 13, color: 'var(--text-dim)' }}>
              {fmtDate(h.addedAt)}
            </div>
            <div style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontSize: 14, fontWeight: 600 }}>{fmt(h.val)}</div>
            <div style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontSize: 13, color: 'var(--text-dim)' }}>
              {total > 0 ? ((h.val / total) * 100).toFixed(1) + '%' : '—'}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Sparkline data={series} color={cat.color} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
              <HoverButton
                title="Edit holding"
                onClick={() => openEdit(h)}
                baseStyle={iconBtn}
                hoverStyle={{ background: 'var(--surface-3)', color: 'var(--text)' }}
              >
                <Icon name="edit" size={15} />
              </HoverButton>
              <HoverButton
                title="Remove holding"
                onClick={() => removeHolding(h.id)}
                baseStyle={iconBtn}
                hoverStyle={{ background: 'var(--neg-soft)', color: 'var(--negative)' }}
              >
                <Icon name="trash" size={15} />
              </HoverButton>
            </div>
          </HoverBox>
        ))}
      </div>
    </div>
  );
}
