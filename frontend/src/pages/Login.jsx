import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import AuthShell from '../components/auth/AuthShell.jsx';
import { Input } from '../components/ui/Field.jsx';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { isEmail } from '../utils/validation.js';

const DEMO = {
  student: { email: 'student@eduflow.dev', password: 'Student@2026' },
  admin: { email: 'admin@eduflow.dev', password: 'Admin@2026' },
};

/** Only allow redirects to paths inside this app. */
const safeRedirect = (value) => (value && value.startsWith('/') && !value.startsWith('//') ? value : null);

export default function Login() {
  useDocumentTitle('Sign in');
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    const next = {};
    if (!isEmail(form.email)) next.email = 'Enter a valid email address';
    if (!form.password) next.password = 'Enter your password';
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const user = await login(form.email.trim(), form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(safeRedirect(params.get('redirect')) || (user.role === 'admin' ? '/admin' : '/dashboard'), { replace: true });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to pick up where you left off.">
      <form className="auth-form" onSubmit={submit} noValidate>
        {formError && <div className="form-alert" role="alert">{formError}</div>}
        <Input label="Email" type="email" icon={Mail} autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set('email')} error={errors.email} />
        <Input label="Password" type="password" icon={Lock} autoComplete="current-password" placeholder="Your password" value={form.password} onChange={set('password')} error={errors.password} />
        <Button type="submit" size="lg" block loading={loading}>Sign in</Button>
      </form>

      <div className="demo-box">
        <p>Exploring the demo? Fill in a sample account:</p>
        <div>
          <button type="button" onClick={() => { setForm(DEMO.student); setErrors({}); }}>Student account</button>
          <button type="button" onClick={() => { setForm(DEMO.admin); setErrors({}); }}>Admin account</button>
        </div>
      </div>

      <p className="auth__switch">
        New to EduFlow? <Link to={`/register${params.get('redirect') ? `?redirect=${encodeURIComponent(params.get('redirect'))}` : ''}`}>Create a free account</Link>
      </p>
    </AuthShell>
  );
}
