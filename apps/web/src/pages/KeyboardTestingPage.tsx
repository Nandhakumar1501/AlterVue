import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Download, Pause, Play, RotateCcw } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { ScanSubNav } from '../components/scanner/ScanSubNav';
import { api } from '../services/api';

const API_BASE = import.meta.env.VITE_API_URL || '';

export const KeyboardTestingPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const { data } = useQuery({
    queryKey: ['scan', id],
    queryFn: () => api.getScan(id),
    enabled: Boolean(id),
  });

  const scan = data?.scan;
  const nodes = scan?.keyboardFocusOrder ?? [];
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing || nodes.length === 0) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % nodes.length);
    }, 1200);
    return () => clearInterval(timer);
  }, [playing, nodes.length]);

  const activeNode = nodes[activeIdx];

  const downloadFindings = () => {
    const blob = new Blob([JSON.stringify(nodes, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `keyboard-focus-order-${id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell title="Keyboard Navigation Testing" breadcrumb="Keyboard" activeScanId={id}>
      <ScanSubNav scanId={id} />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Focus Timeline */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-sm font-bold">
                Sequential Focus Timeline ({nodes.length} elements)
              </h2>
              <button
                type="button"
                onClick={downloadFindings}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--av-border)] px-2.5 py-1 text-xs font-semibold"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export</span>
              </button>
            </div>

            {/* Playback Controls */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--av-border)] px-2.5 py-1.5 text-xs font-semibold"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Shift+Tab</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveIdx((i) => Math.min(nodes.length - 1, i + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--av-border)] px-2.5 py-1.5 text-xs font-semibold"
              >
                <span>Tab</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#FF6600] px-3 py-1.5 text-xs font-bold text-[#101010]"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playing ? 'Pause' : 'Auto Play'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setActiveIdx(0);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--av-border)] px-2.5 py-1.5 text-xs font-semibold"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <ol className="mt-4 max-h-[480px] space-y-1.5 overflow-y-auto pr-1">
              {nodes.map((node, idx) => (
                <li key={`${node.selector}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`w-full rounded-xl border p-2.5 text-left text-xs transition-colors ${
                      idx === activeIdx
                        ? 'border-[#FF6600] bg-[#FFF7ED] text-[#101010]'
                        : 'border-[var(--av-border)] bg-[var(--av-bg)] hover:bg-[var(--av-bg-secondary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>
                        {String(node.index).padStart(2, '0')}. {node.accessibleName}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--av-text-muted)]">
                        {node.tagName}
                      </span>
                    </div>
                    {node.potentialIssue && (
                      <div className="mt-1 text-[11px] font-medium text-[#C2410C]">
                        Potential issue (manual review): {node.potentialIssue}
                      </div>
                    )}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Visual Focus Path on Screenshot */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-xs font-semibold">
                Active Focus:{' '}
                <span className="font-mono text-[#C2410C]">
                  {activeNode ? `#${activeNode.index} ${activeNode.selector}` : 'None'}
                </span>
              </div>
              <div className="flex gap-1.5 text-[11px] font-mono">
                {['Tab', 'Shift+Tab', 'Enter', 'Space', 'Esc'].map((k) => (
                  <kbd
                    key={k}
                    className="rounded border border-[var(--av-border)] bg-[var(--av-bg)] px-2 py-0.5"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>

            <div className="relative max-h-[600px] overflow-auto rounded-xl border border-[var(--av-border)] bg-neutral-100">
              {scan?.screenshotUrl ? (
                <div className="relative">
                  <img
                    src={`${API_BASE}${scan.screenshotUrl}`}
                    alt="Keyboard focus overlay preview"
                    className="block w-full h-auto"
                  />
                  {nodes.map((node, idx) => {
                    if (!node.boundingBox || !scan.pageWidth || !scan.pageHeight) return null;
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={`kbd-pin-${idx}`}
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        aria-label={`Focus step ${node.index}: ${node.accessibleName}`}
                        style={{
                          left: `${(node.boundingBox.x / scan.pageWidth) * 100}%`,
                          top: `${(node.boundingBox.y / scan.pageHeight) * 100}%`,
                          width: `${Math.max(2, (node.boundingBox.width / scan.pageWidth) * 100)}%`,
                          height: `${Math.max(2, (node.boundingBox.height / scan.pageHeight) * 100)}%`,
                        }}
                        className={`absolute transition-all ${
                          isActive
                            ? 'border-3 border-[#FF6600] bg-[#FF6600]/25 ring-2 ring-[#101010] z-10'
                            : 'border border-neutral-700/50 bg-neutral-900/5'
                        }`}
                      >
                        <span
                          className={`absolute -top-3 -left-2 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                            isActive ? 'bg-[#FF6600] text-[#101010]' : 'bg-[#101010] text-white'
                          }`}
                        >
                          {node.index}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="p-10 text-center text-sm">Screenshot unavailable.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
