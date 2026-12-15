import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  Eye,
  FileBarChart2,
  FolderKanban,
  PlusCircle,
  Table as TableIcon,
} from 'lucide-react';
import { formatIndicatorLabel } from '@altervue/shared';
import { AppShell } from '../components/layout/AppShell';
import { api } from '../services/api';

export const DashboardPage: React.FC = () => {
  const [showTableAlt, setShowTableAlt] = useState(false);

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

  return (
    <AppShell title="Accessibility Overview" breadcrumb="Dashboard">
      {/* Quick Actions */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/scan"
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF6600] px-4 py-2.5 text-sm font-bold text-[#101010] hover:bg-[#FF7A1A]"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Scan a Website</span>
          </Link>
          <Link
            to="/demo"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] px-4 py-2.5 text-sm font-semibold hover:bg-[var(--av-bg-secondary)]"
          >
            <Eye className="h-4 w-4 text-[#C2410C]" />
            <span>Open NovaCart Simulator</span>
          </Link>
          <Link
            to="/reports"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] px-4 py-2.5 text-sm font-semibold hover:bg-[var(--av-bg-secondary)]"
          >
            <FileBarChart2 className="h-4 w-4" />
            <span>Reports</span>
          </Link>
        </div>
      </div>

      {/* 6 Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {[
          { label: 'Projects', value: projects.length, icon: FolderKanban },
          {
            label: 'Latest Indicator',
            value: latestScan ? formatIndicatorLabel(latestScan.accessibilityIndicator) : '—',
            icon: Activity,
          },
          { label: 'Critical Issues', value: totalCritical, icon: AlertOctagon },
          { label: 'Verified Fixes', value: totalVerified, icon: CheckCircle2 },
          { label: 'Pending Issues', value: pendingIssues, icon: AlertOctagon },
          { label: 'Completed Scans', value: completedScans.length, icon: Activity },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4"
            >
              <div className="flex items-center justify-between text-xs font-medium text-[var(--av-text-muted)]">
                <span>{card.label}</span>
                <Icon className="h-4 w-4 text-[#C2410C] dark:text-[#FF6600]" aria-hidden="true" />
              </div>
              <div className="mt-2 font-heading text-2xl font-extrabold">{card.value}</div>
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
              className="rounded-xl bg-[#FF6600] px-5 py-2.5 text-sm font-bold text-[#101010]"
            >
              Start First Scan
            </Link>
            <Link
              to="/demo"
              className="rounded-xl border border-[var(--av-border)] px-5 py-2.5 text-sm font-semibold"
            >
              Try NovaCart Demo
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Charts with Accessible Table Toggle */}
          <div className="mt-6 flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold">Scan Analytics</h2>
            <button
              type="button"
              onClick={() => setShowTableAlt((t) => !t)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--av-border)] bg-[var(--av-surface)] px-3 py-1.5 text-xs font-semibold"
            >
              <TableIcon className="h-3.5 w-3.5" />
              <span>{showTableAlt ? 'Show Charts' : 'Show Accessible Data Table'}</span>
            </button>
          </div>

          {showTableAlt ? (
            <div className="mt-3 overflow-x-auto rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--av-border)]">
                    <th className="py-2 pr-4">Website</th>
                    <th className="py-2 pr-4">Indicator</th>
                    <th className="py-2 pr-4">Critical</th>
                    <th className="py-2 pr-4">Serious</th>
                    <th className="py-2">Manual Review</th>
                  </tr>
                </thead>
                <tbody>
                  {completedScans.map((s) => (
                    <tr key={s.id} className="border-b border-[var(--av-border)] last:border-0">
                      <td className="py-2 pr-4 font-medium">{s.websiteUrl}</td>
                      <td className="py-2 pr-4">{formatIndicatorLabel(s.accessibilityIndicator)}</td>
                      <td className="py-2 pr-4">{s.criticalCount}</td>
                      <td className="py-2 pr-4">{s.seriousCount}</td>
                      <td className="py-2">{s.manualReviewCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-3 grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-5">
                <h3 className="font-heading text-sm font-bold">
                  Latest Scan Severity Distribution
                </h3>
                <div className="mt-4 h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={severityChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#FF6600" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-5">
                <h3 className="font-heading text-sm font-bold">
                  Automated-Check Indicator Over Time
                </h3>
                <div className="mt-4 h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="indicator"
                        stroke="#FF6600"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* Recent Scans Table */}
          <div className="mt-6 rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-5">
            <h2 className="font-heading text-lg font-bold">Recent Scans</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--av-border)] text-xs uppercase text-[var(--av-text-muted)]">
                    <th className="py-2.5 pr-4">Website</th>
                    <th className="py-2.5 pr-4">Viewport</th>
                    <th className="py-2.5 pr-4">Indicator</th>
                    <th className="py-2.5 pr-4">Critical / Serious</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {scans.slice(0, 10).map((s) => (
                    <tr key={s.id} className="border-b border-[var(--av-border)] last:border-0">
                      <td className="py-3 pr-4 font-medium">{s.websiteUrl}</td>
                      <td className="py-3 pr-4 capitalize">{s.viewport.preset}</td>
                      <td className="py-3 pr-4 font-bold">
                        {formatIndicatorLabel(s.accessibilityIndicator)}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="text-[#B91C1C] font-semibold">{s.criticalCount}</span> /{' '}
                        <span className="text-[#C2410C] font-semibold">{s.seriousCount}</span>
                      </td>
                      <td className="py-3 pr-4 capitalize">{s.status}</td>
                      <td className="py-3">
                        <Link
                          to={s.status === 'completed' ? `/scan/${s.id}/overview` : `/scan/${s.id}/progress`}
                          className="font-semibold text-[#C2410C] hover:underline dark:text-[#FF6600]"
                        >
                          Open Workspace
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
};
