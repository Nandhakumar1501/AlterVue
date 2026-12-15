import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Search, Sparkles } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { ScanSubNav } from '../components/scanner/ScanSubNav';
import { api } from '../services/api';

export const IssuesPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const { data } = useQuery({
    queryKey: ['scan', id],
    queryFn: () => api.getScan(id),
    enabled: Boolean(id),
  });

  const scan = data?.scan;
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('all');
  const [category, setCategory] = useState('all');

  const categories = useMemo(() => {
    const set = new Set<string>();
    scan?.issues.forEach((i) => set.add(i.category));
    return Array.from(set);
  }, [scan]);

  const filtered = useMemo(() => {
    return (scan?.issues ?? []).filter((issue) => {
      if (severity !== 'all' && issue.severity !== severity) return false;
      if (category !== 'all' && issue.category !== category) return false;
      if (
        search.trim() &&
        !`${issue.title} ${issue.ruleId} ${issue.description}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [scan, severity, category, search]);

  return (
    <AppShell title="Accessibility Auditor" breadcrumb="Issues" activeScanId={id}>
      <ScanSubNav scanId={id} />

      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--av-text-muted)]" />
          <input
            type="search"
            aria-label="Search accessibility issues"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search rule ID, title, or description..."
            className="h-10 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] pl-9 pr-3 text-sm"
          />
        </div>
        <select
          aria-label="Filter by severity"
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          className="h-10 rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-3 text-sm"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="serious">Serious</option>
          <option value="moderate">Moderate</option>
          <option value="minor">Minor</option>
          <option value="manual_review">Manual Review</option>
        </select>
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-3 text-sm"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {filtered.map((issue) => (
          <article
            key={issue.id}
            className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#FFF1E8] px-2.5 py-0.5 text-xs font-bold uppercase text-[#C2410C]">
                    {issue.severity}
                  </span>
                  <span className="rounded-md bg-[var(--av-bg-secondary)] px-2.5 py-0.5 font-mono text-xs">
                    {issue.ruleId}
                  </span>
                  <span className="text-xs font-medium text-[var(--av-text-muted)]">
                    {issue.elements.length} affected element{issue.elements.length === 1 ? '' : 's'}
                  </span>
                  <span className="rounded-md border border-[var(--av-border)] px-2 py-0.5 text-xs capitalize">
                    {issue.status.replace('_', ' ')}
                  </span>
                </div>
                <h2 className="mt-2 font-heading text-lg font-bold">{issue.title}</h2>
                <p className="mt-1 text-sm text-[var(--av-text-secondary)]">{issue.description}</p>
              </div>

              <div className="flex items-center gap-2">
                {issue.helpUrl && (
                  <a
                    href={issue.helpUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-[var(--av-border)] px-3 py-2 text-xs font-semibold"
                  >
                    <span>WCAG Docs</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <Link
                  to={`/scan/${id}/fixes?issue=${encodeURIComponent(issue.id)}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6600] px-4 py-2 text-xs font-bold text-[#101010] hover:bg-[#FF7A1A]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>AI Fix</span>
                </Link>
              </div>
            </div>

            {issue.elements[0] && (
              <div className="mt-4 rounded-xl bg-[var(--av-bg)] p-3 text-xs">
                <div className="font-semibold text-[var(--av-text-muted)]">
                  Selector: <code className="font-mono text-[var(--av-text)]">{issue.elements[0].selector}</code>
                </div>
                <pre className="mt-2 overflow-x-auto rounded-lg bg-[#101010] p-2.5 font-mono text-[11px] text-neutral-100">
                  {issue.elements[0].sanitizedHtml}
                </pre>
              </div>
            )}
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-8 text-center text-sm text-[var(--av-text-muted)]">
            No issues match your current filters.
          </div>
        )}
      </div>
    </AppShell>
  );
};
