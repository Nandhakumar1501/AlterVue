import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Eye,
  Keyboard,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { SimulationMode } from '@altervue/shared';
import { getSimulationCssFilter, SIMULATION_DISCLAIMER } from '@altervue/simulation-engine';
import { Navbar } from '../components/layout/Navbar';
import { AlterVueLogo, EagleEmblem } from '../components/brand/AlterVueLogo';
import { api } from '../services/api';

type HeroPreviewMode = 'original' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'reduced_contrast' | 'improved';

const HERO_MODES: Array<{ id: HeroPreviewMode; label: string }> = [
  { id: 'original', label: 'Original' },
  { id: 'protanopia', label: 'Protanopia' },
  { id: 'deuteranopia', label: 'Deuteranopia' },
  { id: 'tritanopia', label: 'Tritanopia' },
  { id: 'reduced_contrast', label: 'Low Contrast' },
  { id: 'improved', label: 'Improved Version' },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [urlInput, setUrlInput] = useState('');
  const [scanError, setScanError] = useState('');
  const [launching, setLaunching] = useState(false);
  const [heroMode, setHeroMode] = useState<HeroPreviewMode>('deuteranopia');
  const [sliderPos, setSliderPos] = useState(50);

  const handleHeroScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setScanError('');
    if (!urlInput.trim()) {
      setScanError('Enter a public website URL or click "Try Interactive Demo".');
      return;
    }
    setLaunching(true);
    try {
      const { scan } = await api.createScan({ websiteUrl: urlInput.trim(), viewport: 'desktop' });
      navigate(`/scan/${scan.id}/progress`);
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Unable to start scan.');
    } finally {
      setLaunching(false);
    }
  };

  const getHeroFilter = () => {
    if (heroMode === 'improved' || heroMode === 'original') return 'none';
    return getSimulationCssFilter({ mode: heroMode as SimulationMode, intensity: 100 });
  };

  const PreviewCardMock: React.FC<{ improved?: boolean }> = ({ improved = false }) => (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 text-neutral-900 shadow-sm">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-2.5">
        <span className="font-heading text-sm font-bold">NovaCart Store</span>
        <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold">
          {improved ? 'WCAG AA Ready' : 'Unchecked'}
        </span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-neutral-200 p-2.5">
          <div className="h-14 rounded-md bg-neutral-200 flex items-center justify-center text-xs font-medium text-neutral-600">
            Studio Headphones
          </div>
          <p className={`mt-2 text-xs font-semibold ${improved ? 'text-neutral-900' : 'text-neutral-400'}`}>
            Wireless ANC Audio
          </p>
          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-green-600" />
            <span>{improved ? 'In Stock (Ready)' : 'Status'}</span>
          </div>
          <button
            type="button"
            className={`mt-2 w-full rounded-md py-1.5 text-xs font-bold ${
              improved
                ? 'bg-[#101010] text-white outline-2 outline-offset-1 outline-[#FF6600]'
                : 'bg-[#FF8533] text-white'
            }`}
          >
            {improved ? 'Add to Cart' : '+'}
          </button>
        </div>

        <div className="rounded-lg border border-neutral-200 p-2.5">
          <div className="h-14 rounded-md bg-neutral-200 flex items-center justify-center text-xs font-medium text-neutral-600">
            4K Monitor
          </div>
          <p className={`mt-2 text-xs font-semibold ${improved ? 'text-neutral-900' : 'text-neutral-400'}`}>
            27" IPS Display
          </p>
          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-600" />
            <span>{improved ? 'Out of Stock' : 'Status'}</span>
          </div>
          <button
            type="button"
            disabled
            className="mt-2 w-full rounded-md bg-neutral-200 py-1.5 text-xs font-semibold text-neutral-600"
          >
            Unavailable
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--av-bg)] text-[var(--av-text)]">
      <Navbar />

      <main id="main-content">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-[var(--av-border)] bg-[var(--av-surface)] py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FF6600]/30 bg-[#FFF7ED] px-3 py-1 text-xs font-semibold text-[#C2410C]">
                <EagleEmblem size={18} />
                <span>One Website. Different Perspectives.</span>
              </div>

              <h1 className="mt-5 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                See the web through{' '}
                <span className="text-[#C2410C] dark:text-[#FF6600]">different eyes</span>.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--av-text-secondary)] sm:text-lg">
                Discover accessibility barriers, explore different visual perspectives and improve your
                website with AI-powered recommendations.
              </p>

              <form onSubmit={handleHeroScan} className="mt-7 flex flex-col gap-3 sm:flex-row">
                <label htmlFor="hero-url-input" className="sr-only">
                  Website URL to scan
                </label>
                <input
                  id="hero-url-input"
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com"
                  className="h-12 flex-1 rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-4 text-sm text-[var(--av-text)] placeholder:text-[var(--av-text-muted)]"
                />
                <button
                  type="submit"
                  disabled={launching}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#FF6600] px-6 text-sm font-bold text-[#101010] shadow-sm transition-colors hover:bg-[#FF7A1A] disabled:opacity-60"
                >
                  <span>{launching ? 'Starting...' : 'Scan Your Website'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
              {scanError && (
                <p role="alert" className="mt-2 text-sm font-medium text-[#B91C1C]">
                  {scanError}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-4">
                <Link
                  to="/demo"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] px-4 py-2.5 text-sm font-semibold hover:bg-[var(--av-bg-secondary)]"
                >
                  <Eye className="h-4 w-4 text-[#C2410C]" />
                  <span>Try Interactive Demo (NovaCart)</span>
                </Link>
                <span className="text-xs text-[var(--av-text-muted)]">
                  No account required for the bundled demo.
                </span>
              </div>
            </div>

            {/* Interactive Before & After Comparison Slider Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-bg)] p-4 shadow-lg">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--av-text-muted)]">
                    Interactive Perspective Preview
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {HERO_MODES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setHeroMode(m.id)}
                        aria-pressed={heroMode === m.id}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                          heroMode === m.id
                            ? 'bg-[#101010] text-white dark:bg-[#FF6600] dark:text-[#101010]'
                            : 'bg-[var(--av-surface)] text-[var(--av-text-secondary)] border border-[var(--av-border)]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-xl border border-[var(--av-border)]">
                  {/* Left / Base Layer: Original */}
                  <div className="p-2 bg-neutral-100">
                    <PreviewCardMock improved={false} />
                  </div>

                  {/* Right / Clipped Layer: Simulated or Improved */}
                  <div
                    className="absolute inset-0 p-2 bg-neutral-100"
                    style={{
                      clipPath: `inset(0 0 0 ${sliderPos}%)`,
                      filter: getHeroFilter(),
                    }}
                  >
                    <PreviewCardMock improved={heroMode === 'improved'} />
                  </div>

                  {/* Vertical Divider */}
                  <div
                    className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#FF6600]"
                    style={{ left: `${sliderPos}%` }}
                  >
                    <div className="absolute top-1/2 -left-3.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF6600] text-[#101010] shadow">
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <span className="text-xs font-semibold text-[var(--av-text-muted)]">Original</span>
                  <label htmlFor="hero-compare-slider" className="sr-only">
                    Before and after comparison slider
                  </label>
                  <input
                    id="hero-compare-slider"
                    type="range"
                    min={5}
                    max={95}
                    value={sliderPos}
                    onChange={(e) => setSliderPos(Number(e.target.value))}
                    className="h-2 flex-1 accent-[#FF6600]"
                  />
                  <span className="text-xs font-semibold text-[#C2410C] dark:text-[#FF6600]">
                    {HERO_MODES.find((m) => m.id === heroMode)?.label}
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-[var(--av-text-muted)]">
                  {SIMULATION_DISCLAIMER}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* WORKFLOW: SCAN -> SIMULATE -> IDENTIFY -> FIX -> VERIFY */}
        <section id="how-it-works" className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-heading text-3xl font-bold">
                From barrier detection to verified code fixes
              </h2>
              <p className="mt-2 text-[var(--av-text-secondary)]">
                AlterVue combines Playwright browser automation, axe-core auditing, vision simulation,
                AI-assisted remediation, and automated retesting in one workspace.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { step: '01', title: 'SCAN', desc: 'Launch isolated Playwright + axe-core checks on any public URL or NovaCart.' },
                { step: '02', title: 'SIMULATE', desc: 'Experience Protanopia, Deuteranopia, Tritanopia, low contrast, blur, and glare.' },
                { step: '03', title: 'IDENTIFY', desc: 'Inspect element heatmaps, keyboard tab order, and screen reader semantics.' },
                { step: '04', title: 'FIX', desc: 'Generate context-aware HTML, CSS, React, and Tailwind fixes via Gemini or rules.' },
                { step: '05', title: 'VERIFY', desc: 'Apply patches to the preview and re-run axe-core to confirm measurable fixes.' },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-5"
                >
                  <span className="font-mono text-xs font-bold text-[#C2410C] dark:text-[#FF6600]">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2 font-heading text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm text-[var(--av-text-secondary)]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES SHOWCASE */}
        <section id="features" className="border-t border-[var(--av-border)] bg-[var(--av-surface)] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-3xl font-bold">Built for developers, designers, and QA</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Eye,
                  title: 'Vision Simulation Studio',
                  desc: '12 simulation modes using Machado/Viénot sRGB colour matrices, blur, contrast, peripheral & central field masks.',
                },
                {
                  icon: Layers,
                  title: 'Accessibility Heatmap',
                  desc: 'Element-level markers overlaid on actual Playwright screenshots using distinct shapes and labels.',
                },
                {
                  icon: Keyboard,
                  title: 'Keyboard & Journey Testing',
                  desc: 'Visualize Tab focus order, detect missing focus rings, and run keyboard-only checkout journeys on NovaCart.',
                },
                {
                  icon: Volume2,
                  title: 'Screen Reader Semantics',
                  desc: 'Inspect roles, accessible names, headings, landmarks, and preview speech synthesis output.',
                },
                {
                  icon: Sparkles,
                  title: 'AI Fix Engine + Fallback',
                  desc: 'Gemini-powered explanations and multi-framework code patches with deterministic rule-based fallback.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Automated Verification & Reports',
                  desc: 'Re-run axe-core after preview patches and export PDF, JSON, CSV, or print-ready HTML reports.',
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-bg)] p-6"
                  >
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF1E8] text-[#C2410C] dark:bg-[#FF6600]/15 dark:text-[#FF6600]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-heading text-lg font-bold">{feat.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--av-text-secondary)]">
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-[var(--av-border)] py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-3xl font-bold">Frequently Asked Questions</h2>
            <div className="mt-8 space-y-4">
              {[
                {
                  q: 'Do automated checks guarantee full WCAG compliance?',
                  a: 'No. Automated tools like axe-core catch programmatic violations (contrast, missing alt text, unlabelled inputs) but cannot verify subjective context. AlterVue clearly separates automated indicators from manual-review requirements.',
                },
                {
                  q: 'Are the vision simulations exact reproductions of disabilities?',
                  a: 'No. Visual simulations are educational approximations based on recognized colour transformation matrices and optical filters. Individual visual experiences vary.',
                },
                {
                  q: 'Can I test AlterVue without external API keys?',
                  a: 'Yes. The bundled NovaCart demo, Playwright + axe-core scanner, vision simulator, deterministic fix engine, automated verification, and PDF/JSON/CSV reports all work locally.',
                },
              ].map((faq) => (
                <div
                  key={faq.q}
                  className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-5"
                >
                  <h3 className="font-heading text-base font-bold">{faq.q}</h3>
                  <p className="mt-2 text-sm text-[var(--av-text-secondary)]">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="border-t border-[var(--av-border)] bg-[#101010] py-14 text-white">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:text-left">
            <div>
              <h2 className="font-heading text-2xl font-bold sm:text-3xl">
                Ready to see your website from every perspective?
              </h2>
              <p className="mt-2 text-sm text-neutral-300">
                Launch a real accessibility scan or explore the NovaCart interactive demo.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/demo"
                className="rounded-xl border border-neutral-700 px-5 py-3 text-sm font-semibold text-white hover:bg-neutral-800"
              >
                Open Demo
              </Link>
              <Link
                to="/scan"
                className="rounded-xl bg-[#FF6600] px-5 py-3 text-sm font-bold text-[#101010] hover:bg-[#FF7A1A]"
              >
                Start Free Scan
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--av-border)] bg-[var(--av-surface)] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <AlterVueLogo variant="navbar" />
          <div className="flex flex-wrap items-center gap-6 text-sm text-[var(--av-text-secondary)]">
            <Link to="/about" className="hover:text-[#C2410C]">About</Link>
            <Link to="/privacy" className="hover:text-[#C2410C]">Privacy</Link>
            <Link to="/demo" className="hover:text-[#C2410C]">Interactive Demo</Link>
            <Link to="/dashboard" className="hover:text-[#C2410C]">Dashboard</Link>
          </div>
          <p className="text-xs text-[var(--av-text-muted)]">
            GenHacks 2026 — Built with Playwright, axe-core &amp; Gemini.
          </p>
        </div>
      </footer>
    </div>
  );
};
