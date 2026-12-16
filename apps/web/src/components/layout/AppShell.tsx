import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileBarChart2,
  FolderKanban,
  History,
  LayoutDashboard,
  LogOut,
  Moon,
  PlusCircle,
  Search,
  Settings,
  Sparkles,
  Sun,
} from 'lucide-react';
import { AlterVueLogo } from '../brand/AlterVueLogo';
import { useAppStore } from '../../stores/appStore';

interface AppShellProps {
  title: string;
  breadcrumb?: string;
  activeScanId?: string;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  title,
  breadcrumb,
  activeScanId,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme, user, setUser } = useAppStore();

  const scanBase = activeScanId ? `/scan/${activeScanId}` : null;

  const sidebarGroups = [
    {
      heading: 'Workspace',
      items: [
        { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
        { label: 'New Scan', to: '/scan', icon: PlusCircle },
        { label: 'My Projects', to: '/projects', icon: FolderKanban },
      ],
    },
    {
      heading: 'Inspection',
      items: [
        {
          label: 'Simulation Studio',
          to: scanBase ? `${scanBase}/simulator` : '/demo',
          icon: Eye,
        },
        {
          label: 'Accessibility Issues',
          to: scanBase ? `${scanBase}/issues` : '/history',
          icon: AlertTriangle,
        },
        {
          label: 'AI Fixes',
          to: scanBase ? `${scanBase}/fixes` : '/history',
          icon: Sparkles,
        },
      ],
    },
    {
      heading: 'Library',
      items: [
        { label: 'Reports', to: '/reports', icon: FileBarChart2 },
        { label: 'Scan History', to: '/history', icon: History },
        { label: 'Settings', to: '/settings', icon: Settings },
      ],
    },
  ];

  const userInitials = user?.fullName
    ? user.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'GM';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/history?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--av-bg)] text-[var(--av-text)]">
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>

      {/* Desktop / Laptop Collapsible Sidebar */}
      <aside
        className={`hidden flex-col border-r border-[var(--av-border)] bg-[var(--av-surface)] transition-all duration-200 md:flex ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
        aria-label="Workspace navigation"
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--av-border)] px-4">
          <Link to="/" className="flex items-center overflow-hidden rounded-lg">
            <AlterVueLogo variant={collapsed ? 'icon' : 'navbar'} size={34} />
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--av-border)] text-[var(--av-text-secondary)] transition-colors hover:bg-[var(--av-bg-secondary)] hover:text-[var(--av-text)]"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto p-3">
          {sidebarGroups.map((group) => (
            <div key={group.heading}>
              {!collapsed && (
                <div className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-[var(--av-text-muted)]">
                  {group.heading}
                </div>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    location.pathname === item.to ||
                    (item.to !== '/' && location.pathname.startsWith(item.to) && item.to.length > 1);
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      title={collapsed ? item.label : undefined}
                      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                        active
                          ? 'bg-gradient-to-r from-[#FF6600]/15 to-[#FF6600]/5 text-[#C2410C] shadow-xs dark:from-[#FF6600]/20 dark:to-transparent dark:text-[#FF7A1A]'
                          : 'text-[var(--av-text-secondary)] hover:bg-[var(--av-bg-secondary)] hover:text-[var(--av-text)]'
                      }`}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#FF6600]"
                        />
                      )}
                      <Icon
                        className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-105 ${
                          active ? 'text-[#FF6600]' : ''
                        }`}
                        aria-hidden="true"
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-[var(--av-border)] p-3">
          {user ? (
            <button
              type="button"
              onClick={() => {
                setUser(null);
                navigate('/');
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--av-text-secondary)] transition-colors hover:bg-red-500/10 hover:text-[#B91C1C]"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!collapsed && <span>Sign Out</span>}
            </button>
          ) : (
            <Link
              to="/login"
              className="av-btn-primary flex w-full items-center justify-center rounded-xl px-3 py-2.5 text-sm"
            >
              {collapsed ? 'In' : 'Sign In'}
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 pb-16 md:pb-0">
        <header className="av-glass sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--av-border)] px-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--av-text-muted)]">
              <span>AlterVue</span>
              {breadcrumb && (
                <>
                  <span>/</span>
                  <span className="rounded-md bg-[var(--av-bg-secondary)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--av-text-secondary)]">
                    {breadcrumb}
                  </span>
                </>
              )}
            </div>
            <h1 className="truncate font-heading text-lg font-bold tracking-tight text-[var(--av-text)]">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <form onSubmit={handleSearchSubmit} className="hidden lg:block">
              <label htmlFor="workspace-search" className="sr-only">
                Search scans
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--av-text-muted)]" />
                <input
                  id="workspace-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search scans or URLs..."
                  className="h-9 w-60 rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] pl-9 pr-3 text-sm text-[var(--av-text)] placeholder:text-[var(--av-text-muted)] transition-all focus:w-72 focus:border-[#FF6600] focus:bg-[var(--av-surface)]"
                />
              </div>
            </form>

            <Link
              to="/scan"
              className="av-btn-primary hidden items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:inline-flex"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>New Scan</span>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] text-[var(--av-text)] transition-colors hover:bg-[var(--av-bg-secondary)]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-[#FFB020]" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to="/settings"
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] pl-1.5 pr-3 text-xs font-semibold transition-colors hover:bg-[var(--av-bg-secondary)]"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#FF6600]/15 text-[11px] font-bold text-[#C2410C] dark:text-[#FF7A1A]">
                {userInitials}
              </span>
              <span className="max-w-[110px] truncate">{user?.fullName || 'Guest Mode'}</span>
            </Link>
          </div>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile workspace navigation"
        className="av-glass fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-[var(--av-border)] px-2 md:hidden"
      >
        {[
          { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
          { label: 'Scan', to: '/scan', icon: PlusCircle },
          { label: 'Demo', to: '/demo', icon: Eye },
          { label: 'Reports', to: '/reports', icon: FileBarChart2 },
          { label: 'Settings', to: '/settings', icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.label}
              to={item.to}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
                active ? 'text-[#C2410C] dark:text-[#FF6600]' : 'text-[var(--av-text-muted)]'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};
