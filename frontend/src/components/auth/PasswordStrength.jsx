import { Check, Circle } from 'lucide-react';
import { PASSWORD_RULES, passwordScore } from '../../utils/validation.js';

const LABELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];

export default function PasswordStrength({ password = '' }) {
  const score = passwordScore(password);
  return (
    <div className="pw-strength" aria-live="polite">
      <div className="pw-strength__bar" data-score={score}>
        {[0, 1, 2, 3].map((i) => <span key={i} className={i < score ? 'is-on' : ''} />)}
      </div>
      <span className="pw-strength__label">{password ? LABELS[score] : 'Password strength'}</span>
      <ul className="pw-strength__rules">
        {PASSWORD_RULES.map((r) => {
          const ok = r.test(password);
          return (
            <li key={r.id} className={ok ? 'is-met' : ''}>
              {ok ? <Check size={14} aria-hidden="true" /> : <Circle size={14} aria-hidden="true" />}
              {r.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
