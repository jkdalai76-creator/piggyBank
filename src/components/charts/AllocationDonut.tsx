import { useState } from 'react';
import { cats } from '../../data/portfolio';
import { useApp } from '../../store/store';

/** Donut allocation chart with hover explode + center readout. */
export function AllocationDonut() {
  const { catTotal, fmt, go } = useApp();
  const [hover, setHover] = useState<number | null>(null);

  const data = cats.map((c) => ({ ...c, v: catTotal(c.id) })).filter((d) => d.v > 0);
  const total = data.reduce((a, d) => a + d.v, 0);
  if (total === 0) return null;
  const cx = 110;
  const cy = 110;
  const r = 88;
  const ir = 58;
  const pol = (rad: number, ang: number): [number, number] => [
    cx + rad * Math.cos(((ang - 90) * Math.PI) / 180),
    cy + rad * Math.sin(((ang - 90) * Math.PI) / 180),
  ];

  // Single category: a 360° arc path degenerates (start == end), so draw a
  // full ring instead.
  if (data.length === 1) {
    const d = data[0];
    return (
      <svg viewBox="0 0 220 220" style={{ width: '200px', height: '200px' }}>
        <circle
          cx={cx}
          cy={cy}
          r={(r + ir) / 2}
          fill="none"
          stroke={d.color}
          strokeWidth={r - ir}
          style={{ cursor: 'pointer' }}
          onClick={() => go(d.screen)}
        />
        <text x={cx} y={cy - 12} textAnchor="middle" fontSize={11} fill="var(--text-mute)" fontFamily="Figtree" letterSpacing="0.5">
          {d.label.toUpperCase()}
        </text>
        <text x={cx} y={cy + 13} textAnchor="middle" fontSize={23} fontWeight={600} fill="var(--text)" fontFamily="Cormorant Garamond, serif">
          {fmt(d.v)}
        </text>
        <text x={cx} y={cy + 30} textAnchor="middle" fontSize={11} fill="var(--text-mute)" fontFamily="Figtree">
          100%
        </text>
      </svg>
    );
  }

  let ang = 0;
  const arcs = data.map((d, idx) => {
    const frac = d.v / total;
    const a0 = ang;
    const a1 = ang + frac * 360;
    ang = a1;
    const mid = (a0 + a1) / 2;
    const off = hover === idx ? 7 : 0;
    const ox = Math.cos(((mid - 90) * Math.PI) / 180) * off;
    const oy = Math.sin(((mid - 90) * Math.PI) / 180) * off;
    const large = a1 - a0 > 180 ? 1 : 0;
    const [x1, y1] = pol(r, a0);
    const [x2, y2] = pol(r, a1);
    const [x3, y3] = pol(ir, a1);
    const [x4, y4] = pol(ir, a0);
    const dd = `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${ir} ${ir} 0 ${large} 0 ${x4} ${y4} Z`;
    return (
      <path
        key={idx}
        d={dd}
        fill={d.color}
        opacity={hover == null || hover === idx ? 1 : 0.35}
        transform={`translate(${ox} ${oy})`}
        style={{ transition: 'opacity .18s, transform .18s', cursor: 'pointer' }}
        onMouseEnter={() => setHover(idx)}
        onMouseLeave={() => setHover(null)}
        onClick={() => go(d.screen)}
      />
    );
  });

  const cLabel = hover != null ? data[hover].label : 'Net Worth';
  const cVal = hover != null ? fmt(data[hover].v) : fmt(total);
  const cPct = hover != null ? ((data[hover].v / total) * 100).toFixed(1) + '%' : '';

  return (
    <svg viewBox="0 0 220 220" style={{ width: '200px', height: '200px' }}>
      {arcs}
      <text x={cx} y={cy - 12} textAnchor="middle" fontSize={11} fill="var(--text-mute)" fontFamily="Figtree" letterSpacing="0.5">
        {cLabel.toUpperCase()}
      </text>
      <text x={cx} y={cy + 13} textAnchor="middle" fontSize={23} fontWeight={600} fill="var(--text)" fontFamily="Cormorant Garamond, serif">
        {cVal}
      </text>
      {cPct && (
        <text x={cx} y={cy + 30} textAnchor="middle" fontSize={11} fill="var(--text-mute)" fontFamily="Figtree">
          {cPct}
        </text>
      )}
    </svg>
  );
}
