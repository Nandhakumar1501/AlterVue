import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal } from 'lucide-react';
import { formatIndicatorLabel, type SimulationMode } from '@altervue/shared';
import { getSimulationCssFilter } from '@altervue/simulation-engine';
import { AppShell } from '../components/layout/AppShell';
import { ScanSubNav } from '../components/scanner/ScanSubNav';
import { api } from '../services/api';

const API_BASE = import.meta.env.VITE_API_URL || '';

export const ComparePage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const { data } = useQuery({
    queryKey: ['scan', id],
    queryFn: () => api.getScan(id),
    enabled: Boolean(id),
  });

  const scan = data?.scan;
  const latestVerification = scan?.verifications[0];
  const [compareMode, setCompareMode] = useState<'orig_vs_sim' | 'orig_vs_verified'>('orig_vs_sim');
  const [simMode, setSimMode] = useState<SimulationMode>('deuteranopia');
  const [sliderPos, setSliderPos] = useState(50);

  const rightImgUrl =
    compareMode === 'orig_vs_verified' && latestVerification?.afterScreenshotUrl
      ? `${API_BASE}${latestVerification.afterScreenshotUrl}`
      : scan?.screenshotUrl
        ? `${API_BASE}${scan.screenshotUrl}`
        : '';

  return (
    <AppShell title="Comparison Studio" breadcrumb="Compare" activeScanId={id}>
      <ScanSubNav scanId={id} />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCompareMode('orig_vs_sim')}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
              compareMode === 'orig_vs_sim'
                ? 'bg-[#101010] text-white dark:bg-[#FF6600] dark:text-[#101010]'
                : 'border border-[var(--av-border)]'
            }`}
          >
            Original vs Simulated
          </button>
          <button
            type="button"
            onClick={() => setCompareMode('orig_vs_verified')}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
              compareMode === 'orig_vs_verified'
                ? 'bg-[#101010] text-white dark:bg-[#FF6600] dark:text-[#101010]'
                : 'border border-[var(--av-border)]'
            }`}
          >
            Original vs Verified Correction
          </button>
        </div>

        {compareMode === 'orig_vs_sim' && (
          <select
            aria-label="Simulation perspective"
            value={simMode}
            onChange={(e) => setSimMode(e.target.value as SimulationMode)}
            className="h-9 rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-3 text-xs"
          >
            <option value="protanopia">Protanopia</option>
            <option value="deuteranopia">Deuteranopia</option>
            <option value="tritanopia">Tritanopia</option>
            <option value="achromatopsia">Achromatopsia</option>
            <option value="reduced_contrast">Reduced Contrast</option>
          </select>
        )}
      </div>

      {/* Measurable Differences */}
      {latestVerification && (
        <div className="mb-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
            <div className="text-xs text-[var(--av-text-muted)]">Automated Indicator</div>
            <div className="mt-1 font-heading text-xl font-bold">
              {formatIndicatorLabel(latestVerification.beforeIndicator)} →{' '}
              <span className="text-[#15803D]">
                {formatIndicatorLabel(latestVerification.afterIndicator)}
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
            <div className="text-xs text-[var(--av-text-muted)]">Failed Rules</div>
            <div className="mt-1 font-heading text-xl font-bold">
              {latestVerification.beforeFailedRules} → {latestVerification.afterFailedRules}
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
            <div className="text-xs text-[var(--av-text-muted)]">Critical Issues</div>
            <div className="mt-1 font-heading text-xl font-bold">
              {latestVerification.beforeCriticalCount} → {latestVerification.afterCriticalCount}
            </div>
          </div>
        </div>
      )}

      {/* Draggable Vertical Comparison Slider */}
      <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
        <div className="relative max-h-[620px] overflow-auto rounded-xl border border-[var(--av-border)] bg-neutral-100">
          {scan?.screenshotUrl ? (
            <div className="relative">
              <img
                src={`${API_BASE}${scan.screenshotUrl}`}
                alt="Before screenshot"
                className="block w-full h-auto"
              />
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 0 0 ${sliderPos}%)` }}
              >
                <img
                  src={rightImgUrl}
                  alt="After or simulated screenshot"
                  className="block w-full h-auto"
                  style={{
                    filter:
                      compareMode === 'orig_vs_sim'
                        ? getSimulationCssFilter({ mode: simMode, intensity: 100 })
                        : 'none',
                  }}
                />
              </div>
              <div
                className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#FF6600]"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-10 -left-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#FF6600] text-[#101010] shadow">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>
          ) : (
            <div className="p-10 text-center text-sm">No screenshot available.</div>
          )}
        </div>

        <div className="mt-3 flex items-center gap-3">
          <span className="text-xs font-semibold">Original</span>
          <label htmlFor="compare-range" className="sr-only">
            Comparison slider
          </label>
          <input
            id="compare-range"
            type="range"
            min={5}
            max={95}
            value={sliderPos}
            onChange={(e) => setSliderPos(Number(e.target.value))}
            className="flex-1 accent-[#FF6600]"
          />
          <span className="text-xs font-semibold text-[#C2410C]">
            {compareMode === 'orig_vs_sim' ? simMode : 'Verified Preview'}
          </span>
        </div>
      </div>
    </AppShell>
  );
};
