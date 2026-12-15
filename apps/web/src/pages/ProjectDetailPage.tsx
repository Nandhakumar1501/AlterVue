import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { formatIndicatorLabel } from '@altervue/shared';
import { AppShell } from '../components/layout/AppShell';
import { api } from '../services/api';

export const ProjectDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const { data, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => api.getProject(id),
    enabled: Boolean(id),
  });

  const project = data?.project;
  const scans = data?.scans ?? [];

  return (
    <AppShell title={project?.name || 'Project Details'} breadcrumb="Project">
      {isLoading || !project ? (
        <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-8 text-center text-sm">
          Loading project...
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-6">
            <h2 className="font-heading text-xl font-bold">{project.name}</h2>
            <p className="mt-1 text-sm text-[var(--av-text-secondary)]">{project.websiteUrl}</p>
            {project.description && <p className="mt-2 text-sm">{project.description}</p>}
          </div>

          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-6">
            <h3 className="font-heading text-base font-bold">Historical Scans ({scans.length})</h3>
            <div className="mt-4 space-y-2.5">
              {scans.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] p-3.5 text-sm"
                >
                  <div>
                    <div className="font-semibold">
                      {new Date(s.startedAt).toLocaleString()} • {s.viewport.preset}
                    </div>
                    <div className="text-xs text-[var(--av-text-muted)]">
                      Indicator: {formatIndicatorLabel(s.accessibilityIndicator)} | Critical:{' '}
                      {s.criticalCount} | Serious: {s.seriousCount}
                    </div>
                  </div>
                  <Link
                    to={`/scan/${s.id}/overview`}
                    className="rounded-xl bg-[#FF6600] px-3.5 py-2 text-xs font-bold text-[#101010]"
                  >
                    Open Scan
                  </Link>
                </div>
              ))}
              {scans.length === 0 && (
                <p className="text-sm text-[var(--av-text-muted)]">No scans recorded for this project yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
