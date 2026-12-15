import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Download, RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { SimulationMode } from '@altervue/shared';
import {
  getSimulationCssFilter,
  SIMULATION_DISCLAIMER,
  SIMULATION_METADATA,
} from '@altervue/simulation-engine';
import { AppShell } from '../components/layout/AppShell';
import { ScanSubNav } from '../components/scanner/ScanSubNav';
import { api } from '../services/api';

const API_BASE = import.meta.env.VITE_API_URL || '';

const MODES = Object.values(SIMULATION_METADATA);

export const SimulatorPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const { data } = useQuery({
    queryKey: ['scan', id],
    queryFn: () => api.getScan(id),
    enabled: Boolean(id),
  });

  const scan = data?.scan;
  const [mode, setMode] = useState<SimulationMode>('deuteranopia');
  const [intensity, setIntensity] = useState(100);
  const [magnification, setMagnification] = useState<100 | 125 | 150 | 200 | 300 | 400>(100);
  const [splitView, setSplitView] = useState(true);
  const [splitPos, setSplitPos] = useState(50);
  const [gazePos, setGazePos] = useState({ x: 50, y: 45 });

  const meta = SIMULATION_METADATA[mode];
  const filterCss = getSimulationCssFilter({ mode, intensity });

  const renderOverlayMask = () => {
    if (mode === 'peripheral_restriction') {
      const radius = Math.max(12, 48 - Math.round((intensity / 100) * 32));
      return (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at ${gazePos.x}% ${gazePos.y}%, transparent ${radius}%, rgba(16,16,16,0.92) ${radius + 14}%)`,
          }}
        />
      );
    }
    if (mode === 'central_obstruction') {
      const radius = Math.max(6, Math.round((intensity / 100) * 22));
      return (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at ${gazePos.x}% ${gazePos.y}%, rgba(24,24,24,0.94) ${radius}%, transparent ${radius + 10}%)`,
          }}
        />
      );
    }
    return null;
  };

  return (
    <AppShell title="Vision Simulation Studio" breadcrumb="Simulator" activeScanId={id}>
      <ScanSubNav scanId={id} />

      <div className="mb-4 rounded-xl border border-[#FF6600]/40 bg-[#FFF7ED] px-4 py-2.5 text-xs font-semibold text-[#9A3412]">
        {SIMULATION_DISCLAIMER}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-sm font-bold">12 Simulation Modes</h2>
              <button
                type="button"
                onClick={() => {
                  setMode('original');
                  setIntensity(100);
                  setMagnification(100);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2410C]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-1.5 max-h-72 overflow-y-auto pr-1">
              {MODES.map((m) => (
                <button
                  key={m.mode}
                  type="button"
                  onClick={() => setMode(m.mode)}
                  aria-pressed={mode === m.mode}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                    mode === m.mode
                      ? 'border-[#FF6600] bg-[#FFF7ED] font-bold text-[#101010]'
                      : 'border-[var(--av-border)] bg-[var(--av-bg)] hover:bg-[var(--av-bg-secondary)]'
                  }`}
                >
                  <div>{m.label}</div>
                  <div className="mt-0.5 font-normal text-[11px] text-[var(--av-text-muted)]">
                    {m.shortDescription}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4 space-y-4">
            {meta.supportsIntensity && (
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="sim-intensity">Simulation Intensity</label>
                  <span>{intensity}%</span>
                </div>
                <input
                  id="sim-intensity"
                  type="range"
                  min={10}
                  max={100}
                  value={intensity}
                  onChange={(e) => setIntensity(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#FF6600]"
                />
              </div>
            )}

            {mode === 'magnification' && (
              <div>
                <span className="block text-xs font-semibold">Magnification Level</span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {([100, 125, 150, 200, 300, 400] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setMagnification(lvl)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        magnification === lvl
                          ? 'bg-[#FF6600] text-[#101010]'
                          : 'border border-[var(--av-border)]'
                      }`}
                    >
                      {lvl}%
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <label htmlFor="split-toggle" className="text-xs font-semibold">
                Original / Simulated Split View
              </label>
              <input
                id="split-toggle"
                type="checkbox"
                checked={splitView}
                onChange={(e) => setSplitView(e.target.checked)}
              />
            </div>

            <div className="rounded-xl bg-[var(--av-bg)] p-3 text-[11px] text-[var(--av-text-secondary)]">
              <div className="font-bold text-[var(--av-text)]">Algorithm &amp; Limitations</div>
              <p className="mt-1">{meta.algorithm}</p>
              <p className="mt-1 text-[var(--av-text-muted)]">{meta.limitations}</p>
            </div>
          </div>
        </div>

        {/* Simulation Viewport */}
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold">
                Preview: <span className="text-[#C2410C] dark:text-[#FF6600]">{meta.label}</span>
              </div>
              {scan?.screenshotUrl && (
                <a
                  href={`${API_BASE}${scan.screenshotUrl}`}
                  download={`altervue-${mode}-${id}.png`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--av-border)] px-3 py-1.5 text-xs font-semibold"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Screenshot</span>
                </a>
              )}
            </div>

            <div
              className="relative max-h-[650px] overflow-auto rounded-xl border border-[var(--av-border)] bg-neutral-100"
              onMouseMove={(e) => {
                if (mode !== 'peripheral_restriction' && mode !== 'central_obstruction') return;
                const rect = e.currentTarget.getBoundingClientRect();
                setGazePos({
                  x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
                  y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
                });
              }}
            >
              {scan?.screenshotUrl ? (
                <div
                  className="relative origin-top-left"
                  style={{
                    transform: mode === 'magnification' ? `scale(${magnification / 100})` : undefined,
                  }}
                >
                  {/* Original */}
                  <img
                    src={`${API_BASE}${scan.screenshotUrl}`}
                    alt="Original website capture"
                    className="block w-full h-auto"
                    style={{ filter: splitView ? 'none' : filterCss }}
                  />

                  {/* Simulated Clipped Overlay */}
                  {splitView && (
                    <div
                      className="absolute inset-0 overflow-hidden"
                      style={{ clipPath: `inset(0 0 0 ${splitPos}%)` }}
                    >
                      <img
                        src={`${API_BASE}${scan.screenshotUrl}`}
                        alt={`Simulated ${meta.label} view`}
                        className="block w-full h-auto"
                        style={{ filter: filterCss }}
                      />
                    </div>
                  )}

                  {renderOverlayMask()}

                  {splitView && (
                    <div
                      className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#FF6600]"
                      style={{ left: `${splitPos}%` }}
                    >
                      <div className="absolute top-6 -left-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#FF6600] text-[#101010] shadow">
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-12 text-center text-sm text-neutral-600">
                  Run a scan first to simulate on a captured screenshot.
                </div>
              )}
            </div>

            {splitView && (
              <div className="mt-3 flex items-center gap-3">
                <span className="text-xs font-semibold">Original</span>
                <label htmlFor="sim-split-slider" className="sr-only">
                  Split comparison position
                </label>
                <input
                  id="sim-split-slider"
                  type="range"
                  min={5}
                  max={95}
                  value={splitPos}
                  onChange={(e) => setSplitPos(Number(e.target.value))}
                  className="flex-1 accent-[#FF6600]"
                />
                <span className="text-xs font-semibold text-[#C2410C]">{meta.label}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
