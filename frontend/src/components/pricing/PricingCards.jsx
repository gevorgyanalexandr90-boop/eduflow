import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Minus } from 'lucide-react';
import { api } from '../../api/client.js';
import { useApi } from '../../hooks/useApi.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import Button from '../ui/Button.jsx';
import Modal from '../ui/Modal.jsx';
import { Skeleton } from '../ui/Spinner.jsx';

const RANK = { free: 0, pro: 1, premium: 2 };

export function BillingToggle({ value, onChange }) {
  return (
    <div className="billing-toggle" role="radiogroup" aria-label="Billing period">
      {['monthly', 'yearly'].map((v) => (
        <button key={v} role="radio" aria-checked={value === v} className={value === v ? 'is-active' : ''} onClick={() => onChange(v)}>
          {v === 'monthly' ? 'Monthly' : 'Yearly'}
          {v === 'yearly' && <span className="billing-toggle__save">Save 20%</span>}
        </button>
      ))}
    </div>
  );
}

export default function PricingCards({ billing = 'monthly' }) {
  const { data, loading } = useApi(() => api.plans(), []);
  const { user, setUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [pending, setPending] = useState(null);
  const [saving, setSaving] = useState(false);

  const plans = data?.plans || [];

  function choose(plan) {
    if (!user) return navigate(`/register?plan=${plan.id}`);
    if (user.plan === plan.id) return;
    setPending(plan);
  }

  async function confirmChange() {
    setSaving(true);
    try {
      const res = await api.me.changePlan(pending.id);
      setUser(res.user);
      toast.success(res.message);
      setPending(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="pricing-grid">
        {[0, 1, 2].map((i) => <Skeleton key={i} height={460} radius={24} />)}
      </div>
    );
  }

  const ctaLabel = (plan) => {
    if (!user) return plan.id === 'free' ? 'Start for free' : `Start with ${plan.name}`;
    if (user.plan === plan.id) return 'Your current plan';
    return RANK[plan.id] > RANK[user.plan] ? `Upgrade to ${plan.name}` : `Switch to ${plan.name}`;
  };

  return (
    <>
      <div className="pricing-grid">
        {plans.map((plan) => {
          const monthlyEquivalent = billing === 'yearly' ? Math.round(plan.yearly / 12) : plan.monthly;
          const isCurrent = user?.plan === plan.id;
          return (
            <article key={plan.id} className={`plan-card ${plan.highlight ? 'plan-card--highlight' : ''} ${isCurrent ? 'is-current' : ''}`}>
              {plan.highlight && <span className="plan-card__ribbon">Most popular</span>}
              <h3>{plan.name}</h3>
              <p className="plan-card__tagline">{plan.tagline}</p>
              <div className="plan-card__price">
                <strong>${monthlyEquivalent}</strong>
                <span>/ month</span>
              </div>
              <p className="plan-card__billing">
                {plan.monthly === 0 ? 'Free forever, no card required' : billing === 'yearly' ? `$${plan.yearly} billed once a year` : 'Billed monthly, cancel anytime'}
              </p>
              <Button
                block
                variant={plan.highlight ? 'primary' : isCurrent ? 'secondary' : 'dark'}
                disabled={isCurrent}
                onClick={() => choose(plan)}
              >
                {ctaLabel(plan)}
              </Button>
              <ul className="plan-card__features">
                {plan.features.map((f) => (
                  <li key={f}><Check size={17} aria-hidden="true" /> {f}</li>
                ))}
                {plan.limits.map((f) => (
                  <li key={f} className="is-limit"><Minus size={17} aria-hidden="true" /> {f}</li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>

      <Modal
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        title={pending ? `Switch to ${pending.name}?` : ''}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPending(null)}>Cancel</Button>
            <Button onClick={confirmChange} loading={saving}>Confirm plan change</Button>
          </>
        }
      >
        {pending && (
          <div className="plan-confirm">
            <p>
              Your plan changes from <strong>{user?.plan}</strong> to <strong>{pending.name}</strong> immediately.
              {pending.id !== 'free' ? ' Every paid course becomes available to you at no extra cost.' : " Courses you're already enrolled in stay in your library."}
            </p>
            <p className="notice">This is a demo billing flow: no payment details are collected and nothing is charged.</p>
          </div>
        )}
      </Modal>
    </>
  );
}
