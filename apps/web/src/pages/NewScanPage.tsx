import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, Laptop, Shield, Smartphone, Tablet } from 'lucide-react';
import type { ViewportPreset } from '@altervue/shared';
import { AppShell } from '../components/layout/AppShell';
import { api } from '../services/api';

export const NewScanPage: React.FC = () => {
  const navigate = useNavigate();
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [projectName, setProjectName] = useState('');
  const [viewport, setViewport] = useState<ViewportPreset>('desktop');
  const [wcagTarget, setWcagTarget] = useState<'WCAG22AA' | 'WCAG21AA' | 'WCAG2AA'>('WCAG22AA');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const launchScan = async (targetUrl: string, defaultProject?: string) => {
    setError('');
    setSubmitting(true);
    try {
      const { scan } = await api.createScan({
        websiteUrl: targetUrl,
        projectName: projectName.trim() || defaultProject,
        viewport,
        wcagTarget,
      });
      navigate(`/scan/${scan.id}/progress`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start scan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void launchScan(websiteUrl);
  };

  return (
    <AppShell title="New Accessibility Scan" breadcrumb="Scanner">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-heading text-xl font-bold">Configure Website Scan</h2>
              <p className="mt-1 text-sm text-[var(--av-text-secondary)]">
                Launches an isolated Playwright browser context, captures a full-page screenshot,
                and runs axe-core + keyboard + semantic analysis.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div>
              <label htmlFor="scan-url" className="block text-sm font-semibold">
                Website URL
              </label>
              <div className="relative mt-1.5">
                <Globe className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[var(--av-text-muted)]" />
                <input
                  id="scan-url"
                  type="text"
                  required
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="h-11 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] pl-10 pr-4 text-sm"
                />
              </div>
              <p className="mt-1.5 text-xs text-[var(--av-text-muted)]">
                Only authorized public HTTP/HTTPS URLs are permitted. Private and localhost IPs are blocked.
              </p>
            </div>

            <div>
              <label htmlFor="scan-project-name" className="block text-sm font-semibold">
                Project Name (Optional)
              </label>
              <input
                id="scan-project-name"
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. Marketing Site Audit"
                className="mt-1.5 h-11 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-3.5 text-sm"
              />
            </div>

            <div>
              <span className="block text-sm font-semibold">Viewport Preset</span>
              <div className="mt-2 grid grid-cols-3 gap-3">
                {[
                  { id: 'desktop' as const, label: 'Desktop', sub: '1366 × 768', icon: Laptop },
                  { id: 'tablet' as const, label: 'Tablet', sub: '768 × 1024', icon: Tablet },
                  { id: 'mobile' as const, label: 'Mobile', sub: '390 × 844', icon: Smartphone },
                ].map((vp) => {
                  const Icon = vp.icon;
                  const active = viewport === vp.id;
                  return (
                    <button
                      key={vp.id}
                      type="button"
                      onClick={() => setViewport(vp.id)}
                      aria-pressed={active}
                      className={`flex flex-col items-center rounded-xl border p-3.5 text-center transition-colors ${
                        active
                          ? 'border-[#FF6600] bg-[#FFF7ED] text-[#101010]'
                          : 'border-[var(--av-border)] bg-[var(--av-bg)] hover:bg-[var(--av-bg-secondary)]'
                      }`}
                    >
                      <Icon className="h-5 w-5 text-[#C2410C]" />
                      <span className="mt-1.5 text-sm font-bold">{vp.label}</span>
                      <span className="text-xs text-[var(--av-text-muted)]">{vp.sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="wcag-target" className="block text-sm font-semibold">
                Accessibility Target
              </label>
              <select
                id="wcag-target"
                value={wcagTarget}
                onChange={(e) => setWcagTarget(e.target.value as 'WCAG22AA' | 'WCAG21AA' | 'WCAG2AA')}
                className="mt-1.5 h-11 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-3.5 text-sm"
              >
                <option value="WCAG22AA">WCAG 2.2 Level AA (Recommended)</option>
                <option value="WCAG21AA">WCAG 2.1 Level AA</option>
                <option value="WCAG2AA">WCAG 2.0 Level AA</option>
              </select>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-[#B91C1C]/30 bg-red-50 p-3 text-sm font-medium text-[#B91C1C]">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="h-11 rounded-xl bg-[#FF6600] px-6 text-sm font-bold text-[#101010] hover:bg-[#FF7A1A] disabled:opacity-60"
              >
                {submitting ? 'Launching Playwright...' : 'Start Accessibility Scan'}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => void launchScan('demo://novacart', 'NovaCart Demo Store')}
                className="h-11 rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] px-5 text-sm font-semibold hover:bg-[var(--av-bg-secondary)]"
              >
                Scan Bundled NovaCart Demo
              </button>
            </div>
          </form>

          <div className="mt-6 flex items-start gap-3 rounded-xl bg-[var(--av-bg)] p-4 text-xs text-[var(--av-text-secondary)]">
            <Shield className="h-4 w-4 shrink-0 text-[#C2410C]" />
            <p>
              Automated checks identify programmatic violations only and do not represent full WCAG
              certification. Incomplete checks are flagged separately for manual review.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
