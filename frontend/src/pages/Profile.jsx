import { useState } from 'react';
import { CalendarDays, Crown, Lock, Mail, ShieldCheck } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { Input, Textarea } from '../components/ui/Field.jsx';
import { Avatar, Badge } from '../components/ui/Misc.jsx';
import PasswordStrength from '../components/auth/PasswordStrength.jsx';
import Button from '../components/ui/Button.jsx';
import { formatDate } from '../utils/format.js';
import { isStrongPassword } from '../utils/validation.js';

const PLAN_NAMES = { free: 'Free', pro: 'Pro', premium: 'Premium' };

function ProfileForm() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, headline: user.headline || '', bio: user.bio || '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const dirty = form.name !== user.name || form.headline !== (user.headline || '') || form.bio !== (user.bio || '');

  async function submit(e) {
    e.preventDefault();
    if (form.name.trim().length < 2) return setErrors({ name: 'Enter your full name' });
    setSaving(true);
    try {
      const { user: updated } = await api.me.updateProfile({ name: form.name.trim(), headline: form.headline.trim(), bio: form.bio.trim() });
      setUser(updated);
      setErrors({});
      toast.success('Profile saved');
    } catch (err) {
      setErrors(err.errors || {});
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="panel" onSubmit={submit} noValidate>
      <div className="panel__head"><h2>Profile details</h2></div>
      <div className="form-grid">
        <Input label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} maxLength={60} />
        <Input label="Headline" optional placeholder="e.g. Junior Front-End Developer" value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} error={errors.headline} maxLength={100} />
      </div>
      <Textarea label="Bio" optional placeholder="Tell other learners a little about yourself" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} error={errors.bio} maxLength={500} hint={`${form.bio.length}/500`} />
      <div className="form-actions">
        <Button type="submit" loading={saving} disabled={!dirty}>Save changes</Button>
      </div>
    </form>
  );
}

function PasswordForm() {
  const toast = useToast();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const next = {};
    if (!form.currentPassword) next.currentPassword = 'Enter your current password';
    if (!isStrongPassword(form.newPassword)) next.newPassword = 'Your new password needs to meet every requirement';
    if (form.confirm !== form.newPassword) next.confirm = "Passwords don't match";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await api.me.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password updated');
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setErrors(err.errors || { currentPassword: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="panel" onSubmit={submit} noValidate>
      <div className="panel__head"><h2>Change password</h2></div>
      <Input label="Current password" type="password" icon={Lock} autoComplete="current-password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} error={errors.currentPassword} />
      <div className="form-grid">
        <Input label="New password" type="password" icon={Lock} autoComplete="new-password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} error={errors.newPassword} />
        <Input label="Confirm new password" type="password" icon={Lock} autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} error={errors.confirm} />
      </div>
      {form.newPassword && <PasswordStrength password={form.newPassword} />}
      <div className="form-actions">
        <Button type="submit" loading={saving}>Update password</Button>
      </div>
    </form>
  );
}

export default function Profile() {
  useDocumentTitle('Profile');
  const { user } = useAuth();

  return (
    <div className="container profile">
      <aside className="profile-card">
        <Avatar name={user.name} color={user.avatar_color} size={88} />
        <h1>{user.name}</h1>
        {user.headline && <p className="text-muted">{user.headline}</p>}
        <div className="profile-card__badges">
          <Badge tone={user.plan === 'free' ? 'neutral' : 'primary'}><Crown size={13} aria-hidden="true" /> {PLAN_NAMES[user.plan]} plan</Badge>
          {user.role !== 'student' && <Badge tone="dark"><ShieldCheck size={13} aria-hidden="true" /> {user.role}</Badge>}
        </div>
        <ul className="profile-card__facts">
          <li><Mail size={16} aria-hidden="true" /> {user.email}</li>
          <li><CalendarDays size={16} aria-hidden="true" /> Member since {formatDate(user.created_at, { month: 'long', year: 'numeric' })}</li>
        </ul>
        {user.bio && <p className="profile-card__bio">{user.bio}</p>}
        <div className="profile-card__plan">
          <strong>{user.plan === 'free' ? 'Unlock every course' : `You're on ${PLAN_NAMES[user.plan]}`}</strong>
          <p>{user.plan === 'free' ? 'Pro gives you the full catalog, certificates and priority Q&A.' : 'All paid courses are included in your plan.'}</p>
          <Button size="sm" variant={user.plan === 'free' ? 'primary' : 'secondary'} to="/pricing" block>
            {user.plan === 'free' ? 'See plans' : 'Manage plan'}
          </Button>
        </div>
      </aside>
      <div className="profile__forms">
        <ProfileForm />
        <PasswordForm />
      </div>
    </div>
  );
}
