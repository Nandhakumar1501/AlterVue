import React from 'react';
import { AppShell } from '../components/layout/AppShell';
import { useAppStore } from '../stores/appStore';
import { api } from '../services/api';

export const SettingsPage: React.FC = () => {
  const {
    theme,
    setTheme,
    highContrast,
    setHighContrast,
    reducedMotion,
    setReducedMotion,
    fontScale,
    setFontScale,
    enhancedFocus,
    setEnhancedFocus,
    user,
  } = useAppStore();

  const handleClearHistory = async () => {
    if (!window.confirm('Delete all locally stored scan history and reports?')) return;
    await api.clearHistory();
    window.alert('Scan history cleared.');
  };

  return (
    <AppShell title="Settings & Personalization" breadcrumb="Settings">
      <div className="mx-auto max-w-3xl space-y-6">
        <section className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-6">
          <h2 className="font-heading text-lg font-bold">Account</h2>
          <p className="mt-1 text-sm text-[var(--av-text-secondary)]">
            Signed in as: <strong>{user?.fullName || 'Guest Reviewer'}</strong> ({user?.email || 'guest@altervue.local'})
          </p>
        </section>

        <section className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold">Appearance &amp; Accessibility</h2>

          <div className="flex items-center justify-between">
            <label htmlFor="set-theme" className="text-sm font-semibold">
              Theme
            </label>
            <select
              id="set-theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value as 'light' | 'dark')}
              className="h-9 rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-3 text-sm"
            >
              <option value="light">Light Theme</option>
              <option value="dark">Dark Theme</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="set-contrast" className="text-sm font-semibold">
              High Contrast Mode
            </label>
            <input
              id="set-contrast"
              type="checkbox"
              checked={highContrast}
              onChange={(e) => setHighContrast(e.target.checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="set-motion" className="text-sm font-semibold">
              Reduced Motion
            </label>
            <input
              id="set-motion"
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => setReducedMotion(e.target.checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="set-focus" className="text-sm font-semibold">
              Enhanced Focus Indicators
            </label>
            <input
              id="set-focus"
              type="checkbox"
              checked={enhancedFocus}
              onChange={(e) => setEnhancedFocus(e.target.checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="set-scale" className="text-sm font-semibold">
              Font Scaling
            </label>
            <select
              id="set-scale"
              value={fontScale}
              onChange={(e) => setFontScale(Number(e.target.value) as 100 | 110 | 125 | 150)}
              className="h-9 rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-3 text-sm"
            >
              <option value={100}>100% (Default)</option>
              <option value={110}>110%</option>
              <option value={125}>125%</option>
              <option value={150}>150%</option>
            </select>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-6">
          <h2 className="font-heading text-lg font-bold">Privacy &amp; Data Control</h2>
          <p className="mt-1 text-sm text-[var(--av-text-secondary)]">
            Clear locally stored scan history, screenshots, and generated reports.
          </p>
          <button
            type="button"
            onClick={() => void handleClearHistory()}
            className="mt-4 rounded-xl border border-[#B91C1C] px-4 py-2 text-xs font-bold text-[#B91C1C] hover:bg-red-50"
          >
            Delete Scan History
          </button>
        </section>
      </div>
    </AppShell>
  );
};
