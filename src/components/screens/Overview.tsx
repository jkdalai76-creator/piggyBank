import type { CSSProperties } from 'react';
import { cats } from '../../data/portfolio';
import { pct, tint } from '../../lib/format';
import { Icon } from '../../lib/icons';
import type { IconName } from '../../lib/icons';
import { iconMap } from '../../lib/nav';
import { catSeries, rangeLabels, rangeStats } from '../../lib/history';
import { useApp } from '../../store/store';
import type { ActivityKind, DashLayout, RangeKey } from '../../types';
import { AllocationDonut } from '../charts/AllocationDonut';
import { NetWorthChart } from '../charts/NetWorthChart';
import { Sparkline } from '../charts/Sparkline';
import { HoverButton } from '../ui/Hover';

const layouts: Record<DashLayout, CSSProperties> = {
  command: {
    display: 'grid',
    gap: '16px',
    gridTemplateColumns: 'minmax(0,1.9fr) minmax(0,1fr)',
    gridTemplateAreas: '"hero alloc" "chart alloc" "cards cards" "activity activity"',
  },
  focus: {
    display: 'grid',
    gap: '16px',
    gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)',
    gridTemplateAreas: '"hero hero" "chart chart" "alloc activity" "cards cards"',
  },
  columns: {
    display: 'grid',
    gap: '16px',
    gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)',
    gridTemplateAreas: '"hero alloc" "chart activity" "cards cards"',
  },
};

const layoutOptions: Array<[DashLayout, string]> = [
  ['command', 'Command'],
  ['focus', 'Focus'],
  ['columns', 'Columns'],
];

const RANGES: RangeKey[] = ['1M', '3M', '6M', '1Y', 'ALL'];

const aMeta: Record<ActivityKind, { icon: IconName; color: string; sign: string }> = {
  add: { icon: 'plus', color: 'var(--positive)', sign: '+' },
  edit: { icon: 'edit', color: 'var(--sky)', sign: '' },
  del: { icon: 'trash', color: 'var(--negative)', sign: '−' },
};

function timeAgo(ts: number): string {
  const days = Math.floor((Date.now() - ts) / (24 * 60 * 60 * 1000));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} wk ago`;
  return new Date(ts).toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
}

const cardBase: CSSProperties = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 20,
  boxShadow: 'var(--shadow)',
};

function EmptyPortfolio() {
  const { user, openAdd } = useApp();
  return (
    <div
      style={{
        ...cardBase,
        padding: '56px 30px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        animation: 'pbFade .4s ease both',
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 20,
          background: 'var(--accent-soft)',
          color: 'var(--accent-deep)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="pig" size={34} sw={1.6} />
      </div>
      <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 30, fontWeight: 600, marginTop: 18 }}>
        Welcome, {user?.name ?? 'there'}.
      </div>
      <div style={{ fontSize: 14, color: 'var(--text-dim)', maxWidth: 440, lineHeight: 1.7, marginTop: 8 }}>
        Your portfolio is empty. Add your first holding — stocks, mutual funds,
        property, insurance, cash, crypto, or gold — and PiggyBank will start
        tracking your net worth from today. Everything stays in this browser.
      </div>
      <HoverButton
        onClick={() => openAdd()}
        baseStyle={{
          marginTop: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0 22px',
          height: 44,
          borderRadius: 12,
          background: 'var(--accent)',
          color: '#fff',
          fontWeight: 600,
          fontSize: 14,
          boxShadow: 'var(--shadow)',
        }}
        hoverStyle={{ filter: 'brightness(1.06)' }}
      >
        <Icon name="plus" size={18} />
        <span>Add your first holding</span>
      </HoverButton>
    </div>
  );
}

export function Overview() {
  const {
    user,
    range,
    setRange,
    dashLayout,
    setDashLayout,
    grandTotal,
    catTotal,
    fmt,
    go,
    holdings,
    activity,
    snapshots,
  } = useApp();

  if (holdings.length === 0) return <EmptyPortfolio />;

  const grand = grandTotal();
  const rs = rangeStats(snapshots, range);
  const catData = cats.map((c) => ({ ...c, v: catTotal(c.id) }));
  const activeCats = catData.filter((c) => c.v > 0);
  const liquid = catTotal('cash') + catTotal('crypto');

  return (
    <div style={{ animation: 'pbFade .4s ease both' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, color: 'var(--text-dim)' }}>
          Good evening, {user?.name ?? 'there'}.
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', padding: 3, borderRadius: 11, background: 'var(--surface)', border: '1px solid var(--border)' }}>
          {layoutOptions.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setDashLayout(id)}
              style={{
                padding: '6px 12px',
                borderRadius: 9,
                fontSize: 12.5,
                fontWeight: 600,
                background: dashLayout === id ? 'var(--accent)' : 'transparent',
                color: dashLayout === id ? '#fff' : 'var(--text-dim)',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={layouts[dashLayout]}>
        {/* HERO */}
        <section style={{ ...cardBase, gridArea: 'hero', padding: '26px 28px', position: 'relative', overflow: 'hidden' }}>
          <div
            style={{
              position: 'absolute',
              right: -40,
              top: -40,
              width: 200,
              height: 200,
              borderRadius: '50%',
              background: 'radial-gradient(circle, var(--accent-soft), transparent 70%)',
              opacity: 0.7,
            }}
          />
          <div style={{ position: 'relative' }}>
            <div style={{ fontSize: 12, letterSpacing: '1.8px', textTransform: 'uppercase', color: 'var(--text-mute)' }}>
              Total Net Worth
            </div>
            <div
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 600,
                fontSize: 'clamp(40px,6vw,58px)',
                lineHeight: 1,
                margin: '10px 0 6px',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {fmt(grand)}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              {rs ? (
                <>
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      padding: '5px 11px',
                      borderRadius: 9,
                      background: rs.abs >= 0 ? 'var(--pos-soft)' : 'var(--neg-soft)',
                      color: rs.abs >= 0 ? 'var(--positive)' : 'var(--negative)',
                    }}
                  >
                    {rs.abs >= 0 ? '▲' : '▼'} {(rs.abs >= 0 ? '+' : '−') + fmt(Math.abs(rs.abs))} · {pct(rs.pct)}
                  </span>
                  <span style={{ fontSize: 13, color: 'var(--text-mute)' }}>past {rangeLabels[range]}</span>
                </>
              ) : (
                <span style={{ fontSize: 13, color: 'var(--text-mute)' }}>
                  Tracking since {snapshots[0] ? new Date(snapshots[0].date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : 'today'} — change appears as history builds
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 22, marginTop: 22, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 11, letterSpacing: '1.2px', textTransform: 'uppercase', color: 'var(--text-mute)' }}>Liquid</div>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, marginTop: 2 }}>{fmt(liquid)}</div>
              </div>
              <div style={{ width: 1, background: 'var(--border)' }} />
              <div>
                <div style={{ fontSize: 11, letterSpacing: '1.2px', textTransform: 'uppercase', color: 'var(--text-mute)' }}>Holdings</div>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, marginTop: 2 }}>{holdings.length}</div>
              </div>
              <div style={{ width: 1, background: 'var(--border)' }} />
              <div>
                <div style={{ fontSize: 11, letterSpacing: '1.2px', textTransform: 'uppercase', color: 'var(--text-mute)' }}>Asset classes</div>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, marginTop: 2 }}>{activeCats.length}</div>
              </div>
            </div>
          </div>
        </section>

        {/* CHART */}
        <section style={{ ...cardBase, gridArea: 'chart', padding: '20px 22px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Portfolio Value</div>
            <div style={{ flex: 1 }} />
            <div style={{ display: 'flex', gap: 2, padding: 3, borderRadius: 10, background: 'var(--surface-2)' }}>
              {RANGES.map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    background: range === r ? 'var(--surface)' : 'transparent',
                    color: range === r ? 'var(--text)' : 'var(--text-mute)',
                    boxShadow: range === r ? 'var(--shadow)' : 'none',
                  }}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <NetWorthChart />
        </section>

        {/* ALLOCATION */}
        <section style={{ ...cardBase, gridArea: 'alloc', padding: '20px 22px' }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>Allocation</div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <AllocationDonut />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 8 }}>
            {activeCats.map((a) => (
              <HoverButton
                key={a.id}
                onClick={() => go(a.screen)}
                baseStyle={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px', borderRadius: 9, width: '100%' }}
                hoverStyle={{ background: 'var(--surface-2)' }}
              >
                <span style={{ width: 9, height: 9, borderRadius: 3, background: a.color, flex: 'none' }} />
                <span style={{ flex: 1, textAlign: 'left', fontSize: 13 }}>{a.label}</span>
                <span style={{ fontSize: 12.5, color: 'var(--text-mute)' }}>{((a.v / grand) * 100).toFixed(1)}%</span>
                <span style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums', minWidth: 76, textAlign: 'right' }}>{fmt(a.v)}</span>
              </HoverButton>
            ))}
          </div>
        </section>

        {/* ASSET CARDS */}
        <section style={{ gridArea: 'cards' }}>
          <div style={{ fontWeight: 600, fontSize: 14, margin: '2px 2px 12px' }}>Asset classes</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 14 }}>
            {activeCats.map((c) => {
              const series = catSeries(snapshots, c.id);
              const count = holdings.filter((h) => h.cat === c.id).length;
              return (
                <HoverButton
                  key={c.id}
                  onClick={() => go(c.screen)}
                  baseStyle={{
                    textAlign: 'left',
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 16,
                    padding: '16px 16px 12px',
                    boxShadow: 'var(--shadow)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                  hoverStyle={{ transform: 'translateY(-2px)', boxShadow: 'var(--shadow-lg)' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: tint(c.color),
                        color: c.color,
                      }}
                    >
                      <Icon name={iconMap[c.id]} size={18} />
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 500, flex: 1 }}>{c.label}</span>
                  </div>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                    {fmt(c.v)}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, minHeight: 30 }}>
                    <span style={{ fontSize: 12.5, color: 'var(--text-mute)', fontWeight: 500 }}>
                      {count} holding{count === 1 ? '' : 's'}
                    </span>
                    <span style={{ display: 'flex' }}>
                      <Sparkline data={series} color={c.color} />
                    </span>
                  </div>
                </HoverButton>
              );
            })}
          </div>
        </section>

        {/* ACTIVITY */}
        <section style={{ ...cardBase, gridArea: 'activity', padding: '20px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ fontWeight: 600, fontSize: 14, flex: 1 }}>Recent activity</div>
          </div>
          {activity.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--text-mute)', padding: '14px 0' }}>
              Changes to your portfolio — additions, edits, removals — will show up here.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {activity.map((ev) => {
                const m = aMeta[ev.kind];
                return (
                  <div
                    key={ev.id}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-soft)' }}
                  >
                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        flex: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: tint(ev.kind === 'del' ? '#C08472' : '#5E8060'),
                        color: m.color,
                      }}
                    >
                      <Icon name={m.icon} size={17} />
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 500 }}>{ev.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-mute)' }}>{ev.sub}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div
                        style={{
                          fontSize: 13.5,
                          fontWeight: 600,
                          fontVariantNumeric: 'tabular-nums',
                          color: ev.kind === 'add' ? 'var(--positive)' : 'var(--text-dim)',
                        }}
                      >
                        {m.sign + fmt(ev.raw)}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-mute)' }}>{timeAgo(ev.at)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
