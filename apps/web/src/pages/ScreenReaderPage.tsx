import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Play, Square, Volume2 } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { ScanSubNav } from '../components/scanner/ScanSubNav';
import { api } from '../services/api';

export const ScreenReaderPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const { data } = useQuery({
    queryKey: ['scan', id],
    queryFn: () => api.getScan(id),
    enabled: Boolean(id),
  });

  const scan = data?.scan;
  const tree = scan?.semanticTree ?? [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [rate, setRate] = useState(1);

  const selected = tree[selectedIdx];

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  return (
    <AppShell title="Accessibility Semantics & Speech Preview" breadcrumb="Screen Reader" activeScanId={id}>
      <ScanSubNav scanId={id} />

      <div className="mb-4 rounded-xl border border-[var(--av-border)] bg-[var(--av-surface)] px-4 py-3 text-xs text-[var(--av-text-secondary)]">
        <strong>Note:</strong> This is an accessibility semantics and speech synthesis preview. It
        does not replicate NVDA, JAWS, or VoiceOver behaviour. Always verify with real assistive
        technologies.
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Accessibility Tree */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--av-border)] pb-3">
              <div>
                <h2 className="font-heading text-sm font-bold">
                  Accessibility Tree ({tree.length} nodes)
                </h2>
                <div className="text-xs text-[var(--av-text-muted)]">
                  Document Language: <span className="font-semibold">{scan?.documentLanguage || 'Not specified'}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.max(0, selectedIdx - 1);
                    setSelectedIdx(next);
                    if (tree[next]) speakText(tree[next].speechPreview);
                  }}
                  aria-label="Previous semantic element"
                  className="rounded-lg border border-[var(--av-border)] p-1.5"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => selected && speakText(selected.speechPreview)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF6600] px-3 py-1.5 text-xs font-bold text-[#101010]"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Read Aloud</span>
                </button>
                <button
                  type="button"
                  onClick={stopSpeech}
                  aria-label="Stop speech"
                  className="rounded-lg border border-[var(--av-border)] p-1.5"
                >
                  <Square className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.min(tree.length - 1, selectedIdx + 1);
                    setSelectedIdx(next);
                    if (tree[next]) speakText(tree[next].speechPreview);
                  }}
                  aria-label="Next semantic element"
                  className="rounded-lg border border-[var(--av-border)] p-1.5"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-3 max-h-[500px] space-y-1.5 overflow-y-auto pr-1">
              {tree.map((node, idx) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(idx);
                    speakText(node.speechPreview);
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs ${
                    idx === selectedIdx
                      ? 'border-[#FF6600] bg-[#FFF7ED] text-[#101010]'
                      : 'border-[var(--av-border)] bg-[var(--av-bg)] hover:bg-[var(--av-bg-secondary)]'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="inline-block rounded bg-neutral-200 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-neutral-800 mr-2">
                      {node.role}
                      {node.level ? ` L${node.level}` : ''}
                    </span>
                    <span className="font-semibold">{node.name}</span>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-[var(--av-text-muted)]">
                    &lt;{node.tagName}&gt;
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Speech Transcript & Manual Checklist */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-[#C2410C]" />
              <h2 className="font-heading text-sm font-bold">Speech Preview Transcript</h2>
            </div>

            <div className="mt-3 rounded-xl bg-[#101010] p-4 font-mono text-sm text-white">
              {selected ? `"${selected.speechPreview}"` : 'Select an element from the tree.'}
            </div>

            <div className="mt-4">
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="speech-rate">Reading Speed</label>
                <span>{rate}x</span>
              </div>
              <input
                id="speech-rate"
                type="range"
                min={0.5}
                max={2}
                step={0.25}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="mt-1 w-full accent-[#FF6600]"
              />
            </div>

            {selected && (
              <div className="mt-4 space-y-2 text-xs">
                <div>
                  <span className="font-semibold">Selector:</span>{' '}
                  <code className="font-mono">{selected.selector}</code>
                </div>
                <div>
                  <span className="font-semibold">ARIA Attributes:</span>{' '}
                  <code className="font-mono">
                    {Object.keys(selected.ariaAttributes).length
                      ? JSON.stringify(selected.ariaAttributes)
                      : 'None'}
                  </code>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
            <h2 className="font-heading text-sm font-bold">Manual Assistive Tech Checklist</h2>
            <ul className="mt-2 space-y-1.5 text-xs text-[var(--av-text-secondary)]">
              <li>• Verify landmark navigation with NVDA (D key) or VoiceOver Rotor.</li>
              <li>• Confirm dynamic cart/checkout announcements use aria-live regions.</li>
              <li>• Check image alt text conveys meaning in context.</li>
              <li>• Verify form error messages are announced when validation fails.</li>
            </ul>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
