import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { logoutOfficial } from '../data/api';
import { clearSession, getRole } from '../data/session';
import { useSettings } from '../i18n/useSettings';
import Logo from './Logo';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const role = getRole();
  const { t, language, theme, toggleLanguage, toggleTheme } = useSettings();

  const links = [
    { to: '/issues', label: t.nav.issues },
    { to: '/priority', label: t.nav.priority },
    { to: '/mapa', label: t.nav.map },
    { to: '/petitions', label: t.nav.petitions },
    { to: '/about', label: t.nav.about },
    // only officials see their own page in the menu
    ...(role === 'official' ? [{ to: '/official', label: t.nav.official }] : []),
  ];

  // back to the "Citizen or Official?" screen
  function leave() {
    if (role === 'official') logoutOfficial().catch(() => {}); // the token is removed either way
    clearSession();
    navigate('/welcome');
  }

  // close the mobile menu after a link is clicked
  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="logo" aria-label={t.nav.home} onClick={closeMenu}>
          <Logo size={38} />
          <span>
            Komšo<strong>look</strong>
          </span>
        </Link>

        <div className="navbar__right">
          <nav className={`navbar__links ${menuOpen ? 'navbar__links--open' : ''}`} onClick={closeMenu}>
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active' : ''}`}
              >
                {link.label}
              </NavLink>
            ))}
            <Link to="/report" className="btn btn--primary navbar__cta">
              {t.nav.report}
            </Link>
          </nav>

          {/* language + theme switches stay visible on every screen size */}
          <div className="toggles">
            <button
              type="button"
              className="role-chip"
              onClick={leave}
              aria-label={role === 'official' ? t.nav.logout : t.nav.changeRole}
              title={role === 'official' ? t.nav.logout : t.nav.changeRole}
            >
              <span aria-hidden="true">{role === 'official' ? '🏛️' : '👤'}</span>
              <span className="role-chip__name">{role === 'official' ? t.nav.officialRole : t.nav.citizen}</span>
              <span className="role-chip__action">{role === 'official' ? t.nav.logout : t.nav.changeRole}</span>
            </button>
            <button
              type="button"
              className="toggle toggle--lang"
              onClick={toggleLanguage}
              aria-label={t.nav.switchLanguage}
              title={t.nav.switchLanguage}
            >
              <span className={language === 'bs' ? 'is-active' : ''}>BS</span>
              <span className={language === 'en' ? 'is-active' : ''}>EN</span>
            </button>
            <button
              type="button"
              className="toggle toggle--theme"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? t.nav.darkMode : t.nav.lightMode}
              title={theme === 'light' ? t.nav.darkMode : t.nav.lightMode}
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>

          <button
            className="navbar__toggle"
            aria-label={t.nav.toggleMenu}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
