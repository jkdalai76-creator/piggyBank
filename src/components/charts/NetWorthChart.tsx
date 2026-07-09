import { useState } from 'react';
import type { MouseEvent } from 'react';
import { seriesFor } from '../../lib/history';
import { useApp } from '../../store/store';

/**
 * Net-worth chart drawn from real recorded snapshots. With fewer than two
 * points it shows an honest empty/starting state instead of a fake curve.
 */
export function NetWorthChart() {
  const { range, fmt, snapshots } = useApp();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const pts = seriesFor(snapshots, range);
  const W = 820;
  const H = 250;

  if (pts.length < 2) {
    return (
      <div
        style={{
          height: 250,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          color: 'var(--text-mute)',
          textAlign: 'center',
          padding: 20,
        }}
      >
        {pts.length === 1 ? (
          <>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, color: 'var(--text-dim)' }}>
              {fmt(pts[0].v)}
            </div>
            <div style={{ fontSize: 13, maxWidth: 360, lineHeight: 1.6 }}>
              First snapshot recorded today. Your portfolio history will draw
              itself as you keep using PiggyBank.
            </div>
          </>
        ) : (
          <div style={{ fontSize: 13, maxWidth: 360, lineHeight: 1.6 }}>
            No history yet. Once you add holdings, PiggyBank records a daily
            snapshot and your portfolio curve grows from there.
          </div>
        )}
      </div>
    );
  }

  const pl = 8;
  const pr = 8;
  const pt = 16;
  const pb = 26;

  const vs = pts.map((p) => p.v);
  let mn = Math.min(...vs);
  let mx = Math.max(...vs);
  const padV = (mx - mn) * 0.12 || Math.max(mx * 0.05, 1);
  mn -= padV;
  mx += padV;

  const X = (i: number) => pl + (i / (pts.length - 1)) * (W - pl - pr);
  const Y = (v: number) => pt + (1 - (v - mn) / (mx - mn)) * (H - pt - pb);

  const line = pts
    .map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1))
    .join(' ');
  const area = line + ` L ${W - pr} ${H - pb} L ${pl} ${H - pb} Z`;
  const gid = 'pbg' + range;

  const gridLines = [];
  for (let g = 0; g < 4; g++) {
    const yy = pt + (g / 3) * (H - pt - pb);
    gridLines.push(
      <line key={'g' + g} x1={pl} x2={W - pr} y1={yy} y2={yy} stroke="var(--border-soft)" strokeWidth={1} />,
    );
  }

  const ticks = Math.min(5, pts.length);
  const xLabels = [];
  for (let t = 0; t < ticks; t++) {
    const i = ticks === 1 ? 0 : Math.round((t / (ticks - 1)) * (pts.length - 1));
    const lb = pts[i].d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    xLabels.push(
      <text
        key={'x' + t}
        x={Math.min(Math.max(X(i), 16), W - 16)}
        y={H - 8}
        fill="var(--text-mute)"
        fontSize={11}
        textAnchor={t === 0 ? 'start' : t === ticks - 1 ? 'end' : 'middle'}
        fontFamily="Figtree"
      >
        {lb}
      </text>,
    );
  }

  let hover = null;
  if (hoverIdx != null && hoverIdx >= 0 && hoverIdx < pts.length) {
    const hx = X(hoverIdx);
    const hy = Y(pts[hoverIdx].v);
    const label = fmt(pts[hoverIdx].v);
    const dl = pts[hoverIdx].d.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const tw = Math.max(label.length, dl.length) * 7 + 24;
    let tx = hx - tw / 2;
    tx = Math.max(2, Math.min(tx, W - tw - 2));
    hover = (
      <>
        <line x1={hx} x2={hx} y1={pt} y2={H - pb} stroke="var(--text-mute)" strokeWidth={1} strokeDasharray="3 3" />
        <circle cx={hx} cy={hy} r={5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={2.5} />
        <g>
          <rect x={tx} y={2} width={tw} height={40} rx={9} fill="var(--text)" opacity={0.94} />
          <text x={tx + 12} y={19} fill="var(--bg)" fontSize={13} fontWeight={700} fontFamily="Figtree">
            {label}
          </text>
          <text x={tx + 12} y={34} fill="var(--bg)" fontSize={10.5} opacity={0.8} fontFamily="Figtree">
            {dl}
          </text>
        </g>
      </>
    );
  }

  const onMove = (e: MouseEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientX - r.left) / r.width) * W;
    let i = Math.round(((rx - pl) / (W - pl - pr)) * (pts.length - 1));
    i = Math.max(0, Math.min(pts.length - 1, i));
    if (i !== hoverIdx) setHoverIdx(i);
  };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ width: '100%', height: '250px', display: 'block', cursor: 'crosshair' }}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={gid} x1={0} y1={0} x2={0} y2={1}>
          <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.28} />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
        </linearGradient>
      </defs>
      {gridLines}
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
      {xLabels}
      {hover}
      <rect
        x={0}
        y={0}
        width={W}
        height={H}
        fill="transparent"
        onMouseMove={onMove}
        onMouseLeave={() => setHoverIdx(null)}
      />
    </svg>
  );
}
