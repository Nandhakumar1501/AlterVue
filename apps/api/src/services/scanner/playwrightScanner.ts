import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Page } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {
  calculateAccessibilityIndicator,
  type AccessibilityIssue,
  type IssueElement,
  type IssueSeverity,
  type KeyboardFocusNode,
  type PreviewPatchOperation,
  type ScanRecord,
  type ScanStage,
  type SemanticNode,
} from '@altervue/shared';
import { sanitizeHtmlSnippet } from '@altervue/accessibility-engine';
import { env } from '../../config/env.js';
import { store } from '../storage/store.js';

let activeScans = 0;
const waitQueue: Array<() => void> = [];

async function acquireScanSlot(): Promise<void> {
  if (activeScans < env.maxConcurrentScans) {
    activeScans++;
    return;
  }
  await new Promise<void>((resolve) => waitQueue.push(resolve));
  activeScans++;
}

function releaseScanSlot() {
  activeScans = Math.max(0, activeScans - 1);
  const next = waitQueue.shift();
  if (next) next();
}

function updateScanProgress(scan: ScanRecord, stage: ScanStage, progress: number) {
  scan.stage = stage;
  scan.progress = progress;
  store.upsertScan(scan);
}

function mapAxeSeverity(impact?: string | null): IssueSeverity {
  switch (impact) {
    case 'critical':
      return 'critical';
    case 'serious':
      return 'serious';
    case 'moderate':
      return 'moderate';
    case 'minor':
      return 'minor';
    default:
      return 'manual_review';
  }
}

function categorizeRule(ruleId: string, tags: string[]): string {
  if (ruleId.includes('contrast') || ruleId.includes('color')) return 'Color & Contrast';
  if (ruleId.includes('alt') || ruleId.includes('image')) return 'Images & Media';
  if (ruleId.includes('label') || ruleId.includes('form') || ruleId.includes('select')) return 'Forms & Labels';
  if (ruleId.includes('heading') || ruleId.includes('landmark') || ruleId.includes('region')) return 'Structure & Landmarks';
  if (ruleId.includes('button') || ruleId.includes('link') || ruleId.includes('aria')) return 'ARIA & Interactive Names';
  if (ruleId.includes('focus') || ruleId.includes('tabindex')) return 'Keyboard & Focus';
  if (tags.includes('wcag22aa')) return 'WCAG 2.2';
  return 'Semantics & HTML';
}

export async function applyPatchesToPage(
  page: Page,
  patches: PreviewPatchOperation[]
): Promise<void> {
  if (!patches.length) return;
  await page.evaluate((ops) => {
    for (const op of ops) {
      try {
        const el = document.querySelector(op.selector) as HTMLElement | null;
        if (!el) continue;
        if (op.action === 'set_style' && op.property) {
          el.style.setProperty(op.property, op.value, 'important');
        } else if (op.action === 'set_attribute' && op.property) {
          el.setAttribute(op.property, op.value);
        } else if (op.action === 'set_text') {
          el.textContent = op.value;
        }
      } catch {
        // Ignore invalid selectors safely
      }
    }
  }, patches);
}

async function extractElementMetadata(
  page: Page,
  selector: string
): Promise<{
  boundingBox: { x: number; y: number; width: number; height: number } | null;
  computedStyles: Record<string, string>;
}> {
  return page.evaluate((sel) => {
    try {
      const el = document.querySelector(sel) as HTMLElement | null;
      if (!el) return { boundingBox: null, computedStyles: {} as Record<string, string> };
      const rect = el.getBoundingClientRect();
      const cs = window.getComputedStyle(el);
      return {
        boundingBox: {
          x: Math.round(rect.left + window.scrollX),
          y: Math.round(rect.top + window.scrollY),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        },
        computedStyles: {
          color: cs.color,
          backgroundColor: cs.backgroundColor,
          fontSize: cs.fontSize,
          outline: cs.outline,
        } as Record<string, string>,
      };
    } catch {
      return { boundingBox: null, computedStyles: {} as Record<string, string> };
    }
  }, selector);
}

async function extractKeyboardFocusOrder(page: Page): Promise<KeyboardFocusNode[]> {
  return page.evaluate(() => {
    const focusableSelectors =
      'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(focusableSelectors));
    const visibleNodes = nodes.filter((el) => {
      const rect = el.getBoundingClientRect();
      const style = window.getComputedStyle(el);
      return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
    });

    return visibleNodes.slice(0, 45).map((el, idx) => {
      const rect = el.getBoundingClientRect();
      const tagName = el.tagName.toLowerCase();
      const id = el.id ? `#${el.id}` : '';
      const cls =
        typeof el.className === 'string' && el.className.trim()
          ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
          : '';
      const selector = `${tagName}${id}${cls}`;
      const accessibleName =
        el.getAttribute('aria-label') ||
        el.textContent?.trim().slice(0, 60) ||
        el.getAttribute('placeholder') ||
        el.getAttribute('title') ||
        '';
      const tabIndex = el.tabIndex;
      const cs = window.getComputedStyle(el);
      const hasVisibleFocus = cs.outlineStyle !== 'none' || cs.boxShadow !== 'none';
      let potentialIssue: string | undefined;
      if (tabIndex > 0) potentialIssue = `Positive tabindex (${tabIndex}) disrupts natural order.`;
      else if (!accessibleName) potentialIssue = 'Focusable element lacks an accessible name.';
      else if (!hasVisibleFocus) potentialIssue = 'Focus indicator may be suppressed (requires manual check).';

      return {
        index: idx + 1,
        selector,
        tagName,
        role: el.getAttribute('role') || tagName,
        accessibleName: accessibleName || '(unnamed control)',
        hasVisibleFocus,
        tabIndex,
        boundingBox: {
          x: Math.round(rect.left + window.scrollX),
          y: Math.round(rect.top + window.scrollY),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        },
        potentialIssue,
      };
    });
  });
}

async function extractSemanticTree(page: Page): Promise<SemanticNode[]> {
  return page.evaluate(() => {
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(
        'header, nav, main, footer, aside, h1, h2, h3, h4, h5, h6, button, a[href], input, select, textarea, img'
      )
    );
    return targets.slice(0, 60).map((el, i) => {
      const tag = el.tagName.toLowerCase();
      const rect = el.getBoundingClientRect();
      const ariaAttrs: Record<string, string> = {};
      for (const attr of Array.from(el.attributes)) {
        if (attr.name.startsWith('aria-') || attr.name === 'role') {
          ariaAttrs[attr.name] = attr.value;
        }
      }
      const explicitRole = el.getAttribute('role');
      const roleMap: Record<string, string> = {
        header: 'banner',
        nav: 'navigation',
        main: 'main',
        footer: 'contentinfo',
        aside: 'complementary',
        a: 'link',
        button: 'button',
        img: 'image',
        input: (el as HTMLInputElement).type === 'checkbox' ? 'checkbox' : 'textbox',
        select: 'combobox',
        textarea: 'textbox',
      };
      const role = explicitRole || (tag.startsWith('h') ? 'heading' : roleMap[tag] || tag);
      const level = tag.startsWith('h') && tag.length === 2 ? Number(tag[1]) : undefined;
      const name =
        el.getAttribute('aria-label') ||
        (tag === 'img' ? el.getAttribute('alt') || '' : '') ||
        el.textContent?.trim().slice(0, 80) ||
        el.getAttribute('placeholder') ||
        '';
      const states: string[] = [];
      if ((el as HTMLButtonElement).disabled) states.push('disabled');
      if (el.getAttribute('aria-expanded')) states.push(`expanded:${el.getAttribute('aria-expanded')}`);

      const speechPreview =
        tag === 'img'
          ? name
            ? `Image, ${name}`
            : 'Image, alternative text missing'
          : level
            ? `Heading level ${level}, ${name || 'empty heading'}`
            : `${role}, ${name || 'accessible name missing'}${states.length ? `, ${states.join(', ')}` : ''}`;

      const idPart = el.id ? `#${el.id}` : '';
      return {
        id: `sem-${i + 1}`,
        role,
        name: name || '(missing accessible name)',
        tagName: tag,
        level,
        states,
        ariaAttributes: ariaAttrs,
        selector: `${tag}${idPart}`,
        boundingBox: {
          x: Math.round(rect.left + window.scrollX),
          y: Math.round(rect.top + window.scrollY),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        },
        speechPreview,
      };
    });
  });
}

export async function runPlaywrightScan(
  scan: ScanRecord,
  resolvedUrl: string,
  patches: PreviewPatchOperation[] = [],
  screenshotSuffix = ''
): Promise<ScanRecord> {
  await acquireScanSlot();
  let browser;
  try {
    scan.status = 'running';
    updateScanProgress(scan, 'preparing_scan', 10);

    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });

    const context = await browser.newContext({
      viewport: { width: scan.viewport.width, height: scan.viewport.height },
      ignoreHTTPSErrors: false,
    });
    const page = await context.newPage();
    page.setDefaultTimeout(env.scanTimeoutMs);

    updateScanProgress(scan, 'connecting_to_website', 22);
    await page.goto(resolvedUrl, { waitUntil: 'domcontentloaded', timeout: env.scanTimeoutMs });
    await page.waitForTimeout(400);

    if (patches.length > 0) {
      await applyPatchesToPage(page, patches);
      await page.waitForTimeout(200);
    }

    updateScanProgress(scan, 'loading_page', 36);
    const pageMeta = await page.evaluate(() => ({
      title: document.title || 'Untitled page',
      lang: document.documentElement.getAttribute('lang') || '',
      width: Math.max(document.documentElement.scrollWidth, window.innerWidth),
      height: Math.max(document.documentElement.scrollHeight, window.innerHeight),
    }));
    scan.pageTitle = pageMeta.title;
    scan.documentLanguage = pageMeta.lang || 'Not specified';
    scan.pageWidth = pageMeta.width;
    scan.pageHeight = pageMeta.height;

    updateScanProgress(scan, 'capturing_preview', 50);
    const fileName = `${scan.id}${screenshotSuffix}.png`;
    const screenshotPath = path.join(env.screenshotsDir, fileName);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    scan.screenshotUrl = `/screenshots/${fileName}`;

    updateScanProgress(scan, 'analysing_accessibility', 68);
    const axeTags =
      scan.wcagTarget === 'WCAG2AA'
        ? ['wcag2a', 'wcag2aa']
        : scan.wcagTarget === 'WCAG21AA'
          ? ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
          : ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

    const axeResults = await new AxeBuilder({ page }).withTags(axeTags).analyze();

    updateScanProgress(scan, 'inspecting_interactive_elements', 82);
    const keyboardFocusOrder = await extractKeyboardFocusOrder(page);
    const semanticTree = await extractSemanticTree(page);

    updateScanProgress(scan, 'processing_results', 92);
    const issues: AccessibilityIssue[] = [];
    let criticalCount = 0;
    let seriousCount = 0;
    let moderateCount = 0;
    let minorCount = 0;
    let manualReviewCount = 0;

    for (const violation of axeResults.violations) {
      const severity = mapAxeSeverity(violation.impact);
      if (severity === 'critical') criticalCount++;
      else if (severity === 'serious') seriousCount++;
      else if (severity === 'moderate') moderateCount++;
      else if (severity === 'minor') minorCount++;

      const issueId = `${scan.id}-${violation.id}`;
      const elements: IssueElement[] = [];

      for (let idx = 0; idx < violation.nodes.length; idx++) {
        const node = violation.nodes[idx];
        const selector = String(node.target?.[0] ?? 'body');
        const meta = await extractElementMetadata(page, selector);
        elements.push({
          id: `${issueId}-el-${idx + 1}`,
          issueId,
          selector,
          sanitizedHtml: sanitizeHtmlSnippet(node.html || ''),
          computedStyles: meta.computedStyles,
          boundingBox: meta.boundingBox,
          failureSummary: node.failureSummary || violation.help,
        });
      }

      issues.push({
        id: issueId,
        scanId: scan.id,
        ruleId: violation.id,
        title: violation.help,
        description: violation.description,
        severity,
        category: categorizeRule(violation.id, violation.tags),
        wcagTags: violation.tags.filter((t) => t.startsWith('wcag')),
        helpUrl: violation.helpUrl,
        status: 'unverified',
        impactExplanation: violation.description,
        recommendedImprovement: violation.help,
        elements,
      });
    }

    // Include incomplete checks as manual_review
    for (const inc of axeResults.incomplete) {
      manualReviewCount++;
      const issueId = `${scan.id}-manual-${inc.id}`;
      const elements: IssueElement[] = [];
      for (let idx = 0; idx < Math.min(inc.nodes.length, 5); idx++) {
        const node = inc.nodes[idx];
        const selector = String(node.target?.[0] ?? 'body');
        const meta = await extractElementMetadata(page, selector);
        elements.push({
          id: `${issueId}-el-${idx + 1}`,
          issueId,
          selector,
          sanitizedHtml: sanitizeHtmlSnippet(node.html || ''),
          computedStyles: meta.computedStyles,
          boundingBox: meta.boundingBox,
          failureSummary: node.failureSummary || 'Requires manual verification.',
        });
      }
      issues.push({
        id: issueId,
        scanId: scan.id,
        ruleId: inc.id,
        title: `${inc.help} (Manual Review)`,
        description: inc.description,
        severity: 'manual_review',
        category: categorizeRule(inc.id, inc.tags),
        wcagTags: inc.tags.filter((t) => t.startsWith('wcag')),
        helpUrl: inc.helpUrl,
        status: 'manual_review_required',
        impactExplanation: inc.description,
        recommendedImprovement: 'Inspect manually to confirm accessibility compliance.',
        elements,
      });
    }

    updateScanProgress(scan, 'preparing_report', 97);
    const passedRules = axeResults.passes.length;
    const failedRules = axeResults.violations.length;
    const incompleteRules = axeResults.incomplete.length;
    const inapplicableRules = axeResults.inapplicable.length;

    scan.passedRules = passedRules;
    scan.failedRules = failedRules;
    scan.incompleteRules = incompleteRules;
    scan.inapplicableRules = inapplicableRules;
    scan.criticalCount = criticalCount;
    scan.seriousCount = seriousCount;
    scan.moderateCount = moderateCount;
    scan.minorCount = minorCount;
    scan.manualReviewCount = manualReviewCount;
    scan.accessibilityIndicator = calculateAccessibilityIndicator(passedRules, failedRules);
    scan.issues = issues;
    scan.keyboardFocusOrder = keyboardFocusOrder;
    scan.semanticTree = semanticTree;
    scan.status = 'completed';
    scan.stage = 'completed';
    scan.progress = 100;
    scan.completedAt = new Date().toISOString();

    store.upsertScan(scan);
    await context.close();
    return scan;
  } catch (err) {
    scan.status = 'failed';
    scan.stage = 'failed';
    scan.errorMessage = err instanceof Error ? err.message : 'Scan execution failed.';
    store.upsertScan(scan);
    return scan;
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    releaseScanSlot();
  }
}
