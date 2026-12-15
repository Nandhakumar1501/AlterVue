import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertOctagon,
  AlertTriangle,
  Info,
  Layers,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  formatIndicatorLabel,
  type AccessibilityIssue,
  type SimulationMode,
} from '@altervue/shared';
import { getSimulationCssFilter, SIMULATION_DISCLAIMER } from '@altervue/simulation-engine';
import { AppShell } from '../components/layout/AppShell';
import { ScanSubNav } from '../components/scanner/ScanSubNav';
import { api } from '../services/api';

const API_BASE = import.meta.env.VITE_API_URL || '';

export const ScanOverviewPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const { data, isLoading } = useQuery({
    queryKey: ['scan', id],
    queryFn: () => api.getScan(id),
    enabled: Boolean(id),
  });

  const scan = data?.scan;
  const [selectedIssueId, setSelectedIssueId] = useState<string>('');
  const [showMarkers, setShowMarkers] = useState(true);
  const [zoom, setZoom] = useState(100);
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [simMode, setSimMode] = useState<SimulationMode>('original');

  const filteredIssues = useMemo(() => {
    if (!scan) return [];
    if (severityFilter === 'all') return scan.issues;
    return scan.issues.filter((i) => i.severity === severityFilter);
  }, [scan, severityFilter]);

  const selectedIssue: AccessibilityIssue | undefined = useMemo(() => {
    if (!filteredIssues.length) return undefined;
    return filteredIssues.find((i) => i.id === selectedIssueId) ?? filteredIssues[0];
  }, [filteredIssues, selectedIssueId]);

  if (isLoading || !scan) {
    return (
      <AppShell title="Scan Overview" breadcrumb="Studio" activeScanId={id}>
        <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-8 text-center text-sm">
          Loading scan workspace...
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title={scan.pageTitle || scan.websiteUrl} breadcrumb="Scan Studio" activeScanId={id}>
      <ScanSubNav scanId={id} />

      {/* Transparent Automated-Check Indicator Banner */}
      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
          <div className="text-xs font-medium text-[var(--av-text-muted)]">
            Automated-Check Indicator
          </div>
          <div className="mt-1 font-heading text-2xl font-extrabold text-[#C2410C] dark:text-[#FF6600]">
            {formatIndicatorLabel(scan.accessibilityIndicator)}
          </div>
          <div className="mt-1 text-[11px] text-[var(--av-text-muted)]">
            {scan.passedRules} passed / {scan.passedRules + scan.failedRules} applicable rules
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
          <div className="text-xs font-medium text-[var(--av-text-muted)]">Critical</div>
          <div className="mt-1 font-heading text-2xl font-extrabold text-[#B91C1C]">
            {scan.criticalCount}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
          <div className="text-xs font-medium text-[var(--av-text-muted)]">Serious</div>
          <div className="mt-1 font-heading text-2xl font-extrabold text-[#C2410C]">
            {scan.seriousCount}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
          <div className="text-xs font-medium text-[var(--av-text-muted)]">Manual Review</div>
          <div className="mt-1 font-heading text-2xl font-extrabold">{scan.manualReviewCount}</div>
        </div>
        <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
          <div className="text-xs font-medium text-[var(--av-text-muted)]">Keyboard Focus Nodes</div>
          <div className="mt-1 font-heading text-2xl font-extrabold">
            {scan.keyboardFocusOrder.length}
          </div>
        </div>
      </div>

      {/* Three-Panel Professional Testing Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* LEFT PANEL: Controls & Filters */}
        <div className="space-y-4 lg:col-span-3">
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
            <h2 className="font-heading text-sm font-bold">Perspective Switch</h2>
            <p className="mt-1 text-[11px] text-[var(--av-text-muted)]">{SIMULATION_DISCLAIMER}</p>
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {(
                [
                  ['original', 'Original'],
                  ['protanopia', 'Protanopia'],
                  ['deuteranopia', 'Deuteranopia'],
                  ['tritanopia', 'Tritanopia'],
                  ['achromatopsia', 'Grayscale'],
                  ['reduced_contrast', 'Low Contrast'],
                ] as Array<[SimulationMode, string]>
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSimMode(mode)}
                  aria-pressed={simMode === mode}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                    simMode === mode
                      ? 'bg-[#101010] text-white dark:bg-[#FF6600] dark:text-[#101010]'
                      : 'border border-[var(--av-border)] bg-[var(--av-bg)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
            <h2 className="font-heading text-sm font-bold">Issue Filter</h2>
            <select
              aria-label="Filter issues by severity"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="mt-2 h-9 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-2.5 text-xs"
            >
              <option value="all">All ({scan.issues.length})</option>
              <option value="critical">Critical ({scan.criticalCount})</option>
              <option value="serious">Serious ({scan.seriousCount})</option>
              <option value="moderate">Moderate ({scan.moderateCount})</option>
              <option value="minor">Minor ({scan.minorCount})</option>
              <option value="manual_review">Manual Review ({scan.manualReviewCount})</option>
            </select>

            <div className="mt-3 max-h-80 space-y-1.5 overflow-y-auto pr-1">
              {filteredIssues.map((issue) => (
                <button
                  key={issue.id}
                  type="button"
                  onClick={() => setSelectedIssueId(issue.id)}
                  className={`w-full rounded-xl border p-2.5 text-left text-xs transition-colors ${
                    selectedIssue?.id === issue.id
                      ? 'border-[#FF6600] bg-[#FFF7ED] text-[#101010]'
                      : 'border-[var(--av-border)] bg-[var(--av-bg)] hover:bg-[var(--av-bg-secondary)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 font-bold">
                    <span className="uppercase text-[#C2410C]">{issue.severity}</span>
                    <span>{issue.elements.length} el</span>
                  </div>
                  <div className="mt-1 line-clamp-2 font-medium">{issue.title}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* CENTRE PANEL: Website Preview + Heatmap Overlays */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] overflow-hidden">
            {/* Browser-style Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--av-border)] bg-[var(--av-bg)] px-3 py-2">
              <div className="truncate rounded-lg border border-[var(--av-border)] bg-[var(--av-surface)] px-3 py-1 font-mono text-xs max-w-[260px]">
                {scan.websiteUrl}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowMarkers((m) => !m)}
                  aria-pressed={showMarkers}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    showMarkers ? 'bg-[#FF6600] text-[#101010]' : 'border border-[var(--av-border)]'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Heatmap</span>
                </button>
                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => setZoom((z) => Math.max(50, z - 15))}
                  className="rounded-lg border border-[var(--av-border)] p-1.5"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs font-mono">{zoom}%</span>
                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => setZoom((z) => Math.min(175, z + 15))}
                  className="rounded-lg border border-[var(--av-border)] p-1.5"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Screenshot Canvas */}
            <div className="max-h-[640px] overflow-auto bg-neutral-200 p-3">
              {scan.screenshotUrl ? (
                <div
                  className="relative mx-auto origin-top-left bg-white shadow"
                  style={{
                    width: `${zoom}%`,
                    filter: getSimulationCssFilter({ mode: simMode, intensity: 100 }),
                  }}
                >
                  <img
                    src={`${API_BASE}${scan.screenshotUrl}`}
                    alt={`Captured screenshot of ${scan.websiteUrl}`}
                    className="block w-full h-auto"
                  />
                  {showMarkers &&
                    filteredIssues.map((issue, issueIdx) =>
                      issue.elements.slice(0, 3).map((el) => {
                        if (!el.boundingBox || !scan.pageWidth || !scan.pageHeight) return null;
                        const leftPct = (el.boundingBox.x / scan.pageWidth) * 100;
                        const topPct = (el.boundingBox.y / scan.pageHeight) * 100;
                        const widthPct = (el.boundingBox.width / scan.pageWidth) * 100;
                        const heightPct = (el.boundingBox.height / scan.pageHeight) * 100;
                        const isSelected = selectedIssue?.id === issue.id;
                        return (
                          <button
                            key={el.id}
                            type="button"
                            onClick={() => setSelectedIssueId(issue.id)}
                            aria-label={`Issue ${issueIdx + 1}: ${issue.title}`}
                            style={{
                              left: `${Math.max(0, Math.min(96, leftPct))}%`,
                              top: `${Math.max(0, Math.min(96, topPct))}%`,
                              width: `${Math.max(2, widthPct)}%`,
                              height: `${Math.max(1.5, heightPct)}%`,
                            }}
                            className={`absolute border-2 transition-all ${
                              isSelected
                                ? 'border-[#FF6600] bg-[#FF6600]/25 ring-2 ring-[#101010]'
                                : 'border-[#B91C1C] bg-[#B91C1C]/15 hover:bg-[#FF6600]/25'
                            }`}
                          >
                            <span className="absolute -top-5 left-0 inline-flex items-center gap-0.5 rounded bg-[#101010] px-1.5 py-0.5 text-[10px] font-bold text-white">
                              {issue.severity === 'critical' ? (
                                <AlertOctagon className="h-2.5 w-2.5 text-[#FF6600]" />
                              ) : issue.severity === 'serious' ? (
                                <AlertTriangle className="h-2.5 w-2.5 text-[#FFB020]" />
                              ) : (
                                <Info className="h-2.5 w-2.5 text-sky-300" />
                              )}
                              <span>#{issueIdx + 1}</span>
                            </span>
                          </button>
                        );
                      })
                    )}
                </div>
              ) : (
                <div className="p-10 text-center text-sm text-neutral-600">
                  Screenshot unavailable for this scan.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Selected Element & Issue Details */}
        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
            <h2 className="font-heading text-sm font-bold">Selected Issue Details</h2>
            {selectedIssue ? (
              <div className="mt-3 space-y-3 text-xs">
                <div>
                  <span className="inline-block rounded-md bg-[#FFF1E8] px-2 py-0.5 font-bold uppercase text-[#C2410C]">
                    {selectedIssue.severity}
                  </span>
                  <h3 className="mt-1.5 text-sm font-bold">{selectedIssue.title}</h3>
                  <p className="mt-1 text-[var(--av-text-secondary)]">
                    {selectedIssue.description}
                  </p>
                </div>

                {selectedIssue.elements[0] && (
                  <>
                    <div>
                      <div className="font-semibold text-[var(--av-text-muted)]">CSS Selector</div>
                      <code className="mt-1 block break-all rounded-lg bg-[var(--av-bg)] p-2 font-mono text-[11px]">
                        {selectedIssue.elements[0].selector}
                      </code>
                    </div>
                    <div>
                      <div className="font-semibold text-[var(--av-text-muted)]">Sanitized HTML</div>
                      <pre className="mt-1 max-h-28 overflow-auto rounded-lg bg-[#101010] p-2 font-mono text-[11px] text-neutral-100">
                        {selectedIssue.elements[0].sanitizedHtml}
                      </pre>
                    </div>
                  </>
                )}

                <div className="pt-2">
                  <Link
                    to={`/scan/${id}/fixes?issue=${encodeURIComponent(selectedIssue.id)}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6600] px-4 py-2.5 text-xs font-bold text-[#101010] hover:bg-[#FF7A1A]"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Generate AI Fix</span>
                  </Link>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-xs text-[var(--av-text-muted)]">
                No automated issues detected in this filter.
              </p>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
