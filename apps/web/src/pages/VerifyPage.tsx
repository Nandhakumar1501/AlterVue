import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Play, RotateCcw, ShieldAlert } from 'lucide-react';
import { formatIndicatorLabel } from '@altervue/shared';
import { AppShell } from '../components/layout/AppShell';
import { ScanSubNav } from '../components/scanner/ScanSubNav';
import { api } from '../services/api';

export const VerifyPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['scan', id],
    queryFn: () => api.getScan(id),
    enabled: Boolean(id),
  });

  const scan = data?.scan;
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');

  const handleRunVerification = async () => {
    setVerifying(true);
    setError('');
    try {
      await api.verifyScan(id);
      await queryClient.invalidateQueries({ queryKey: ['scan', id] });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const handleResetPatches = async () => {
    await api.resetPatches(id);
    await queryClient.invalidateQueries({ queryKey: ['scan', id] });
  };

  const latest = scan?.verifications[0];

  return (
    <AppShell title="Automated Verification Engine" breadcrumb="Verify" activeScanId={id}>
      <ScanSubNav scanId={id} />

      <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-lg font-bold">Re-run axe-core on Patched Preview</h2>
            <p className="mt-1 text-sm text-[var(--av-text-secondary)]">
              Active preview patches: <strong>{scan?.appliedPatches.length ?? 0}</strong>.
              Verification launches Playwright + axe-core again with your patches applied and
              checks for resolved rules and regressions.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void handleResetPatches()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--av-border)] px-4 py-2.5 text-xs font-semibold"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Restore Original</span>
            </button>
            <button
              type="button"
              disabled={verifying}
              onClick={() => void handleRunVerification()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6600] px-5 py-2.5 text-xs font-bold text-[#101010] hover:bg-[#FF7A1A] disabled:opacity-60"
            >
              <Play className="h-4 w-4" />
              <span>{verifying ? 'Verifying with Playwright...' : 'Run Automated Verification'}</span>
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-xs font-semibold text-[#B91C1C]">
            {error}
          </div>
        )}

        {latest ? (
          <div className="mt-6 space-y-5">
            <div className="flex items-center gap-3 rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] p-4">
              {latest.status === 'regression_detected' ? (
                <ShieldAlert className="h-6 w-6 text-[#B91C1C]" />
              ) : (
                <CheckCircle2 className="h-6 w-6 text-[#15803D]" />
              )}
              <div>
                <div className="font-heading text-base font-bold capitalize">
                  Outcome: {latest.status.replace(/_/g, ' ')}
                </div>
                <div className="text-xs text-[var(--av-text-secondary)]">
                  Verified at {new Date(latest.createdAt).toLocaleString()} (Isolated preview only —
                  production site is not modified).
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[var(--av-border)] p-4">
                <div className="text-xs text-[var(--av-text-muted)]">Indicator Change</div>
                <div className="mt-1 font-heading text-2xl font-bold">
                  {formatIndicatorLabel(latest.beforeIndicator)} →{' '}
                  {formatIndicatorLabel(latest.afterIndicator)}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--av-border)] p-4">
                <div className="text-xs text-[var(--av-text-muted)]">Resolved Rules</div>
                <div className="mt-1 font-heading text-2xl font-bold text-[#15803D]">
                  {latest.resolvedRules.length}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--av-border)] p-4">
                <div className="text-xs text-[var(--av-text-muted)]">Regressions Detected</div>
                <div className="mt-1 font-heading text-2xl font-bold text-[#B91C1C]">
                  {latest.regressions.length}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-[var(--av-border)] p-8 text-center text-sm text-[var(--av-text-muted)]">
            Apply one or more fixes in the AI Fix Engine, then click &ldquo;Run Automated
            Verification&rdquo; to measure real improvements.
          </div>
        )}
      </div>
    </AppShell>
  );
};
