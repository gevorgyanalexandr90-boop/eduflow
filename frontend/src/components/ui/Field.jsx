import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

function FieldShell({ id, label, hint, error, children, optional }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      {label && (
        <label htmlFor={id} className="field__label">
          {label}
          {optional && <span className="field__optional">Optional</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="field__error" id={`${id}-error`} role="alert">{error}</p>
      ) : (
        hint && <p className="field__hint" id={`${id}-hint`}>{hint}</p>
      )}
    </div>
  );
}

export function Input({ label, hint, error, optional, icon: Icon, type = 'text', className = '', ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
      <div className={`input-wrap ${Icon ? 'has-icon' : ''} ${isPassword ? 'has-toggle' : ''}`}>
        {Icon && <Icon className="input-wrap__icon" size={18} aria-hidden="true" />}
        <input
          id={id}
          type={isPassword && visible ? 'text' : type}
          className={`input ${className}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="input-wrap__toggle"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </FieldShell>
  );
}

export function Textarea({ label, hint, error, optional, rows = 4, ...props }) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
      <textarea id={id} rows={rows} className="input textarea" aria-invalid={Boolean(error)} {...props} />
    </FieldShell>
  );
}

export function Select({ label, hint, error, optional, options = [], placeholder, ...props }) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
      <select id={id} className="input select" aria-invalid={Boolean(error)} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </FieldShell>
  );
}

export function Toggle({ checked, onChange, label, description, disabled }) {
  const id = useId();
  return (
    <label className={`toggle ${disabled ? 'is-disabled' : ''}`} htmlFor={id}>
      <input id={id} type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle__track" aria-hidden="true"><span className="toggle__thumb" /></span>
      {(label || description) && (
        <span className="toggle__text">
          {label && <strong>{label}</strong>}
          {description && <small>{description}</small>}
        </span>
      )}
    </label>
  );
}
