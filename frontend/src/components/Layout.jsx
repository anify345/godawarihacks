import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  FolderOpen,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  SearchCode,
  ShieldAlert,
  BookOpen,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import PageTransition from './PageTransition';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = [
    { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { to: '/cases', label: t.nav.cases, icon: FolderOpen },
    { to: '/analyze', label: t.nav.threatAnalysis, icon: SearchCode },
    { to: '/sessions', label: t.nav.sessions, icon: KeyRound },
    { to: '/resources', label: t.nav.resources, icon: BookOpen },
    { to: '/privacy', label: t.nav.privacy, icon: ShieldAlert },
  ];

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Link to="/" className="sidebar-brand">
          <span className="brand-square" aria-hidden="true" />
          <span>{t.brand}</span>
        </Link>

        <nav className="sidebar-nav" aria-label="Workspace navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-link"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', width: '100%' }}
            onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}
          >
            <span>{lang === 'en' ? 'भाषा: नेपाली' : 'Language: English'}</span>
          </button>

          {user && (
            <div className="sidebar-user">
              <strong>{user.full_name}</strong>
              <span>{user.email}</span>
            </div>
          )}

          <button
            type="button"
            className="sidebar-link"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', width: '100%' }}
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>{t.nav.signOut}</span>
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-mobile-bar">
          <Link to="/dashboard" className="brand-mark" style={{ color: '#f4f2ed' }}>
            <span className="brand-square" aria-hidden="true" />
            <span>{t.brand}</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            style={{
              background: 'transparent',
              border: '1px solid #3a4249',
              color: '#f4f2ed',
              borderRadius: '4px',
              padding: '6px 8px',
              display: 'inline-flex',
              cursor: 'pointer',
            }}
            aria-label="Toggle workspace menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </header>

        {mobileOpen && (
          <div className="mobile-app-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) => (isActive ? 'active' : '')}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <button type="button" onClick={handleLogout}>
              <LogOut size={16} />
              <span>{t.nav.signOut}</span>
            </button>
          </div>
        )}

        <main className="app-content">
          <PageTransition routeKey={location.pathname}>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
