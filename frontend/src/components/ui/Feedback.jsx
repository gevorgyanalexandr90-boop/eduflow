import { CircleAlert } from 'lucide-react';
import Button from './Button.jsx';

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="empty-state">
      {Icon && (
        <span className="empty-state__icon" aria-hidden="true">
          <Icon size={26} />
        </span>
      )}
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <EmptyState icon={CircleAlert} title="This page didn't load" action={onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}>
      {error?.message || 'An unexpected error occurred.'}
    </EmptyState>
  );
}
