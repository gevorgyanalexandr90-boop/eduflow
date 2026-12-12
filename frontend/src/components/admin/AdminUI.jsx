export function AdminHeader({ title, description, actions }) {
  return (
    <header className="admin-header">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="admin-header__actions">{actions}</div>}
    </header>
  );
}

export function KpiCard({ icon: Icon, label, value, sub, color = 'var(--primary)' }) {
  return (
    <div className="kpi" style={{ '--kpi-color': color }}>
      <div className="kpi__top">
        <span className="kpi__label">{label}</span>
        <span className="kpi__icon"><Icon size={18} aria-hidden="true" /></span>
      </div>
      <strong className="kpi__value">{value}</strong>
      {sub && <span className="kpi__sub">{sub}</span>}
    </div>
  );
}
