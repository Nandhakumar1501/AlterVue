import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import fs from 'node:fs';
import { z } from 'zod';
import {
  VIEWPORT_PRESETS,
  type PreviewPatchOperation,
  type ProjectRecord,
  type ScanRecord,
  type VerificationResult,
} from '@altervue/shared';
import { env } from './config/env.js';
import { validateScanTarget } from './utils/urlValidator.js';
import { store } from './services/storage/store.js';
import { renderNovaCartHtml } from './services/demo/novacartHtml.js';
import { runPlaywrightScan } from './services/scanner/playwrightScanner.js';
import { generateAccessibilitySuggestion } from './services/ai/aiService.js';
import { generateReport } from './services/reports/reportService.js';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);
app.use(
  cors({
    origin: [env.frontendUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// Serve captured screenshots
app.use('/screenshots', express.static(env.screenshotsDir));

// Serve bundled NovaCart demo website (Original & Improved)
app.get('/novacart-demo', (_req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderNovaCartHtml('original'));
});

app.get('/novacart-demo/improved', (_req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderNovaCartHtml('improved'));
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'AlterVue API',
    geminiConfigured: Boolean(env.geminiApiKey),
    supabaseConfigured: Boolean(env.supabaseUrl && env.supabaseServiceRoleKey),
    maxConcurrentScans: env.maxConcurrentScans,
  });
});

// ========================
// PROJECTS
// ========================
const projectSchema = z.object({
  name: z.string().min(1).max(120),
  websiteUrl: z.string().min(1).max(500),
  description: z.string().max(500).optional().default(''),
});

app.get('/api/projects', (_req, res) => {
  res.json({ projects: store.getProjects() });
});

app.post('/api/projects', (req, res) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid project data' });
    return;
  }
  const now = new Date().toISOString();
  const project: ProjectRecord = {
    id: `proj-${Date.now()}`,
    name: parsed.data.name,
    websiteUrl: parsed.data.websiteUrl,
    description: parsed.data.description,
    status: 'active',
    createdAt: now,
    updatedAt: now,
  };
  res.status(201).json({ project: store.upsertProject(project) });
});

app.get('/api/projects/:id', (req, res) => {
  const project = store.getProject(req.params.id);
  if (!project) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }
  const scans = store.getScans().filter((s) => s.projectId === project.id);
  res.json({ project, scans });
});

app.patch('/api/projects/:id', (req, res) => {
  const existing = store.getProject(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }
  const updated: ProjectRecord = {
    ...existing,
    ...(req.body.name ? { name: String(req.body.name) } : {}),
    ...(req.body.websiteUrl ? { websiteUrl: String(req.body.websiteUrl) } : {}),
    ...(req.body.description !== undefined ? { description: String(req.body.description) } : {}),
    ...(req.body.status === 'active' || req.body.status === 'archived'
      ? { status: req.body.status }
      : {}),
    updatedAt: new Date().toISOString(),
  };
  res.json({ project: store.upsertProject(updated) });
});

app.delete('/api/projects/:id', (req, res) => {
  const ok = store.deleteProject(req.params.id);
  if (!ok) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }
  res.json({ deleted: true });
});

// ========================
// SCANS
// ========================
const createScanSchema = z.object({
  websiteUrl: z.string().min(1),
  projectId: z.string().optional(),
  projectName: z.string().optional(),
  viewport: z.enum(['desktop', 'tablet', 'mobile']).optional().default('desktop'),
  wcagTarget: z.enum(['WCAG2AA', 'WCAG21AA', 'WCAG22AA']).optional().default('WCAG22AA'),
});

app.post('/api/scans', async (req, res) => {
  const parsed = createScanSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid scan request' });
    return;
  }

  const validation = await validateScanTarget(parsed.data.websiteUrl, env.port);
  if (!validation.valid) {
    res.status(400).json({ error: validation.error });
    return;
  }

  let projectId = parsed.data.projectId;
  if (!projectId && parsed.data.projectName) {
    const now = new Date().toISOString();
    const newProj: ProjectRecord = {
      id: `proj-${Date.now()}`,
      name: parsed.data.projectName,
      websiteUrl: parsed.data.websiteUrl,
      description: 'Created from accessibility scan',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };
    store.upsertProject(newProj);
    projectId = newProj.id;
  }

  const scanId = `scan-${Date.now()}`;
  const vp = VIEWPORT_PRESETS[parsed.data.viewport];
  const scan: ScanRecord = {
    id: scanId,
    projectId,
    websiteUrl: parsed.data.websiteUrl,
    isDemo: validation.isDemo,
    viewport: vp,
    wcagTarget: parsed.data.wcagTarget,
    status: 'queued',
    stage: 'preparing_scan',
    progress: 5,
    accessibilityIndicator: null,
    passedRules: 0,
    failedRules: 0,
    incompleteRules: 0,
    inapplicableRules: 0,
    criticalCount: 0,
    seriousCount: 0,
    moderateCount: 0,
    minorCount: 0,
    manualReviewCount: 0,
    pageWidth: vp.width,
    pageHeight: vp.height,
    issues: [],
    keyboardFocusOrder: [],
    semanticTree: [],
    appliedPatches: [],
    verifications: [],
    startedAt: new Date().toISOString(),
  };

  store.upsertScan(scan);
  // Start background scan job asynchronously
  void runPlaywrightScan(scan, validation.resolvedUrl);
  res.status(202).json({ scan });
});

app.get('/api/scans', (_req, res) => {
  res.json({ scans: store.getScans() });
});

app.get('/api/scans/:id', (req, res) => {
  const scan = store.getScan(req.params.id);
  if (!scan) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }
  res.json({ scan });
});

app.get('/api/scans/:id/progress', (req, res) => {
  const scan = store.getScan(req.params.id);
  if (!scan) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }
  res.json({
    id: scan.id,
    status: scan.status,
    stage: scan.stage,
    progress: scan.progress,
    errorMessage: scan.errorMessage,
  });
});

app.get('/api/scans/:id/issues', (req, res) => {
  const scan = store.getScan(req.params.id);
  if (!scan) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }
  res.json({ issues: scan.issues });
});

app.get('/api/scans/:id/preview', (req, res) => {
  const scan = store.getScan(req.params.id);
  if (!scan) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }
  res.json({
    screenshotUrl: scan.screenshotUrl,
    pageWidth: scan.pageWidth,
    pageHeight: scan.pageHeight,
    appliedPatches: scan.appliedPatches,
  });
});

app.post('/api/scans/:id/cancel', (req, res) => {
  const scan = store.getScan(req.params.id);
  if (!scan) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }
  scan.status = 'cancelled';
  scan.stage = 'cancelled';
  store.upsertScan(scan);
  res.json({ scan });
});

app.post('/api/scans/:id/rescan', async (req, res) => {
  const oldScan = store.getScan(req.params.id);
  if (!oldScan) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }
  const validation = await validateScanTarget(oldScan.websiteUrl, env.port);
  if (!validation.valid) {
    res.status(400).json({ error: validation.error });
    return;
  }
  const newScan: ScanRecord = {
    ...oldScan,
    id: `scan-${Date.now()}`,
    status: 'queued',
    stage: 'preparing_scan',
    progress: 5,
    issues: [],
    keyboardFocusOrder: [],
    semanticTree: [],
    verifications: [],
    startedAt: new Date().toISOString(),
    completedAt: undefined,
  };
  store.upsertScan(newScan);
  void runPlaywrightScan(newScan, validation.resolvedUrl);
  res.status(202).json({ scan: newScan });
});

// ========================
// ACCESSIBILITY DETAILS
// ========================
app.get('/api/scans/:id/keyboard', (req, res) => {
  const scan = store.getScan(req.params.id);
  if (!scan) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }
  res.json({ keyboardFocusOrder: scan.keyboardFocusOrder });
});

app.get('/api/scans/:id/semantics', (req, res) => {
  const scan = store.getScan(req.params.id);
  if (!scan) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }
  res.json({
    documentLanguage: scan.documentLanguage,
    pageTitle: scan.pageTitle,
    semanticTree: scan.semanticTree,
  });
});

app.get('/api/scans/:id/summary', (req, res) => {
  const scan = store.getScan(req.params.id);
  if (!scan) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }
  res.json({
    accessibilityIndicator: scan.accessibilityIndicator,
    passedRules: scan.passedRules,
    failedRules: scan.failedRules,
    incompleteRules: scan.incompleteRules,
    criticalCount: scan.criticalCount,
    seriousCount: scan.seriousCount,
    moderateCount: scan.moderateCount,
    minorCount: scan.minorCount,
    manualReviewCount: scan.manualReviewCount,
  });
});

// ========================
// AI FIX ENGINE
// ========================
app.post('/api/ai/suggest-fix', async (req, res) => {
  const { scanId, issueId, elementId, userContext } = req.body as {
    scanId: string;
    issueId: string;
    elementId?: string;
    userContext?: string;
  };
  const scan = store.getScan(scanId);
  const issue = scan?.issues.find((i) => i.id === issueId);
  if (!scan || !issue) {
    res.status(404).json({ error: 'Scan or issue not found' });
    return;
  }
  const element = elementId ? issue.elements.find((e) => e.id === elementId) : issue.elements[0];
  const suggestion = await generateAccessibilitySuggestion(issue, element, userContext);
  store.saveSuggestion(suggestion);
  res.json({ suggestion });
});

app.post('/api/ai/explain', async (req, res) => {
  const { scanId, issueId } = req.body as { scanId: string; issueId: string };
  const scan = store.getScan(scanId);
  const issue = scan?.issues.find((i) => i.id === issueId);
  if (!scan || !issue) {
    res.status(404).json({ error: 'Scan or issue not found' });
    return;
  }
  const suggestion = await generateAccessibilitySuggestion(issue, issue.elements[0]);
  res.json({
    beginnerExplanation: suggestion.beginnerExplanation,
    developerExplanation: suggestion.developerExplanation,
    whoAffected: suggestion.whoAffected,
  });
});

app.post('/api/ai/regenerate', async (req, res) => {
  const { scanId, issueId, elementId, userContext } = req.body as {
    scanId: string;
    issueId: string;
    elementId?: string;
    userContext?: string;
  };
  const scan = store.getScan(scanId);
  const issue = scan?.issues.find((i) => i.id === issueId);
  if (!scan || !issue) {
    res.status(404).json({ error: 'Scan or issue not found' });
    return;
  }
  const element = elementId ? issue.elements.find((e) => e.id === elementId) : issue.elements[0];
  const suggestion = await generateAccessibilitySuggestion(issue, element, userContext);
  store.saveSuggestion(suggestion);
  res.json({ suggestion });
});

// ========================
// PREVIEW PATCHES & VERIFICATION
// ========================
app.post('/api/preview/apply', (req, res) => {
  const { scanId, patches } = req.body as {
    scanId: string;
    patches: PreviewPatchOperation[];
  };
  const scan = store.getScan(scanId);
  if (!scan) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }
  scan.appliedPatches = [...scan.appliedPatches, ...(patches ?? [])];
  store.upsertScan(scan);
  res.json({ appliedPatches: scan.appliedPatches });
});

app.post('/api/preview/undo', (req, res) => {
  const { scanId } = req.body as { scanId: string };
  const scan = store.getScan(scanId);
  if (!scan) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }
  scan.appliedPatches = scan.appliedPatches.slice(0, -1);
  store.upsertScan(scan);
  res.json({ appliedPatches: scan.appliedPatches });
});

app.post('/api/preview/reset', (req, res) => {
  const { scanId } = req.body as { scanId: string };
  const scan = store.getScan(scanId);
  if (!scan) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }
  scan.appliedPatches = [];
  store.upsertScan(scan);
  res.json({ appliedPatches: [] });
});

app.post('/api/verify', async (req, res) => {
  const { scanId, suggestionId } = req.body as { scanId: string; suggestionId?: string };
  const baselineScan = store.getScan(scanId);
  if (!baselineScan) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }

  const validation = await validateScanTarget(baselineScan.websiteUrl, env.port);
  if (!validation.valid) {
    res.status(400).json({ error: validation.error });
    return;
  }

  // Run a real verification Playwright + axe-core pass with appliedPatches!
  const verifyScanCopy: ScanRecord = {
    ...JSON.parse(JSON.stringify(baselineScan)),
    id: `${baselineScan.id}-verify-${Date.now()}`,
  };

  const afterScan = await runPlaywrightScan(
    verifyScanCopy,
    validation.resolvedUrl,
    baselineScan.appliedPatches,
    `-verify-${Date.now()}`
  );

  const beforeRuleIds = new Set(
    baselineScan.issues.filter((i) => i.severity !== 'manual_review').map((i) => i.ruleId)
  );
  const afterRuleIds = new Set(
    afterScan.issues.filter((i) => i.severity !== 'manual_review').map((i) => i.ruleId)
  );

  const resolvedRules = Array.from(beforeRuleIds).filter((r) => !afterRuleIds.has(r));
  const remainingRules = Array.from(afterRuleIds);
  const regressions = Array.from(afterRuleIds).filter((r) => !beforeRuleIds.has(r));

  let status: VerificationResult['status'] = 'unresolved';
  if (regressions.length > 0) status = 'regression_detected';
  else if (resolvedRules.length > 0 && remainingRules.length === 0) status = 'verified_fixed';
  else if (resolvedRules.length > 0) status = 'partially_improved';

  const verification: VerificationResult = {
    id: `ver-${Date.now()}`,
    scanId: baselineScan.id,
    suggestionId,
    status,
    beforeIndicator: baselineScan.accessibilityIndicator,
    afterIndicator: afterScan.accessibilityIndicator,
    beforeFailedRules: baselineScan.failedRules,
    afterFailedRules: afterScan.failedRules,
    beforeCriticalCount: baselineScan.criticalCount,
    afterCriticalCount: afterScan.criticalCount,
    resolvedRules,
    remainingRules,
    regressions,
    afterScreenshotUrl: afterScan.screenshotUrl,
    createdAt: new Date().toISOString(),
  };

  // Update issue statuses on baseline scan
  for (const issue of baselineScan.issues) {
    if (resolvedRules.includes(issue.ruleId)) {
      issue.status = 'verified_fixed';
    } else if (regressions.includes(issue.ruleId)) {
      issue.status = 'regression_detected';
    }
  }
  baselineScan.verifications.unshift(verification);
  store.upsertScan(baselineScan);
  store.saveVerification(verification);

  res.json({ verification });
});

app.get('/api/verify/:id', (req, res) => {
  const verification = store.getVerification(req.params.id);
  if (!verification) {
    res.status(404).json({ error: 'Verification not found' });
    return;
  }
  res.json({ verification });
});

// ========================
// REPORTS
// ========================
app.post('/api/reports/generate', async (req, res) => {
  const { scanId, format } = req.body as {
    scanId: string;
    format: 'pdf' | 'json' | 'csv' | 'html';
  };
  const scan = store.getScan(scanId);
  if (!scan) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }
  const report = await generateReport(scan, format || 'pdf');
  res.status(201).json({ report });
});

app.get('/api/reports', (_req, res) => {
  res.json({ reports: store.getReports() });
});

app.get('/api/reports/:id/download', (req, res) => {
  const report = store.getReport(req.params.id);
  if (!report || !fs.existsSync(report.filePath)) {
    res.status(404).json({ error: 'Report not found' });
    return;
  }
  res.download(report.filePath, report.fileName);
});

// ========================
// SETTINGS & HISTORY
// ========================
app.get('/api/settings', (_req, res) => {
  res.json({ settings: store.getSettings() });
});

app.patch('/api/settings', (req, res) => {
  const updated = store.updateSettings(req.body);
  res.json({ settings: updated });
});

app.delete('/api/history', (_req, res) => {
  store.clearHistory();
  res.json({ cleared: true });
});

app.listen(env.port, () => {
  console.log(`AlterVue API listening on http://localhost:${env.port}`);
});
