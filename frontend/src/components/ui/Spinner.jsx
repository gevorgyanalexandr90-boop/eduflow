export default function Spinner({ size = 20, className = '' }) {
  return <span className={`spinner ${className}`} style={{ width: size, height: size }} role="status" aria-label="Loading" />;
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="page-loader">
      <Spinner size={32} />
      <span>{label}</span>
    </div>
  );
}

export function Skeleton({ height = 16, width = '100%', radius = 8, style }) {
  return <span className="skeleton" style={{ height, width, borderRadius: radius, ...style }} aria-hidden="true" />;
}
