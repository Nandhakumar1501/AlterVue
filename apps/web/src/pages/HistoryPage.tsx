import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { formatIndicatorLabel } from '@altervue/shared';
import { AppShell } from '../components/layout/AppShell';
import { api } from '../services/api';

export const HistoryPage: React.FC = () => {
  const [params] = useSearchParams();
  const q = (params.get('q') || '').toLowerCase();
  const { data } = useQuery({ queryKey: ['scans'], queryFn: api.listScans });

  const scans = (data?.scans ?? []).filter(
    (s) => !q || s.websiteUrl.toLowerCase().includes(q) || (s.pageTitle || '').toLowerCase().includes(q)
  );

  return (
    <AppShell title="Scan History" breadcrumb="History">
      <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--av-border)] text-xs uppercase text-[var(--av-text-muted)]">
                <th className="py-2.5 pr-4">Website</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Viewport</th>
                <th className="py-2.5 pr-4">Indicator</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Workspace</th>
              </tr>
            </thead>
            <tbody>
              {scans.map((s) => (
                <tr key={s.id} className="border-b border-[var(--av-border)] last:border-0">
                  <td className="py-3 pr-4 font-semibold">{s.websiteUrl}</td>
                  <td className="py-3 pr-4 text-xs text-[var(--av-text-muted)]">
                    {new Date(s.startedAt).toLocaleString()}
                  </td>
                  <td className="py-3 pr-4 capitalize">{s.viewport.preset}</td>
                  <td className="py-3 pr-4 font-bold">
                    {formatIndicatorLabel(s.accessibilityIndicator)}
                  </td>
                  <td className="py-3 pr-4 capitalize">{s.status}</td>
                  <td className="py-3">
                    <Link
                      to={s.status === 'completed' ? `/scan/${s.id}/overview` : `/scan/${s.id}/progress`}
                      className="font-semibold text-[#C2410C] hover:underline"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {scans.length === 0 && (
            <p className="py-8 text-center text-sm text-[var(--av-text-muted)]">
              No scans found.
            </p>
          )}
        </div>
      </div>
    </AppShell>
  );
};
