import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogOut, Menu, Search, Shield, User, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { Avatar, Logo } from '../ui/Misc.jsx';
import Button from '../ui/Button.jsx';

function NavSearch({ onDone }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  return (
    <form
      className="nav-search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        navigate(q.trim() ? `/courses?search=${encodeURIComponent(q.trim())}` : '/courses');
        setQ('');
        onDone?.();
      }}
    >
      <Search size={17} aria-hidden="true" />
      <input type="search" placeholder="Search courses" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search courses" />
    </form>
  );
}

function UserMenu({ user, isAdmin, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div className="user-menu" ref={ref}>
      <button className="user-menu__trigger" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu">
        <Avatar name={user.name} color={user.avatar_color} size={34} />
        <span className="user-menu__name">{user.name.split(' ')[0]}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <div className="user-menu__panel" role="menu">
          <div className="user-menu__head">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </div>
          <Link role="menuitem" to="/dashboard" onClick={() => setOpen(false)}><LayoutDashboard size={17} /> Dashboard</Link>
          <Link role="menuitem" to="/profile" onClick={() => setOpen(false)}><User size={17} /> Profile & plan</Link>
          {isAdmin && (
            <Link role="menuitem" to="/admin" onClick={() => setOpen(false)}><Shield size={17} /> Admin panel</Link>
          )}
          <button role="menuitem" onClick={onLogout}><LogOut size={17} /> Sign out</button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setMobileOpen(false), [location.pathname, location.search]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const links = [
    { to: '/courses', label: 'Courses' },
    { to: '/pricing', label: 'Pricing' },
    ...(user ? [{ to: '/dashboard', label: 'My learning' }] : []),
  ];

  return (
    <header className={`navbar ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container navbar__inner">
        <Logo />
        <nav className="navbar__links" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => `navbar__link ${isActive ? 'is-active' : ''}`}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="navbar__search"><NavSearch /></div>
        <div className="navbar__actions">
          {user ? (
            <UserMenu user={user} isAdmin={isAdmin} onLogout={handleLogout} />
          ) : (
            <>
              <Button variant="ghost" to="/login">Sign in</Button>
              <Button to="/register">Get started</Button>
            </>
          )}
        </div>
        <button className="navbar__burger icon-btn" onClick={() => setMobileOpen((o) => !o)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mobile-nav">
          <NavSearch onDone={() => setMobileOpen(false)} />
          <nav aria-label="Mobile">
            <NavLink to="/" end>Home</NavLink>
            {links.map((l) => <NavLink key={l.to} to={l.to}>{l.label}</NavLink>)}
            {user && <NavLink to="/profile">Profile & plan</NavLink>}
            {isAdmin && <NavLink to="/admin">Admin panel</NavLink>}
          </nav>
          <div className="mobile-nav__footer">
            {user ? (
              <>
                <div className="mobile-nav__user">
                  <Avatar name={user.name} color={user.avatar_color} size={40} />
                  <div><strong>{user.name}</strong><span>{user.email}</span></div>
                </div>
                <Button variant="secondary" block icon={LogOut} onClick={handleLogout}>Sign out</Button>
              </>
            ) : (
              <>
                <Button variant="secondary" block to="/login">Sign in</Button>
                <Button block to="/register">Get started</Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
