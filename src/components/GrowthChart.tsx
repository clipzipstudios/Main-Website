import { useEffect, useId, useRef, useState } from "react";

export type GrowthPoint = { label: string; full: string; value: number };

type Props = {
  title: string;
  points: GrowthPoint[];
  color: string;
};

export const formatCompact = (n: number) =>
  n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${+(n / 1e3).toFixed(1)}K` : `${n}`;

/* Round the axis top up to a clean number (1, 2, 2.5, 5 × 10ⁿ) */
function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const m = v / p;
  const step = m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10;
  return step * p;
}

const H = 190;
const PAD = { l: 44, r: 18, t: 18, b: 30 };

/* Single-series area chart: one measure, one axis, zero baseline.
   Hover (or arrow keys when focused) shows a crosshair + value readout. */
export default function GrowthChart({ title, points, color }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const gradId = `g${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (points.length === 0) return null;

  const max = niceMax(Math.max(...points.map(p => p.value)) * 1.08);
  const ticks = [0, max / 2, max];
  const innerW = Math.max(0, width - PAD.l - PAD.r);
  const innerH = H - PAD.t - PAD.b;
  const x = (i: number) => PAD.l + (points.length === 1 ? innerW / 2 : (i * innerW) / (points.length - 1));
  const y = (v: number) => PAD.t + innerH - (v / max) * innerH;

  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.value)}`).join("");
  const area = `${line}L${x(points.length - 1)},${y(0)}L${x(0)},${y(0)}Z`;

  const first = points[0].value;
  const last = points[points.length - 1].value;
  const change = first > 0 && points.length > 1 ? Math.round(((last - first) / first) * 100) : null;

  const pickIndex = (clientX: number, rect: DOMRect) => {
    if (points.length === 1) return 0;
    const rel = (clientX - rect.left - (PAD.l / width) * rect.width) / ((innerW / width) * rect.width);
    return Math.min(points.length - 1, Math.max(0, Math.round(rel * (points.length - 1))));
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const d = e.key === "ArrowRight" ? 1 : -1;
      setActive(a => Math.min(points.length - 1, Math.max(0, (a ?? points.length - 1) + d)));
    }
  };

  const tip = active !== null ? points[active] : null;
  const tipLeft = active !== null ? Math.min(Math.max(x(active), 64), width - 64) : 0;

  return (
    <div className="gc">
      <div className="gc-head">
        <p className="gc-title">{title}</p>
        <p className="gc-value">{formatCompact(last)}</p>
        {change !== null && (
          <p className="gc-change">
            <span aria-hidden="true" style={{ color }}>{change >= 0 ? "▲" : "▼"}</span>{" "}
            {change >= 0 ? "+" : ""}{change}% since {points[0].label}
          </p>
        )}
      </div>

      <div
        ref={wrapRef}
        className="gc-plot"
        tabIndex={0}
        role="group"
        aria-label={`${title} by month. Use the left and right arrow keys to read each month.`}
        onKeyDown={onKey}
        onFocus={() => setActive(a => a ?? points.length - 1)}
        onBlur={() => setActive(null)}
      >
        {width > 0 && (
          <svg width={width} height={H} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.28" />
                <stop offset="100%" stopColor={color} stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Recessive grid + y labels */}
            {ticks.map(t => (
              <g key={t}>
                <line x1={PAD.l} x2={width - PAD.r} y1={y(t)} y2={y(t)} stroke="rgba(235,234,234,0.07)" strokeWidth={1} />
                <text x={PAD.l - 10} y={y(t)} dy="0.32em" textAnchor="end" className="gc-axis">{formatCompact(t)}</text>
              </g>
            ))}

            {/* X labels */}
            {points.map((p, i) => (
              <text key={p.full} x={x(i)} y={H - 8} textAnchor={i === 0 && points.length > 1 ? "start" : i === points.length - 1 && points.length > 1 ? "end" : "middle"} className="gc-axis" dx={i === 0 && points.length > 1 ? -4 : i === points.length - 1 && points.length > 1 ? 4 : 0}>{p.label}</text>
            ))}

            <path d={area} fill={`url(#${gradId})`} />
            <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

            {/* Crosshair */}
            {active !== null && (
              <line x1={x(active)} x2={x(active)} y1={PAD.t} y2={y(0)} stroke="rgba(235,234,234,0.35)" strokeWidth={1} />
            )}

            {/* Markers with a surface ring */}
            {points.map((p, i) => (
              <circle
                key={p.full}
                cx={x(i)}
                cy={y(p.value)}
                r={active === i ? 6 : 4}
                fill={color}
                stroke="#131313"
                strokeWidth={2}
                style={{ transition: "r 0.15s ease" }}
              />
            ))}

            {/* Hit area: the whole plot, snapping to the nearest month */}
            <rect
              x={0}
              y={0}
              width={width}
              height={H}
              fill="transparent"
              onPointerMove={e => setActive(pickIndex(e.clientX, e.currentTarget.getBoundingClientRect()))}
              onPointerLeave={() => setActive(null)}
            />
          </svg>
        )}

        {tip && active !== null && (
          <div className="gc-tip" style={{ left: tipLeft, top: y(tip.value) }} role="status">
            <span className="gc-tip-value">{tip.value.toLocaleString("en-IN")}</span>
            <span className="gc-tip-label">
              <span className="gc-tip-key" style={{ background: color }} aria-hidden="true" />
              {title} · {tip.full}
            </span>
          </div>
        )}
      </div>

      {/* Same numbers as a table, for screen readers */}
      <table className="sr-only">
        <caption>{title} by month</caption>
        <thead><tr><th scope="col">Month</th><th scope="col">{title}</th></tr></thead>
        <tbody>
          {points.map(p => (
            <tr key={p.full}><th scope="row">{p.full}</th><td>{p.value.toLocaleString("en-IN")}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
