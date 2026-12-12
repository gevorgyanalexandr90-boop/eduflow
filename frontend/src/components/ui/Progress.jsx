export function ProgressBar({ value = 0, size = 'md', tone = 'primary', label, showValue = false }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={`progress progress--${size}`}>
      {(label || showValue) && (
        <div className="progress__meta">
          {label && <span>{label}</span>}
          {showValue && <strong>{v}%</strong>}
        </div>
      )}
      <div className="progress__track" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label || 'Progress'}>
        <span className={`progress__fill progress__fill--${tone}`} style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}

export function ProgressRing({ value = 0, size = 120, stroke = 10, color = 'var(--primary)', track = 'var(--line)', children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="progress-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (v / 100) * c}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="progress-ring__value"
        />
      </svg>
      <div className="progress-ring__label">{children ?? `${Math.round(v)}%`}</div>
    </div>
  );
}
