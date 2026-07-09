interface SparklineProps {
  data: number[];
  color?: string;
}

/** Tiny trend line from real snapshot data; renders nothing with <2 points. */
export function Sparkline({ data, color }: SparklineProps) {
  if (data.length < 2) return null;
  const W = 90;
  const H = 30;
  const mn = Math.min(...data);
  const mx = Math.max(...data);
  const X = (i: number) => (i / (data.length - 1)) * W;
  const Y = (v: number) => H - 2 - ((v - mn) / (mx - mn || 1)) * (H - 4);
  const d = data.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ');
  const up = data[data.length - 1] >= data[0];
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <path
        d={d}
        fill="none"
        stroke={color || (up ? 'var(--positive)' : 'var(--negative)')}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </svg>
  );
}
