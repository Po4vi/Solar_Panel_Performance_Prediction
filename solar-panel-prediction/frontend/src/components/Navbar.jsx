import { NavLink } from 'react-router-dom';
import { SunMedium } from 'lucide-react';

const links = [
  { to: '/', label: 'Home' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/dataset', label: 'Dataset' },
  { to: '/train', label: 'Train' },
  { to: '/predict', label: 'Predict' },
  { to: '/eda', label: 'EDA' },
  { to: '/performance', label: 'Performance' },
  { to: '/history', label: 'History' },
  { to: '/reports', label: 'Reports' },
];

export default function Navbar() {
  return (
    <header className="site-header sticky top-0 z-20">
      <div className="site-header-inner mx-auto flex max-w-7xl items-center justify-between px-4 md:px-6">
        <div className="site-brand flex items-center gap-2.5">
          <div className="site-brand-icon rounded-xl p-2">
            <SunMedium size={20} />
          </div>
          <div className="site-brand-copy">
            <p className="font-heading text-sm font-semibold">SolarScope</p>
            <p className="text-xs">Performance intelligence</p>
          </div>
        </div>
        <nav className="site-nav hidden flex-wrap items-center gap-1 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `site-nav-link rounded-lg px-2.5 py-2 text-xs font-semibold transition ${isActive ? 'site-nav-link-active' : ''}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="site-mobile-nav overflow-auto px-4 py-2 lg:hidden">
        <nav className="flex min-w-max items-center gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `site-nav-link rounded-lg px-3 py-1.5 text-xs font-semibold transition ${isActive ? 'site-nav-link-active' : ''}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
