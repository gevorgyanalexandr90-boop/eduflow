import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../ui/Misc.jsx';
import { isEmail } from '../../utils/validation.js';

const COLUMNS = [
  {
    title: 'Learn',
    links: [
      { to: '/courses', label: 'All courses' },
      { to: '/courses?price=free', label: 'Free courses' },
      { to: '/courses?category=web-development', label: 'Web development' },
      { to: '/courses?category=artificial-intelligence', label: 'Artificial intelligence' },
      { to: '/courses?category=ui-ux-design', label: 'UI/UX design' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { to: '/pricing', label: 'Pricing' },
      { to: '/dashboard', label: 'Student dashboard' },
      { to: '/register', label: 'Create an account' },
      { to: '/login', label: 'Sign in' },
    ],
  },
  {
    title: 'Levels',
    links: [
      { to: '/courses?level=Beginner', label: 'Beginner' },
      { to: '/courses?level=Intermediate', label: 'Intermediate' },
      { to: '/courses?level=Advanced', label: 'Advanced' },
    ],
  },
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ type: '', message: '' });

  // There is no mailing-list backend, so the form says exactly that rather than pretending to subscribe.
  function onSubmit(e) {
    e.preventDefault();
    if (!isEmail(email)) return setState({ type: 'error', message: 'Enter a valid email address.' });
    try { localStorage.setItem('eduflow.newsletter', email.trim()); } catch { /* ignore */ }
    setState({ type: 'success', message: "Saved on this device. We'll use it when the newsletter launches." });
    setEmail('');
  }

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Logo light />
          <p>Practical, project-based courses taught by people who do the work every day.</p>
          <form className="footer__newsletter" onSubmit={onSubmit} noValidate>
            <label htmlFor="newsletter-email">Get new course announcements</label>
            <div>
              <input id="newsletter-email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              <button type="submit">Notify me</button>
            </div>
            {state.message && <p className={`footer__note footer__note--${state.type}`} role="status">{state.message}</p>}
          </form>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title} className="footer__col">
            <h3>{col.title}</h3>
            <ul>
              {col.links.map((l) => (
                <li key={l.label}><Link to={l.to}>{l.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} EduFlow. Built with React, Node.js & SQLite.</span>
        <span>Sample content for demonstration purposes.</span>
      </div>
    </footer>
  );
}
