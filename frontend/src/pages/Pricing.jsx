import { useState } from 'react';
import { Check, ChevronDown, Minus } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import PricingCards, { BillingToggle } from '../components/pricing/PricingCards.jsx';

const COMPARISON = [
  ['Free courses', true, true, true],
  ['Preview lessons in every course', true, true, true],
  ['Progress tracking & dashboard', true, true, true],
  ['All paid courses', false, true, true],
  ['Certificates of completion', false, true, true],
  ['Downloadable resources', false, true, true],
  ['Priority instructor Q&A', false, true, true],
  ['Monthly 1:1 mentor session', false, false, true],
  ['Portfolio & career reviews', false, false, true],
  ['Team seats & reports', false, false, true],
];

const FAQ = [
  ['Can I switch plans later?', 'Yes. You can upgrade, downgrade or go back to Free at any time from this page or your profile. Changes take effect immediately.'],
  ['What happens to my courses if I downgrade?', 'Courses you are already enrolled in stay in your library with all your progress. New paid courses then need to be bought individually.'],
  ['Do I need a credit card for the Free plan?', 'No. Create an account with your email and start any free course straight away.'],
  ['Can I buy a single course instead of subscribing?', 'Yes. On the Free plan every paid course has a one-time price, and you keep lifetime access once you buy it.'],
  ['Is there a discount for teams?', 'Premium includes team seats and progress reports, so a lead can follow how every learner on the team is doing.'],
];

function Cell({ value }) {
  return value ? <Check size={18} className="cmp-yes" aria-label="Included" /> : <Minus size={18} className="cmp-no" aria-label="Not included" />;
}

export default function Pricing() {
  useDocumentTitle('Pricing');
  const [billing, setBilling] = useState('monthly');
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="pricing-page">
      <section className="page-hero page-hero--center">
        <div className="container">
          <h1>Pick the plan that fits how you learn</h1>
          <p>Start with free courses today. Upgrade when you want the whole catalog, certificates and mentoring.</p>
          <BillingToggle value={billing} onChange={setBilling} />
        </div>
      </section>

      <section className="container pricing-page__cards">
        <PricingCards billing={billing} />
      </section>

      <section className="section">
        <div className="container container--narrow">
          <h2 className="section-title">Compare plans</h2>
          <div className="table-wrap">
            <table className="compare-table">
              <thead>
                <tr><th scope="col">Feature</th><th scope="col">Free</th><th scope="col">Pro</th><th scope="col">Premium</th></tr>
              </thead>
              <tbody>
                {COMPARISON.map(([label, ...vals]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {vals.map((v, i) => <td key={i}><Cell value={v} /></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container container--narrow">
          <h2 className="section-title">Frequently asked questions</h2>
          <div className="faq">
            {FAQ.map(([q, a], i) => (
              <div key={q} className={`faq__item ${openFaq === i ? 'is-open' : ''}`}>
                <button aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                  {q}
                  <ChevronDown size={18} aria-hidden="true" />
                </button>
                {openFaq === i && <p>{a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
