import { useState } from 'react';
import { Link, LangSwitcher, useBarePath, useT } from '../i18n/I18n';
import Logo from './Logo';
import './Navbar.css';

const NAV = [
  { label:'Company', href:'/company' },
  { label:'Products', href:'/products' },
  { label:'Species', href:'/species' },
  { label:'News', href:'/news' },
  { label:'Shop', href:'/shop', badge:'Soon' },
  { label:'Contact', href:'/contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = useBarePath();
  const t = useT();

  return (
    <header className="site-header">
      {/* Top utility bar */}
      <div className="topbar">
        <div className="topbar-inner">
          <span className="topbar-entity">Berg+Schmidt India Pvt. Ltd.</span>
          <div className="topbar-links">
            <a href="https://an.berg-schmidt.com" target="_blank" rel="noreferrer">{t('Global Site')}</a>
            <span className="topbar-sep">|</span>
            <Link to="/contact">{t('Enquire')}</Link>
            <LangSwitcher />
          </div>
        </div>
      </div>

      {/* Main nav - always solid white, always visible */}
      <nav className="sticky-nav">
        <div className="sticky-nav-logo">
          <Link to="/"><Logo size="sm" /></Link>
        </div>
        <ul className={`sticky-nav-links${open ? ' open' : ''}`}>
          {NAV.map(({ label, href, badge }) => (
            <li key={href}>
              <Link
                to={href}
                className={pathname.startsWith(href) ? 'active' : ''}
                onClick={() => setOpen(false)}
              >
                {t(label)}{badge && <span className="nav-badge">{t(badge)}</span>}
              </Link>
            </li>
          ))}
        </ul>
        <button className={`burger${open ? ' open' : ''}`} onClick={() => setOpen(o => !o)} aria-label={t('Toggle menu')}>
          <span /><span /><span />
        </button>
      </nav>
    </header>
  );
}
