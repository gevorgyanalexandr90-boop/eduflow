import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, ChartColumn, FolderTree, LogOut, Menu, Users, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { Avatar, Logo } from '../ui/Misc.jsx';

const NAV = [
  { to: '/admin', label: 'Overview', icon: ChartColumn, end: true },
  { to: '/admin/courses', label: 'Courses & lessons', icon: BookOpen },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <div className={`admin-shell ${open ? 'is-nav-open' : ''}`}>
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div className="admin-sidebar__top">
          <Logo to="/admin" light />
          <span className="admin-sidebar__tag">Admin</span>
        </div>
        <nav>
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'is-active' : '')}>
              <Icon size={18} aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar__bottom">
          <NavLink to="/"><ArrowLeft size={18} aria-hidden="true" /> Back to site</NavLink>
          <div className="admin-sidebar__user">
            <Avatar name={user?.name} color={user?.avatar_color} size={36} />
            <div>
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
            <button
              className="icon-btn"
              onClick={() => {
                logout();
                navigate('/');
              }}
              aria-label="Sign out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
      {open && <div className="admin-scrim" onClick={() => setOpen(false)} />}
      <div className="admin-main">
        <div className="admin-topbar">
          <button className="icon-btn" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close navigation' : 'Open navigation'}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Logo to="/admin" />
        </div>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
