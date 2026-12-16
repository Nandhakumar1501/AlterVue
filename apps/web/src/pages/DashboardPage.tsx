import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertOctagon,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Eye,
  FileBarChart2,
  FolderKanban,
  Globe,
  PlusCircle,
  SlidersHorizontal,
  Table as TableIcon,
} from 'lucide-react';
import { formatIndicatorLabel } from '@altervue/shared';
import { AppShell } from '../components/layout/AppShell';
import { api } from '../services/api';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [showTableAlt, setShowTableAlt] = useState(false);
  const [quickUrl, setQuickUrl] = useState('');
  const [quickError, setQuickError] = useState('');
  const [launching, setLaunching] = useState(false);

  const { data: scansData, isLoading: scansLoading } = useQuery({
    queryKey: ['scans'],
    queryFn: api.listScans,
  });

  const { data: projectsData } = useQuery({
    queryKey: ['projects'],
    queryFn: api.listProjects,
  });

  const scans = scansData?.scans ?? [];
  const projects = projectsData?.projects ?? [];
  const completedScans = scans.filter((s) => s.status === 'completed');
  const latestScan = completedScans[0];

  const totalCritical = completedScans.reduce((sum, s) => sum + s.criticalCount, 0);
  const totalVerified = completedScans.reduce(
    (sum, s) => sum + s.verifications.filter((v) => v.status === 'verified_fixed' || v.status === 'partially_improved').length,
    0
  );
  const pendingIssues = completedScans.reduce(
    (sum, s) => sum + s.issues.filter((i) => i.status === 'unverified').length,
    0
  );

  const severityChartData = latestScan
    ? [
        { name: 'Critical', count: latestScan.criticalCount },
        { name: 'Serious', count: latestScan.seriousCount },
        { name: 'Moderate', count: latestScan.moderateCount },
        { name: 'Minor', count: latestScan.minorCount },
        { name: 'Manual', count: latestScan.manualReviewCount },
      ]
    : [];

  const trendData = completedScans
    .slice(0, 8)
    .reverse()
    .map((s, idx) => ({
      label: `#${idx + 1}`,
      indicator: s.accessibilityIndicator ?? 0,
      critical: s.criticalCount,
    }));

  const handleQuickScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuickError('');
    if (!quickUrl.trim()) {
      setQuickError('Enter a website URL to scan (e.g. https://example.com).');
      return;
    }
    setLaunching(true);
    try {
      const { scan } = await api.createScan({ websiteUrl: quickUrl.trim(), viewport: 'desktop' });
      navigate(`/scan/${scan.id}/progress`);
    } catch (err) {
      setQuickError(err instanceof Error ? err.message : 'Unable to start scan.');
    } finally {
      setLaunching(false);
    }
  };

  const statCards = [
    {
      label: 'Projects',
      value: projects.length,
      icon: FolderKanban,
      badgeClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
    {
      label: 'Latest Indicator',
      value: latestScan ? formatIndicatorLabel(latestScan.accessibilityIndicator) : '—',
      icon: Activity,
      badgeClass: 'bg-[#FF6600]/15 text-[#C2410C] dark:text-[#FF7A1A]',
    },
    {
      label: 'Critical Issues',
      value: totalCritical,
      icon: AlertOctagon,
      badgeClass: 'bg-red-500/10 text-red-600 dark:text-red-400',
    },
    {
      label: 'Verified Fixes',
      value: totalVerified,
      icon: CheckCircle2,
      badgeClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Pending Issues',
      value: pendingIssues,
      icon: AlertOctagon,
      badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Completed Scans',
      value: completedScans.length,
      icon: BarChart3,
      badgeClass: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    },
  ];

  return (
    <AppShell title="Accessibility Overview" breadcrumb="Dashboard">
      {/* Modern Quick Launch Hero Bar */}
      <section className="av-card av-hero-mesh mb-6 p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF6600]/30 bg-[#FF6600]/10 px-3 py-1 text-xs font-semibold text-[#C2410C] dark:text-[#FF7A1A]">
              <Globe className="h-3.5 w-3.5" />
              <span>Instant WCAG 2.2 AA &amp; Vision Audit</span>
            </div>
            <h2 className="mt-2.5 font-heading text-xl font-extrabold tracking-tight sm:text-2xl">
              Launch a scan or explore perspectives
            </h2>
            <p className="mt-1 text-sm text-[var(--av-text-secondary)]">
              Paste any public URL to run an automated Playwright + axe-core inspection and preview 12 visual modes.
            </p>
          </div>

          <div className="flex flex-1 flex-col gap-3 lg:max-w-xl">
            <form onSubmit={handleQuickScan} className="flex flex-col gap-2.5 sm:flex-row">
              <label htmlFor="dashboard-quick-url" className="sr-only">
                Website URL to scan
              </label>
              <div className="relative flex-1">
                <Globe className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--av-text-muted)]" />
                <input
                  id="dashboard-quick-url"
                  type="text"
                  value={quickUrl}
                  onChange={(e) => setQuickUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="h-11 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] pl-10 pr-4 text-sm text-[var(--av-text)] placeholder:text-[var(--av-text-muted)] shadow-xs transition-colors focus:border-[#FF6600]"
                />
              </div>
              <button
                type="submit"
                disabled={launching}
                className="av-btn-primary inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm disabled:opacity-60"
              >
                <PlusCircle className="h-4 w-4" />
                <span>{launching ? 'Starting...' : 'Scan Now'}</span>
              </button>
            </form>
            {quickError && (
              <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                {quickError}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/scan"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--av-border)] bg-[var(--av-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--av-text-secondary)] transition-colors hover:border-[#FF6600]/40 hover:text-[var(--av-text)]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Advanced Options</span>
              </Link>
              <Link
                to="/demo"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--av-border)] bg-[var(--av-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--av-text-secondary)] transition-colors hover:border-[#FF6600]/40 hover:text-[var(--av-text)]"
              >
                <Eye className="h-3.5 w-3.5 text-[#FF6600]" />
                <span>NovaCart Simulator</span>
              </Link>
              <Link
                to="/reports"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--av-border)] bg-[var(--av-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--av-text-secondary)] transition-colors hover:border-[#FF6600]/40 hover:text-[var(--av-text)]"
              >
                <FileBarChart2 className="h-3.5 w-3.5" />
                <span>Reports</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="av-card av-card-interactive p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--av-text-muted)]">
                  {card.label}
                </span>
                <span className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${card.badgeClass}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-3 font-heading text-2xl font-extrabold tracking-tight tabular-nums">
                {card.value}
              </div>
            </div>
          );
        })}
      </div>

      {scansLoading ? (
        <div className="mt-8 rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-8 text-center text-sm text-[var(--av-text-muted)]">
          Loading scan analytics...
        </div>
      ) : completedScans.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-[var(--av-border)] bg-[var(--av-surface)] p-10 text-center">
          <h2 className="font-heading text-xl font-bold">No completed scans yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--av-text-secondary)]">
            Run your first real Playwright + axe-core scan on any public website or launch the
            bundled NovaCart demonstration store.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              to="/scan"
              className="av-btn-primary rounded-xl px-5 py-2.5 text-sm"
            >
              Start First Scan
            </Link>
            <Link
              to="/demo"
              className="rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--av-text)] transition-colors hover:bg-[var(--av-bg-secondary)]"
            >
              Try NovaCart Demo
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Charts with Accessible Table Toggle */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-bold">Scan Analytics</h2>
              <p className="text-xs text-[var(--av-text-muted)]">
                Severity breakdown and automated accessibility score trend
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setShowTableAlt(false)}
                aria-pressed={!showTableAlt}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  !showTableAlt
                    ? 'bg-[#101010] text-white dark:bg-[#FF6600] dark:text-[#101010]'
                    : 'text-[var(--av-text-secondary)] hover:text-[var(--av-text)]'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                <span>Charts</span>
              </button>
              <button
                type="button"
                onClick={() => setShowTableAlt(true)}
                aria-pressed={showTableAlt}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  showTableAlt
                    ? 'bg-[#101010] text-white dark:bg-[#FF6600] dark:text-[#101010]'
                    : 'text-[var(--av-text-secondary)] hover:text-[var(--av-text)]'
                }`}
              >
                <TableIcon className="h-3.5 w-3.5" />
                <span>Data Table</span>
              </button>
            </div>
          </div>

          {showTableAlt ? (
            <div className="av-card mt-3 overflow-x-auto p-4">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--av-border)] text-xs uppercase tracking-wider text-[var(--av-text-muted)]">
                    <th className="py-2.5 pr-4">Website</th>
                    <th className="py-2.5 pr-4">Indicator</th>
                    <th className="py-2.5 pr-4">Critical</th>
                    <th className="py-2.5 pr-4">Serious</th>
                    <th className="py-2.5">Manual Review</th>
                  </tr>
                </thead>
                <tbody>
                  {completedScans.map((s) => (
                    <tr key={s.id} className="border-b border-[var(--av-border)] last:border-0 hover:bg-[var(--av-bg-secondary)]/50">
                      <td className="py-2.5 pr-4 font-medium">{s.websiteUrl}</td>
                      <td className="py-2.5 pr-4 font-semibold">{formatIndicatorLabel(s.accessibilityIndicator)}</td>
                      <td className="py-2.5 pr-4">{s.criticalCount}</td>
                      <td className="py-2.5 pr-4">{s.seriousCount}</td>
                      <td className="py-2.5">{s.manualReviewCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-3 grid gap-6 lg:grid-cols-2">
              <div className="av-card p-5">
                <h3 className="font-heading text-sm font-bold">
                  Latest Scan Severity Distribution
                </h3>
                <div className="mt-4 h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={severityChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--av-border)" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--av-text-muted)' }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--av-text-muted)' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--av-surface)',
                          borderColor: 'var(--av-border)',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="count" fill="#FF6600" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="av-card p-5">
                <h3 className="font-heading text-sm font-bold">
                  Automated-Check Indicator Over Time
                </h3>
                <div className="mt-4 h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData}>
                      <defs>
                        <linearGradient id="indicatorFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#FF6600" stopOpacity={0.32} />
                          <stop offset="95%" stopColor="#FF6600" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--av-border)" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--av-text-muted)' }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--av-text-muted)' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--av-surface)',
                          borderColor: 'var(--av-border)',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="indicator"
                        stroke="#FF6600"
                        strokeWidth={3}
                        fill="url(#indicatorFill)"
                        dot={{ r: 4, fill: '#FF6600', strokeWidth: 2, stroke: '#FFFFFF' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* Recent Scans Table */}
          <div className="av-card mt-6 p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-lg font-bold">Recent Scans</h2>
                <p className="text-xs text-[var(--av-text-muted)]">
                  Jump back into any inspection workspace
                </p>
              </div>
              <Link
                to="/history"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2410C] hover:underline dark:text-[#FF7A1A]"
              >
                <span>View all</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--av-border)] text-[11px] font-bold uppercase tracking-wider text-[var(--av-text-muted)]">
                    <th className="py-2.5 pr-4">Website</th>
                    <th className="py-2.5 pr-4">Viewport</th>
                    <th className="py-2.5 pr-4">Indicator</th>
                    <th className="py-2.5 pr-4">Critical / Serious</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {scans.slice(0, 10).map((s) => {
                    const score = s.accessibilityIndicator ?? 0;
                    const scoreBadge =
                      score >= 80
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : score >= 50
                          ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                          : 'bg-red-500/10 text-red-700 dark:text-red-400';

                    return (
                      <tr
                        key={s.id}
                        className="border-b border-[var(--av-border)] last:border-0 transition-colors hover:bg-[var(--av-bg-secondary)]/50"
                      >
                        <td className="py-3.5 pr-4 font-semibold">
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--av-bg-secondary)] text-[var(--av-text-muted)]">
                              <Globe className="h-3.5 w-3.5" />
                            </span>
                            <span className="max-w-[260px] truncate">{s.websiteUrl}</span>
                          </div>
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className="rounded-md bg-[var(--av-bg-secondary)] px-2 py-0.5 text-xs font-medium capitalize text-[var(--av-text-secondary)]">
                            {s.viewport.preset}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className={`inline-flex rounded-lg px-2.5 py-0.5 text-xs font-bold tabular-nums ${scoreBadge}`}>
                            {formatIndicatorLabel(s.accessibilityIndicator)}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 tabular-nums">
                          <span className="inline-flex items-center gap-1 rounded-md bg-red-500/10 px-2 py-0.5 text-xs font-semibold text-[#B91C1C] dark:text-red-400">
                            {s.criticalCount} crit
                          </span>{' '}
                          <span className="inline-flex items-center gap-1 rounded-md bg-orange-500/10 px-2 py-0.5 text-xs font-semibold text-[#C2410C] dark:text-orange-400">
                            {s.seriousCount} ser
                          </span>
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--av-border)] bg-[var(--av-bg)] px-2.5 py-0.5 text-xs font-medium capitalize">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                s.status === 'completed'
                                  ? 'bg-emerald-500'
                                  : s.status === 'running'
                                    ? 'animate-pulse bg-[#FF6600]'
                                    : 'bg-red-500'
                              }`}
                            />
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <Link
                            to={s.status === 'completed' ? `/scan/${s.id}/overview` : `/scan/${s.id}/progress`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--av-border)] bg-[var(--av-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--av-text)] transition-colors hover:border-[#FF6600] hover:text-[#C2410C] dark:hover:text-[#FF7A1A]"
                          >
                            <span>Open Workspace</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
};
