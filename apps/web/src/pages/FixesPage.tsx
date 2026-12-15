import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Copy, Download, RefreshCw, Sparkles, Undo2 } from 'lucide-react';
import type { AISuggestion } from '@altervue/shared';
import { AppShell } from '../components/layout/AppShell';
import { ScanSubNav } from '../components/scanner/ScanSubNav';
import { api } from '../services/api';

export const FixesPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['scan', id],
    queryFn: () => api.getScan(id),
    enabled: Boolean(id),
  });

  const scan = data?.scan;
  const issues = scan?.issues ?? [];
  const initialIssueId = params.get('issue') || issues[0]?.id || '';
  const [selectedIssueId, setSelectedIssueId] = useState(initialIssueId);
  const [userContext, setUserContext] = useState('');
  const [suggestion, setSuggestion] = useState<AISuggestion | null>(null);
  const [loadingFix, setLoadingFix] = useState(false);
  const [explanationTab, setExplanationTab] = useState<'beginner' | 'developer' | 'code'>('beginner');
  const [codeLang, setCodeLang] = useState<'html' | 'css' | 'javascript' | 'react' | 'tailwind'>('html');
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (!selectedIssueId && issues[0]?.id) {
      setSelectedIssueId(issues[0].id);
    }
  }, [issues, selectedIssueId]);

  const selectedIssue = issues.find((i) => i.id === selectedIssueId) ?? issues[0];

  const handleGenerate = async (regenerate = false) => {
    if (!selectedIssue) return;
    setLoadingFix(true);
    setStatusMsg('');
    try {
      const res = regenerate
        ? await api.regenerateFix({ scanId: id, issueId: selectedIssue.id, userContext })
        : await api.suggestFix({ scanId: id, issueId: selectedIssue.id, userContext });
      setSuggestion(res.suggestion);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Failed to generate suggestion.');
    } finally {
      setLoadingFix(false);
    }
  };

  const handleApplyToPreview = async () => {
    if (!suggestion) return;
    await api.applyPatches(id, suggestion.structuredPatch);
    await queryClient.invalidateQueries({ queryKey: ['scan', id] });
    setStatusMsg('Patch applied to isolated preview! Run Automated Verification to confirm.');
  };

  const handleUndo = async () => {
    await api.undoPatch(id);
    await queryClient.invalidateQueries({ queryKey: ['scan', id] });
    setStatusMsg('Last preview patch undone.');
  };

  const handleCopy = () => {
    if (!suggestion) return;
    const text = suggestion.codeVariants[codeLang] || suggestion.suggestedCode;
    void navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownloadPatch = () => {
    if (!suggestion) return;
    const blob = new Blob(
      [
        `/* AlterVue Suggested Patch (${suggestion.suggestionSource}) */\n`,
        `/* Issue: ${selectedIssue?.title} */\n\n`,
        suggestion.suggestedCode,
      ],
      { type: 'text/plain' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `altervue-fix-${selectedIssue?.ruleId || 'patch'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell title="AI Fix Engine" breadcrumb="AI Fixes" activeScanId={id}>
      <ScanSubNav scanId={id} />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Issue Selector */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-4">
            <h2 className="font-heading text-sm font-bold">Select Issue to Remediate</h2>
            <div className="mt-3 max-h-[460px] space-y-1.5 overflow-y-auto pr-1">
              {issues.map((issue) => (
                <button
                  key={issue.id}
                  type="button"
                  onClick={() => {
                    setSelectedIssueId(issue.id);
                    setSuggestion(null);
                  }}
                  className={`w-full rounded-xl border p-2.5 text-left text-xs ${
                    selectedIssue?.id === issue.id
                      ? 'border-[#FF6600] bg-[#FFF7ED] text-[#101010]'
                      : 'border-[var(--av-border)] bg-[var(--av-bg)]'
                  }`}
                >
                  <div className="font-bold uppercase text-[#C2410C]">{issue.severity}</div>
                  <div className="mt-0.5 font-semibold">{issue.title}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* AI Fix Workspace */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-bold">
                  {selectedIssue?.title || 'Select an issue'}
                </h2>
                <p className="text-xs text-[var(--av-text-muted)]">
                  Rule: <code>{selectedIssue?.ruleId}</code> &nbsp;|&nbsp; Applied preview patches:{' '}
                  <strong>{scan?.appliedPatches.length ?? 0}</strong>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!selectedIssue || loadingFix}
                  onClick={() => void handleGenerate(false)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6600] px-4 py-2 text-xs font-bold text-[#101010] hover:bg-[#FF7A1A] disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{loadingFix ? 'Generating...' : 'Generate Fix'}</span>
                </button>
                {suggestion && (
                  <button
                    type="button"
                    onClick={() => void handleGenerate(true)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[var(--av-border)] px-3 py-2 text-xs font-semibold"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Regenerate</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="ai-user-context" className="block text-xs font-semibold">
                Optional Context (e.g., product description for alt text or button purpose)
              </label>
              <input
                id="ai-user-context"
                type="text"
                value={userContext}
                onChange={(e) => setUserContext(e.target.value)}
                placeholder="e.g., Add Studio Pro Headphones to cart"
                className="mt-1 h-10 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-3 text-sm"
              />
            </div>

            {statusMsg && (
              <div
                role="status"
                className="mt-4 rounded-xl border border-[#15803D]/30 bg-emerald-50 p-3 text-xs font-semibold text-[#15803D]"
              >
                {statusMsg}
              </div>
            )}

            {suggestion && (
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--av-border)] pb-2">
                  <div className="flex gap-1.5">
                    {(
                      [
                        ['beginner', 'Beginner Explanation'],
                        ['developer', 'Developer Explanation'],
                        ['code', 'Corrected Code'],
                      ] as const
                    ).map(([t, label]) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setExplanationTab(t)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          explanationTab === t
                            ? 'bg-[#101010] text-white dark:bg-[#FF6600] dark:text-[#101010]'
                            : 'border border-[var(--av-border)]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <span className="rounded-md bg-[var(--av-bg-secondary)] px-2 py-0.5 text-[11px] font-semibold">
                    Source: {suggestion.suggestionSource === 'gemini' ? 'Gemini AI' : 'Rule-Based Engine'}
                  </span>
                </div>

                {explanationTab === 'beginner' && (
                  <div className="space-y-3 text-sm">
                    <p>{suggestion.beginnerExplanation}</p>
                    <div className="rounded-xl bg-[var(--av-bg)] p-3 text-xs">
                      <strong>Who is affected:</strong> {suggestion.whoAffected}
                    </div>
                  </div>
                )}

                {explanationTab === 'developer' && (
                  <div className="space-y-3 text-sm">
                    <p>{suggestion.developerExplanation}</p>
                    <p className="text-xs text-[var(--av-text-secondary)]">
                      <strong>Why it occurred:</strong> {suggestion.reasonOccurred}
                    </p>
                    <p className="text-xs text-[var(--av-text-secondary)]">
                      <strong>Limitations:</strong> {suggestion.limitations}
                    </p>
                  </div>
                )}

                {explanationTab === 'code' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex gap-1">
                        {(['html', 'css', 'javascript', 'react', 'tailwind'] as const).map((lang) => (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setCodeLang(lang)}
                            className={`rounded-md px-2.5 py-1 text-xs font-mono uppercase ${
                              codeLang === lang
                                ? 'bg-[#FF6600] font-bold text-[#101010]'
                                : 'border border-[var(--av-border)]'
                            }`}
                          >
                            {lang}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleCopy}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--av-border)] px-2.5 py-1 text-xs font-semibold"
                        >
                          {copied ? <Check className="h-3.5 w-3.5 text-[#15803D]" /> : <Copy className="h-3.5 w-3.5" />}
                          <span>{copied ? 'Copied' : 'Copy'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleDownloadPatch}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--av-border)] px-2.5 py-1 text-xs font-semibold"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Patch</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                      <div>
                        <div className="mb-1 text-xs font-semibold text-[#B91C1C]">Original</div>
                        <pre className="max-h-56 overflow-auto rounded-xl bg-[#101010] p-3 font-mono text-xs text-neutral-200">
                          {suggestion.originalCode}
                        </pre>
                      </div>
                      <div>
                        <div className="mb-1 text-xs font-semibold text-[#15803D]">
                          Suggested ({codeLang.toUpperCase()})
                        </div>
                        <pre className="max-h-56 overflow-auto rounded-xl bg-[#101010] p-3 font-mono text-xs text-emerald-300">
                          {suggestion.codeVariants[codeLang] || suggestion.suggestedCode}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}

                {suggestion.requiresHumanContext && (
                  <div className="rounded-xl border border-[#A16207]/40 bg-amber-50 p-3 text-xs text-[#A16207]">
                    <strong>Human Confirmation Required:</strong> This suggestion involves
                    business-specific text or image meaning. Review carefully before deploying.
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => void handleApplyToPreview()}
                    className="rounded-xl bg-[#101010] px-4 py-2 text-xs font-bold text-white hover:bg-[#262626] dark:bg-[#FF6600] dark:text-[#101010]"
                  >
                    Apply to Isolated Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleUndo()}
                    className="inline-flex items-center gap-1 rounded-xl border border-[var(--av-border)] px-3 py-2 text-xs font-semibold"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    <span>Undo Patch</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/scan/${id}/verify`)}
                    className="rounded-xl bg-[#FF6600] px-4 py-2 text-xs font-bold text-[#101010]"
                  >
                    Proceed to Verification →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
