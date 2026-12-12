import { Logo } from '../ui/Misc.jsx';
import CourseCover from '../course/CourseCover.jsx';

const COLLAGE = [
  { id: 1, theme: 0, category: { color: '#635BFF', icon: 'Code2' } },
  { id: 2, theme: 5, category: { color: '#8B5CF6', icon: 'Brain' } },
  { id: 3, theme: 3, category: { color: '#0EA5E9', icon: 'BarChart3' } },
  { id: 4, theme: 7, category: { color: '#E5487A', icon: 'PenTool' } },
];

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="auth">
      <div className="auth__form-side">
        <Logo />
        <div className="auth__form-wrap">
          <h1>{title}</h1>
          {subtitle && <p className="auth__subtitle">{subtitle}</p>}
          {children}
        </div>
        <p className="auth__legal">Passwords are hashed before they are stored, never kept as plain text.</p>
      </div>
      <aside className="auth__brand-side" aria-hidden="true">
        <div className="auth__collage">
          {COLLAGE.map((c) => <CourseCover key={c.id} course={c} size="sm" />)}
        </div>
        <blockquote>
          <p>“I finished the React course in five weeks of evenings and shipped my first freelance project the month after.”</p>
          <footer>
            <strong>Priya Sharma</strong>
            <span>Front-end developer, career switcher</span>
          </footer>
        </blockquote>
      </aside>
    </div>
  );
}
