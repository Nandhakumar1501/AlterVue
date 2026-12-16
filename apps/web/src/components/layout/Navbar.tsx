import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { AlterVueLogo } from '../brand/AlterVueLogo';
import { useAppStore } from '../../stores/appStore';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme, user } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Features', href: '/#features' },
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'Simulator', href: '/demo' },
    { label: 'About', href: '/about' },
  ];

  return (
    <header className="av-glass sticky top-0 z-40 border-b border-[var(--av-border)]">
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 rounded-lg focus-visible:outline-none">
          <AlterVueLogo variant="navbar" />
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-[var(--av-border)] bg-[var(--av-bg)]/80 p-1 md:flex" aria-label="Primary">
          {navLinks.map((item) => {
            const active = location.pathname === item.href;
            return item.href.startsWith('/#') ? (
              <a
                key={item.label}
                href={item.href}
                className="rounded-full px-3.5 py-1.5 text-sm font-medium text-[var(--av-text-secondary)] transition-colors hover:bg-[var(--av-surface)] hover:text-[#C2410C] dark:hover:text-[#FF7A1A]"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                to={item.href}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-[var(--av-surface)] text-[#C2410C] shadow-xs dark:text-[#FF7A1A]'
                    : 'text-[var(--av-text-secondary)] hover:bg-[var(--av-surface)] hover:text-[#C2410C] dark:hover:text-[#FF7A1A]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] text-[var(--av-text)] transition-colors hover:bg-[var(--av-bg-secondary)]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-[#FFB020]" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link
            to={user ? '/dashboard' : '/login'}
            className="rounded-xl px-3.5 py-2 text-sm font-semibold text-[var(--av-text)] transition-colors hover:bg-[var(--av-bg-secondary)]"
          >
            {user ? 'Dashboard' : 'Sign In'}
          </Link>
          <Link
            to="/scan"
            className="av-btn-primary rounded-xl px-4 py-2 text-sm"
          >
            Start Free Scan
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--av-border)] md:hidden"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((o) => !o)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--av-border)] bg-[var(--av-surface)] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[var(--av-text)] hover:bg-[var(--av-bg-secondary)]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-2 border-t border-[var(--av-border)] pt-3">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--av-border)]"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <Link
                to={user ? '/dashboard' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg border border-[var(--av-border)] py-2 text-center text-sm font-semibold"
              >
                {user ? 'Dashboard' : 'Sign In'}
              </Link>
              <Link
                to="/scan"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg bg-[#FF6600] py-2 text-center text-sm font-bold text-[#101010]"
              >
                Start Scan
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
