import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Mail, User } from 'lucide-react';
import AuthShell from '../components/auth/AuthShell.jsx';
import PasswordStrength from '../components/auth/PasswordStrength.jsx';
import { Input } from '../components/ui/Field.jsx';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { isEmail, isStrongPassword } from '../utils/validation.js';

const PLANS = [
  { id: 'free', name: 'Free', price: '$0' },
  { id: 'pro', name: 'Pro', price: '$19/mo' },
  { id: 'premium', name: 'Premium', price: '$39/mo' },
];

export default function Register() {
  useDocumentTitle('Create your account');
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialPlan = PLANS.some((p) => p.id === params.get('plan')) ? params.get('plan') : 'free';

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', plan: initialPlan });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => {
    const { value } = e.target;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  function validate() {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter your full name';
    if (!isEmail(form.email)) next.email = 'Enter a valid email address';
    if (!isStrongPassword(form.password)) next.password = 'Your password needs to meet every requirement below';
    if (form.confirm !== form.password) next.confirm = "Passwords don't match";
    return next;
  }

  async function submit(e) {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const user = await register({ name: form.name.trim(), email: form.email.trim(), password: form.password, plan: form.plan });
      toast.success(`Account created. Welcome to EduFlow, ${user.name.split(' ')[0]}!`);
      const redirect = params.get('redirect');
      navigate(redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/dashboard', { replace: true });
    } catch (err) {
      if (err.errors && Object.keys(err.errors).length) setErrors(err.errors);
      setFormError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Free forever. Upgrade only when you need the full catalog.">
      <form className="auth-form" onSubmit={submit} noValidate>
        {formError && <div className="form-alert" role="alert">{formError}</div>}
        <Input label="Full name" icon={User} autoComplete="name" placeholder="Alex Morgan" value={form.name} onChange={set('name')} error={errors.name} />
        <Input label="Email" type="email" icon={Mail} autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set('email')} error={errors.email} />
        <Input label="Password" type="password" icon={Lock} autoComplete="new-password" placeholder="Create a password" value={form.password} onChange={set('password')} error={errors.password} />
        <PasswordStrength password={form.password} />
        <Input label="Confirm password" type="password" icon={Lock} autoComplete="new-password" placeholder="Repeat your password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} />

        <fieldset className="plan-picker">
          <legend>Plan</legend>
          <div>
            {PLANS.map((p) => (
              <label key={p.id} className={form.plan === p.id ? 'is-selected' : ''}>
                <input type="radio" name="plan" value={p.id} checked={form.plan === p.id} onChange={set('plan')} />
                <strong>{p.name}</strong>
                <span>{p.price}</span>
              </label>
            ))}
          </div>
          {form.plan !== 'free' && <p className="field__hint">Demo billing: no payment details needed. You can change plans any time.</p>}
        </fieldset>

        <Button type="submit" size="lg" block loading={loading}>Create account</Button>
      </form>
      <p className="auth__switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthShell>
  );
}
