import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { SCAN_STAGE_LABELS, type ScanStage } from '@altervue/shared';
import { AppShell } from '../components/layout/AppShell';
import { EagleEmblem } from '../components/brand/AlterVueLogo';
import { api } from '../services/api';

const ORDERED_STAGES: ScanStage[] = [
  'preparing_scan',
  'connecting_to_website',
  'loading_page',
  'capturing_preview',
  'analysing_accessibility',
  'inspecting_interactive_elements',
  'processing_results',
  'preparing_report',
  'completed',
];

export const ScanProgressPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [stage, setStage] = useState<ScanStage>('preparing_scan');
  const [progress, setProgress] = useState(5);
  const [status, setStatus] = useState('running');
  const [errorMessage, setErrorMessage] = useState('');
  const [disableAnimation, setDisableAnimation] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    const poll = async () => {
      try {
        const res = await api.getScanProgress(id);
        if (!active) return;
        setStage(res.stage as ScanStage);
        setProgress(res.progress);
        setStatus(res.status);
        if (res.errorMessage) setErrorMessage(res.errorMessage);
        if (res.status === 'completed') {
          setTimeout(() => {
            if (active) navigate(`/scan/${id}/overview`);
          }, 700);
        }
      } catch (err) {
        if (active) setErrorMessage(err instanceof Error ? err.message : 'Lost connection to scan.');
      }
    };
    void poll();
    const timer = setInterval(() => void poll(), 900);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [id, navigate]);

  const currentIdx = ORDERED_STAGES.indexOf(stage);

  return (
    <AppShell title="Eagle Vision Live Scan" breadcrumb="Scan Progress" activeScanId={id}>
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-8">
          <div className="flex flex-col items-center text-center">
            <EagleEmblem size={72} animated={!disableAnimation && status === 'running'} />
            <h2 className="mt-4 font-heading text-2xl font-bold">
              {status === 'failed'
                ? 'Scan Failed'
                : status === 'completed'
                  ? 'Scan Completed'
                  : SCAN_STAGE_LABELS[stage] || 'Scanning...'}
            </h2>
            <p className="mt-1 text-sm text-[var(--av-text-secondary)]">
              Playwright Chromium + axe-core WCAG 2.2 AA inspection
            </p>
          </div>

          {/* Eagle Vision Orange Scanning Line Bar */}
          <div className="mt-6">
            <div className="mb-2 flex justify-between text-xs font-semibold">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-[var(--av-bg-secondary)]">
              <div
                className="h-full rounded-full bg-[#FF6600] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#B91C1C]/30 bg-red-50 p-4 text-sm text-[#B91C1C]"
            >
              <XCircle className="h-5 w-5 shrink-0" />
              <div>
                <div className="font-bold">Unable to complete scan</div>
                <div className="mt-0.5">{errorMessage}</div>
              </div>
            </div>
          )}

          {/* Stage Checklist */}
          <ol className="mt-6 space-y-2.5">
            {ORDERED_STAGES.map((st, idx) => {
              const done = status === 'completed' || (currentIdx > idx && status !== 'failed');
              const active = currentIdx === idx && status === 'running';
              return (
                <li
                  key={st}
                  className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-sm ${
                    active
                      ? 'border-[#FF6600] bg-[#FFF7ED] font-semibold text-[#101010]'
                      : 'border-[var(--av-border)] bg-[var(--av-bg)]'
                  }`}
                >
                  <span>{SCAN_STAGE_LABELS[st]}</span>
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
                  ) : active ? (
                    <Loader2 className={`h-4 w-4 text-[#FF6600] ${disableAnimation ? '' : 'animate-spin'}`} />
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-[var(--av-border)]" />
                  )}
                </li>
              );
            })}
          </ol>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--av-border)] pt-4">
            <label className="inline-flex items-center gap-2 text-xs text-[var(--av-text-secondary)]">
              <input
                type="checkbox"
                checked={disableAnimation}
                onChange={(e) => setDisableAnimation(e.target.checked)}
              />
              Disable scan animation
            </label>
            <div className="flex gap-2">
              <Link
                to="/scan"
                className="rounded-xl border border-[var(--av-border)] px-4 py-2 text-xs font-semibold"
              >
                New Scan
              </Link>
              {status === 'completed' && (
                <Link
                  to={`/scan/${id}/overview`}
                  className="rounded-xl bg-[#FF6600] px-4 py-2 text-xs font-bold text-[#101010]"
                >
                  Open Results
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
