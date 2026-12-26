import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';

export default function PublicHeader() {
  const { user } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <header className="public-header">
      <div className="container public-header-inner">
        <Link to="/" className="brand-mark" onClick={() => setOpen(false)}>
          <span className="brand-square" aria-hidden="true" />
          <span>{t.brand}</span>
        </Link>

        <nav className="public-nav" aria-label="Primary navigation">
          <a href="/#workflow">{t.nav.howItWorks}</a>
          <NavLink to="/analyze">{t.nav.analyze}</NavLink>
          <NavLink to="/resources">{t.nav.resources}</NavLink>
          <NavLink to="/privacy">{t.nav.privacy}</NavLink>
        </nav>

        <div className="public-header-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm hide-mobile"
            onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}
            aria-label="Toggle language"
          >
            {lang === 'en' ? 'नेपाली' : 'English'}
          </button>

          {user ? (
            <Link to="/dashboard" className="btn btn-primary btn-sm hide-mobile">
              {t.nav.dashboard}
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm hide-mobile">
                {t.nav.signIn}
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm hide-mobile">
                {t.nav.createCase}
              </Link>
            </>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mobile-drawer">
          <a href="/#workflow" onClick={() => setOpen(false)}>
            {t.nav.howItWorks}
          </a>
          <Link to="/analyze" onClick={() => setOpen(false)}>
            {t.nav.analyze}
          </Link>
          <Link to="/resources" onClick={() => setOpen(false)}>
            {t.nav.resources}
          </Link>
          <Link to="/privacy" onClick={() => setOpen(false)}>
            {t.nav.privacy}
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setLang(lang === 'en' ? 'ne' : 'en');
              setOpen(false);
            }}
          >
            {lang === 'en' ? 'Switch to नेपाली' : 'Switch to English'}
          </button>
          {user ? (
            <Link to="/dashboard" className="btn btn-primary" onClick={() => setOpen(false)}>
              {t.nav.dashboard}
            </Link>
          ) : (
            <div className="stack-sm">
              <Link to="/register" className="btn btn-primary" onClick={() => setOpen(false)}>
                {t.nav.createCase}
              </Link>
              <Link to="/login" className="btn btn-secondary" onClick={() => setOpen(false)}>
                {t.nav.signIn}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
