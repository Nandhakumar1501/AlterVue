import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Keyboard, Play, RotateCcw, Sparkles } from 'lucide-react';
import type { SimulationMode } from '@altervue/shared';
import { getSimulationCssFilter, SIMULATION_DISCLAIMER } from '@altervue/simulation-engine';
import { Navbar } from '../components/layout/Navbar';
import { api } from '../services/api';

const API_BASE = import.meta.env.VITE_API_URL || '';

export const DemoPage: React.FC = () => {
  const navigate = useNavigate();
  const [version, setVersion] = useState<'original' | 'improved'>('original');
  const [simMode, setSimMode] = useState<SimulationMode>('original');
  const [journeyActive, setJourneyActive] = useState(false);
  const [journeySteps, setJourneySteps] = useState(0);
  const [journeyStart, setJourneyStart] = useState<number | null>(null);
  const [results, setResults] = useState<{
    original?: { steps: number; seconds: number; completed: boolean };
    improved?: { steps: number; seconds: number; completed: boolean };
  }>({});
  const [scanning, setScanning] = useState(false);

  const startJourney = () => {
    setJourneyActive(true);
    setJourneySteps(0);
    setJourneyStart(Date.now());
  };

  const finishJourney = (completed: boolean) => {
    const seconds = journeyStart ? Math.round((Date.now() - journeyStart) / 1000) : 0;
    setResults((prev) => ({
      ...prev,
      [version]: { steps: journeySteps, seconds, completed },
    }));
    setJourneyActive(false);
  };

  const handleRunRealAudit = async () => {
    setScanning(true);
    try {
      const target = version === 'original' ? 'demo://novacart' : 'demo://novacart-improved';
      const { scan } = await api.createScan({
        websiteUrl: target,
        projectName: 'NovaCart Demo Store',
        viewport: 'desktop',
      });
      navigate(`/scan/${scan.id}/progress`);
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--av-bg)] text-[var(--av-text)]">
      <Navbar />
      <main id="main-content" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl font-bold">
              NovaCart Interactive Accessibility Demo
            </h1>
            <p className="mt-1 text-sm text-[var(--av-text-secondary)]">
              Explore the original vs improved e-commerce experience, switch visual perspectives,
              or run a real Playwright + axe-core audit.
            </p>
          </div>
          <button
            type="button"
            disabled={scanning}
            onClick={() => void handleRunRealAudit()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF6600] px-5 py-2.5 text-sm font-bold text-[#101010] hover:bg-[#FF7A1A] disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            <span>{scanning ? 'Starting Scan...' : `Run Real Audit on ${version === 'original' ? 'Original' : 'Improved'}`}</span>
          </button>
        </div>

        {/* Toolbar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase text-[var(--av-text-muted)]">Version:</span>
            <button
              type="button"
              onClick={() => setVersion('original')}
              aria-pressed={version === 'original'}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                version === 'original'
                  ? 'bg-[#101010] text-white dark:bg-[#FF6600] dark:text-[#101010]'
                  : 'border border-[var(--av-border)]'
              }`}
            >
              Original (With Barriers)
            </button>
            <button
              type="button"
              onClick={() => setVersion('improved')}
              aria-pressed={version === 'improved'}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                version === 'improved'
                  ? 'bg-[#15803D] text-white'
                  : 'border border-[var(--av-border)]'
              }`}
            >
              Improved (Accessible)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Eye className="h-4 w-4 text-[#C2410C]" />
            <label htmlFor="demo-sim-select" className="text-xs font-semibold">
              Perspective:
            </label>
            <select
              id="demo-sim-select"
              value={simMode}
              onChange={(e) => setSimMode(e.target.value as SimulationMode)}
              className="h-9 rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-3 text-xs"
            >
              <option value="original">Original</option>
              <option value="protanopia">Protanopia</option>
              <option value="deuteranopia">Deuteranopia</option>
              <option value="tritanopia">Tritanopia</option>
              <option value="achromatopsia">Achromatopsia</option>
              <option value="reduced_acuity">Reduced Acuity</option>
              <option value="reduced_contrast">Reduced Contrast</option>
              <option value="color_inversion">Colour Inversion</option>
            </select>
          </div>
        </div>

        {/* Keyboard Journey Testing Panel */}
        <div className="mt-4 rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Keyboard className="h-5 w-5 text-[#C2410C]" />
              <div>
                <h2 className="font-heading text-sm font-bold">
                  Signature Feature: Keyboard-Only Journey Testing
                </h2>
                <p className="text-xs text-[var(--av-text-secondary)]">
                  Task: Add a product to cart and complete the demo checkout form using only Tab,
                  Enter, and Space.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!journeyActive ? (
                <button
                  type="button"
                  onClick={startJourney}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#101010] px-4 py-2 text-xs font-bold text-white dark:bg-[#FF6600] dark:text-[#101010]"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Start Journey Timer</span>
                </button>
              ) : (
                <>
                  <span className="rounded-lg bg-[#FFF7ED] px-3 py-1.5 font-mono text-xs font-bold text-[#C2410C]">
                    Key Steps: {journeySteps}
                  </span>
                  <button
                    type="button"
                    onClick={() => setJourneySteps((s) => s + 1)}
                    className="rounded-lg border border-[var(--av-border)] px-2.5 py-1.5 text-xs font-semibold"
                  >
                    +1 Tab Step
                  </button>
                  <button
                    type="button"
                    onClick={() => finishJourney(true)}
                    className="rounded-lg bg-[#15803D] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Mark Completed
                  </button>
                  <button
                    type="button"
                    onClick={() => finishJourney(false)}
                    className="rounded-lg bg-[#B91C1C] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Blocked / Failed
                  </button>
                </>
              )}
              {(results.original || results.improved) && (
                <button
                  type="button"
                  onClick={() => setResults({})}
                  aria-label="Reset journey metrics"
                  className="rounded-lg border border-[var(--av-border)] p-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {(results.original || results.improved) && (
            <div className="mt-3 grid gap-3 border-t border-[var(--av-border)] pt-3 sm:grid-cols-2 text-xs">
              <div className="rounded-xl bg-[var(--av-bg)] p-3">
                <strong>Original Version:</strong>{' '}
                {results.original
                  ? `${results.original.steps} steps, ${results.original.seconds}s — ${
                      results.original.completed ? 'Completed' : 'Blocked'
                    }`
                  : 'Not tested yet'}
              </div>
              <div className="rounded-xl bg-[var(--av-bg)] p-3">
                <strong>Improved Version:</strong>{' '}
                {results.improved
                  ? `${results.improved.steps} steps, ${results.improved.seconds}s — ${
                      results.improved.completed ? 'Completed' : 'Blocked'
                    }`
                  : 'Not tested yet'}
              </div>
            </div>
          )}
        </div>

        <p className="mt-3 text-[11px] text-[var(--av-text-muted)]">{SIMULATION_DISCLAIMER}</p>

        {/* Isolated NovaCart Frame */}
        <div
          className="mt-3 overflow-hidden rounded-2xl border border-[var(--av-border)] bg-white shadow-md"
          style={{ filter: getSimulationCssFilter({ mode: simMode, intensity: 100 }) }}
          onKeyDown={() => {
            if (journeyActive) setJourneySteps((s) => s + 1);
          }}
        >
          <iframe
            title={`NovaCart ${version} demonstration website`}
            src={`${API_BASE}/novacart-demo${version === 'improved' ? '/improved' : ''}`}
            className="h-[680px] w-full border-0"
          />
        </div>
      </main>
    </div>
  );
};
