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

  const sidebarItems = [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'New Scan', to: '/scan', icon: PlusCircle },
    { label: 'My Projects', to: '/projects', icon: FolderKanban },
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
    { label: 'Reports', to: '/reports', icon: FileBarChart2 },
    { label: 'Scan History', to: '/history', icon: History },
    { label: 'Settings', to: '/settings', icon: Settings },
  ];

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
          <Link to="/" className="flex items-center overflow-hidden">
            <AlterVueLogo variant={collapsed ? 'icon' : 'navbar'} size={34} />
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--av-border)] text-[var(--av-text-secondary)] hover:bg-[var(--av-bg-secondary)]"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active =
              location.pathname === item.to ||
              (item.to !== '/' && location.pathname.startsWith(item.to) && item.to.length > 1);
            return (
              <Link
                key={item.label}
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#FFF1E8] text-[#C2410C] dark:bg-[#FF6600]/15 dark:text-[#FF6600]'
                    : 'text-[var(--av-text-secondary)] hover:bg-[var(--av-bg-secondary)] hover:text-[var(--av-text)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--av-border)] p-3">
          {user ? (
            <button
              type="button"
              onClick={() => {
                setUser(null);
                navigate('/');
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[var(--av-text-secondary)] hover:bg-[var(--av-bg-secondary)] hover:text-[#B91C1C]"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!collapsed && <span>Sign Out</span>}
            </button>
          ) : (
            <Link
              to="/login"
              className="flex w-full items-center justify-center rounded-xl bg-[#101010] px-3 py-2 text-sm font-semibold text-white hover:bg-[#262626] dark:bg-[#FF6600] dark:text-[#101010]"
            >
              {collapsed ? 'In' : 'Sign In'}
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 pb-16 md:pb-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--av-border)] bg-[var(--av-surface)]/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="min-w-0">
            <div className="text-xs font-medium text-[var(--av-text-muted)]">
              AlterVue {breadcrumb ? `/ ${breadcrumb}` : ''}
            </div>
            <h1 className="truncate font-heading text-lg font-bold text-[var(--av-text)]">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <form onSubmit={handleSearchSubmit} className="hidden sm:block">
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
                  className="h-9 w-56 rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] pl-9 pr-3 text-sm text-[var(--av-text)] placeholder:text-[var(--av-text-muted)]"
                />
              </div>
            </form>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] hover:bg-[var(--av-bg-secondary)]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to="/settings"
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-3 text-xs font-semibold"
            >
              <span className="h-2 w-2 rounded-full bg-[#FF6600]" aria-hidden="true" />
              <span className="max-w-[110px] truncate">{user?.fullName || 'Guest Mode'}</span>
            </Link>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile workspace navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-[var(--av-border)] bg-[var(--av-surface)] px-2 md:hidden"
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
