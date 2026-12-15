import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, FileBarChart2 } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { api } from '../services/api';

export const ReportsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { data: scansData } = useQuery({ queryKey: ['scans'], queryFn: api.listScans });
  const { data: reportsData } = useQuery({ queryKey: ['reports'], queryFn: api.listReports });

  const completedScans = (scansData?.scans ?? []).filter((s) => s.status === 'completed');
  const reports = reportsData?.reports ?? [];
  const [selectedScanId, setSelectedScanId] = useState('');
  const [format, setFormat] = useState<'pdf' | 'json' | 'csv' | 'html'>('pdf');
  const [generating, setGenerating] = useState(false);

  const activeScanId = selectedScanId || completedScans[0]?.id || '';

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeScanId) return;
    setGenerating(true);
    try {
      await api.generateReport(activeScanId, format);
      await queryClient.invalidateQueries({ queryKey: ['reports'] });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <AppShell title="Reports & Analytics" breadcrumb="Reports">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <form
            onSubmit={handleGenerate}
            className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-6 space-y-4"
          >
            <h2 className="font-heading text-lg font-bold">Generate Accessibility Report</h2>
            <div>
              <label htmlFor="report-scan" className="block text-xs font-semibold">
                Select Completed Scan
              </label>
              <select
                id="report-scan"
                value={activeScanId}
                onChange={(e) => setSelectedScanId(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-3 text-sm"
              >
                {completedScans.length === 0 ? (
                  <option value="">No completed scans available</option>
                ) : (
                  completedScans.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.websiteUrl} ({s.viewport.preset})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label htmlFor="report-format" className="block text-xs font-semibold">
                Export Format
              </label>
              <select
                id="report-format"
                value={format}
                onChange={(e) => setFormat(e.target.value as 'pdf' | 'json' | 'csv' | 'html')}
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-3 text-sm"
              >
                <option value="pdf">PDF Report (Branded Executive + Technical)</option>
                <option value="html">Print-Friendly Accessible HTML</option>
                <option value="json">Structured JSON Export</option>
                <option value="csv">CSV Issue List</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={!activeScanId || generating}
              className="h-11 w-full rounded-xl bg-[#FF6600] text-sm font-bold text-[#101010] hover:bg-[#FF7A1A] disabled:opacity-60"
            >
              {generating ? 'Generating...' : 'Generate Report'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-6">
            <h2 className="font-heading text-lg font-bold">Generated Reports</h2>
            <div className="mt-4 space-y-2.5">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <FileBarChart2 className="h-5 w-5 text-[#C2410C]" />
                    <div>
                      <div className="text-sm font-bold">{rep.fileName}</div>
                      <div className="text-xs text-[var(--av-text-muted)]">
                        {rep.websiteUrl} • {rep.reportType.toUpperCase()} •{' '}
                        {new Date(rep.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <a
                    href={api.getReportDownloadUrl(rep.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#101010] px-3.5 py-2 text-xs font-bold text-white dark:bg-[#FF6600] dark:text-[#101010]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download</span>
                  </a>
                </div>
              ))}
              {reports.length === 0 && (
                <p className="text-sm text-[var(--av-text-muted)]">
                  No reports generated yet. Run a scan and export a PDF, HTML, JSON, or CSV report.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
