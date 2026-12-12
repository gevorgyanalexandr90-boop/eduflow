import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { initials } from '../../utils/format.js';
import logoMark from '../../assets/logo-mark.svg';

export function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className={`logo ${light ? 'logo--light' : ''}`} aria-label="EduFlow home">
      <img src={logoMark} alt="" width="32" height="32" />
      <span>EduFlow</span>
    </Link>
  );
}

export function Avatar({ name = '', color = '#635BFF', size = 40, className = '' }) {
  return (
    <span
      className={`avatar ${className}`}
      style={{ width: size, height: size, background: color, fontSize: Math.max(11, size * 0.38) }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

export function Badge({ children, tone = 'neutral', className = '' }) {
  return <span className={`badge badge--${tone} ${className}`}>{children}</span>;
}

/** Read-only star display; pass `onChange` for an interactive rating picker. */
export function StarRating({ value = 0, size = 16, onChange, showValue = false, count }) {
  const [hover, setHover] = useState(0);
  const interactive = Boolean(onChange);
  const display = hover || value;

  return (
    <span className={`stars ${interactive ? 'stars--interactive' : ''}`} onMouseLeave={() => setHover(0)}>
      {showValue && <strong className="stars__value">{Number(value).toFixed(1)}</strong>}
      <span className="stars__row" role={interactive ? 'radiogroup' : 'img'} aria-label={interactive ? 'Choose a rating' : `Rated ${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((n) => {
          const fill = Math.max(0, Math.min(1, display - (n - 1)));
          const star = (
            <span className="star" style={{ width: size, height: size }}>
              <Star size={size} className="star__bg" aria-hidden="true" />
              <span className="star__fg" style={{ width: `${fill * 100}%` }}>
                <Star size={size} aria-hidden="true" />
              </span>
            </span>
          );
          return interactive ? (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={value === n}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              onMouseEnter={() => setHover(n)}
              onFocus={() => setHover(n)}
              onBlur={() => setHover(0)}
              onClick={() => onChange(n)}
            >
              {star}
            </button>
          ) : (
            <span key={n}>{star}</span>
          );
        })}
      </span>
      {count !== undefined && <span className="stars__count">({count})</span>}
    </span>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  const items = [];
  for (let p = 1; p <= pages; p += 1) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) items.push(p);
    else if (items[items.length - 1] !== '…') items.push('…');
  }
  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="icon-btn" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        <ChevronLeft size={18} />
      </button>
      {items.map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="pagination__gap">…</span>
        ) : (
          <button key={p} className={`pagination__page ${p === page ? 'is-active' : ''}`} onClick={() => onChange(p)} aria-current={p === page ? 'page' : undefined}>
            {p}
          </button>
        )
      )}
      <button className="icon-btn" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Next page">
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}
