import { useEffect, useId, useMemo, useRef, useState } from 'react';

/** Tracks an element's rendered width so charts can draw crisp SVG at any size. */
function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!ref.current) return undefined;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

function niceMax(max) {
  if (max <= 0) return 4;
  const pow = 10 ** Math.floor(Math.log10(max));
  const n = max / pow;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return nice * pow;
}

/** Bar chart with gridlines, axis labels and a hover tooltip. data: [{ label, value, tooltip? }] */
export function BarChart({ data = [], height = 220, color = 'var(--primary)', formatValue = (v) => v, emptyLabel = 'No activity yet' }) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);
  const pad = { top: 12, right: 8, bottom: 28, left: 36 };
  const max = niceMax(Math.max(...data.map((d) => d.value), 0));
  const innerW = Math.max(0, width - pad.left - pad.right);
  const innerH = height - pad.top - pad.bottom;
  const step = data.length ? innerW / data.length : 0;
  const barW = Math.max(4, Math.min(34, step * 0.58));
  const labelEvery = Math.ceil(data.length / Math.max(1, Math.floor(innerW / 44)));
  const hasData = data.some((d) => d.value > 0);

  return (
    <div ref={ref} className="chart" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label="Bar chart">
          {[0, 0.5, 1].map((t) => {
            const y = pad.top + innerH * (1 - t);
            return (
              <g key={t}>
                <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} className="chart__grid" />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" className="chart__axis">{formatValue(Math.round(max * t))}</text>
              </g>
            );
          })}
          {data.map((d, i) => {
            const h = (d.value / max) * innerH;
            const x = pad.left + i * step + (step - barW) / 2;
            return (
              <g key={d.label + i} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}>
                <rect x={pad.left + i * step} y={pad.top} width={step} height={innerH} fill="transparent" />
                <rect
                  x={x}
                  y={pad.top + innerH - h}
                  width={barW}
                  height={Math.max(h, d.value > 0 ? 3 : 0)}
                  rx={Math.min(6, barW / 2)}
                  fill={color}
                  opacity={active === null || active === i ? 1 : 0.45}
                  className="chart__bar"
                />
                {i % labelEvery === 0 && (
                  <text x={x + barW / 2} y={height - 8} textAnchor="middle" className="chart__axis">{d.label}</text>
                )}
              </g>
            );
          })}
        </svg>
      )}
      {!hasData && <div className="chart__empty">{emptyLabel}</div>}
      {active !== null && data[active] && (
        <div
          className="chart__tooltip"
          style={{ left: Math.min(width - 120, Math.max(0, pad.left + active * step + step / 2 - 60)), top: 0 }}
        >
          <strong>{data[active].tooltip || data[active].label}</strong>
          <span>{formatValue(data[active].value)}</span>
        </div>
      )}
    </div>
  );
}

/** Smooth area chart. data: [{ label, value, tooltip? }] */
export function AreaChart({ data = [], height = 240, color = '#635BFF', formatValue = (v) => v }) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);
  const gid = useId().replace(/:/g, '');
  const pad = { top: 16, right: 12, bottom: 28, left: 40 };
  const max = niceMax(Math.max(...data.map((d) => d.value), 0));
  const innerW = Math.max(0, width - pad.left - pad.right);
  const innerH = height - pad.top - pad.bottom;

  const points = useMemo(
    () =>
      data.map((d, i) => ({
        x: pad.left + (data.length > 1 ? (i / (data.length - 1)) * innerW : innerW / 2),
        y: pad.top + innerH - (d.value / max) * innerH,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, innerW, innerH, max]
  );

  // Catmull-Rom → Bézier for a smooth line that still passes through every point.
  const line = points.reduce((path, p, i, arr) => {
    if (i === 0) return `M${p.x},${p.y}`;
    const p0 = arr[i - 2] || arr[i - 1];
    const p1 = arr[i - 1];
    const p3 = arr[i + 1] || p;
    // Clamp control points to the plot area so the curve never dips below zero.
    const lo = pad.top;
    const hi = pad.top + innerH;
    const clampY = (y) => Math.max(lo, Math.min(hi, y));
    const c1 = { x: p1.x + (p.x - p0.x) / 6, y: clampY(p1.y + (p.y - p0.y) / 6) };
    const c2 = { x: p.x - (p3.x - p1.x) / 6, y: clampY(p.y - (p3.y - p1.y) / 6) };
    return `${path} C${c1.x},${c1.y} ${c2.x},${c2.y} ${p.x},${p.y}`;
  }, '');
  const area = points.length ? `${line} L${points[points.length - 1].x},${pad.top + innerH} L${points[0].x},${pad.top + innerH} Z` : '';
  const labelEvery = Math.ceil(data.length / Math.max(1, Math.floor(innerW / 64)));

  function onMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - pad.left;
    const i = Math.round((x / innerW) * (data.length - 1));
    setActive(Math.max(0, Math.min(data.length - 1, i)));
  }

  return (
    <div ref={ref} className="chart" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label="Area chart" onMouseMove={onMove} onMouseLeave={() => setActive(null)}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity="0.28" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 0.5, 1].map((t) => {
            const y = pad.top + innerH * (1 - t);
            return (
              <g key={t}>
                <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} className="chart__grid" />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" className="chart__axis">{formatValue(Math.round(max * t))}</text>
              </g>
            );
          })}
          <path d={area} fill={`url(#${gid})`} />
          <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          {data.map((d, i) =>
            i % labelEvery === 0 ? (
              <text key={i} x={points[i]?.x} y={height - 8} textAnchor="middle" className="chart__axis">{d.label}</text>
            ) : null
          )}
          {active !== null && points[active] && (
            <g>
              <line x1={points[active].x} x2={points[active].x} y1={pad.top} y2={pad.top + innerH} className="chart__cursor" />
              <circle cx={points[active].x} cy={points[active].y} r="5" fill="#fff" stroke={color} strokeWidth="2.5" />
            </g>
          )}
        </svg>
      )}
      {active !== null && data[active] && (
        <div className="chart__tooltip" style={{ left: Math.min(width - 130, Math.max(0, points[active].x - 65)), top: 0 }}>
          <strong>{data[active].tooltip || data[active].label}</strong>
          <span>{formatValue(data[active].value)}</span>
        </div>
      )}
    </div>
  );
}

/** Donut chart with legend. data: [{ name, value, color }] */
export function DonutChart({ data = [], size = 168, thickness = 22, centerLabel, centerValue, formatValue = (v) => v }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="donut">
      <div className="donut__chart" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Donut chart">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={thickness} />
          {total > 0 &&
            data.map((d) => {
              const len = (d.value / total) * c;
              const seg = (
                <circle
                  key={d.name}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={d.color}
                  strokeWidth={thickness}
                  strokeDasharray={`${Math.max(0, len - 2)} ${c}`}
                  strokeDashoffset={-offset}
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                >
                  <title>{`${d.name}: ${formatValue(d.value)}`}</title>
                </circle>
              );
              offset += len;
              return seg;
            })}
        </svg>
        <div className="donut__center">
          <strong>{centerValue ?? formatValue(total)}</strong>
          {centerLabel && <span>{centerLabel}</span>}
        </div>
      </div>
      <ul className="donut__legend">
        {data.map((d) => (
          <li key={d.name}>
            <span className="donut__swatch" style={{ background: d.color }} />
            <span className="donut__name">{d.name}</span>
            <strong>{total ? Math.round((d.value / total) * 100) : 0}%</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
