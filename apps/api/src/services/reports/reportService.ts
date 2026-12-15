import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import { formatIndicatorLabel, type ScanRecord } from '@altervue/shared';
import { env } from '../../config/env.js';
import { store, type ReportRecord } from '../storage/store.js';

export async function generateReport(
  scan: ScanRecord,
  format: 'pdf' | 'json' | 'csv' | 'html'
): Promise<ReportRecord> {
  const id = `rep-${Date.now()}`;
  const ext = format;
  const fileName = `altervue-report-${scan.id}.${ext}`;
  const filePath = path.join(env.reportsDir, fileName);

  if (format === 'json') {
    fs.writeFileSync(
      filePath,
      JSON.stringify(
        {
          platform: 'AlterVue',
          tagline: 'One Website. Different Perspectives.',
          generatedAt: new Date().toISOString(),
          disclaimer:
            'Automated accessibility checks do not represent complete WCAG compliance certification. Manual testing with assistive technologies is required.',
          scan,
        },
        null,
        2
      ),
      'utf-8'
    );
  } else if (format === 'csv') {
    const header = [
      'Rule ID',
      'Title',
      'Severity',
      'Category',
      'WCAG Tags',
      'Affected Elements',
      'Status',
      'Help URL',
    ].join(',');
    const rows = scan.issues.map((issue) =>
      [
        issue.ruleId,
        `"${issue.title.replace(/"/g, '""')}"`,
        issue.severity,
        `"${issue.category}"`,
        `"${issue.wcagTags.join(' ')}"`,
        issue.elements.length,
        issue.status,
        issue.helpUrl,
      ].join(',')
    );
    fs.writeFileSync(filePath, [header, ...rows].join('\n'), 'utf-8');
  } else if (format === 'html') {
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>AlterVue Accessibility Report — ${scan.websiteUrl}</title>
  <style>
    body { font-family: Inter, system-ui, sans-serif; color: #101010; max-width: 960px; margin: 40px auto; padding: 0 24px; line-height: 1.6; }
    .header { border-bottom: 4px solid #FF6600; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
    .brand { font-size: 28px; font-weight: 800; font-style: italic; }
    .brand span { color: #FF6600; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 20px 0; }
    .stat { border: 1px solid #E5E7EB; border-radius: 12px; padding: 14px; background: #FAFAFA; }
    .stat-val { font-size: 24px; font-weight: 800; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    th, td { border: 1px solid #E5E7EB; padding: 10px; text-align: left; font-size: 13px; vertical-align: top; }
    th { background: #F5F5F5; }
    .notice { background: #FFF7ED; border: 1px solid #FF6600; padding: 12px 16px; border-radius: 10px; margin-top: 24px; font-size: 13px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">Alter<span>V</span>ue</div>
      <div style="font-size:12px;color:#525252;">One Website. Different Perspectives.</div>
    </div>
    <div style="text-align:right;font-size:13px;">
      <div><strong>Scan ID:</strong> ${scan.id}</div>
      <div><strong>Date:</strong> ${new Date(scan.completedAt || scan.startedAt).toLocaleString()}</div>
    </div>
  </div>
  <h1>Accessibility Audit Report</h1>
  <p><strong>Target:</strong> ${scan.websiteUrl} &nbsp;|&nbsp; <strong>Viewport:</strong> ${scan.viewport.width}x${scan.viewport.height} (${scan.viewport.preset}) &nbsp;|&nbsp; <strong>Target Standard:</strong> ${scan.wcagTarget}</p>
  <div class="grid">
    <div class="stat"><div>Automated Indicator</div><div class="stat-val">${formatIndicatorLabel(scan.accessibilityIndicator)}</div></div>
    <div class="stat"><div>Critical Issues</div><div class="stat-val" style="color:#B91C1C;">${scan.criticalCount}</div></div>
    <div class="stat"><div>Serious Issues</div><div class="stat-val" style="color:#C2410C;">${scan.seriousCount}</div></div>
    <div class="stat"><div>Manual Review</div><div class="stat-val">${scan.manualReviewCount}</div></div>
  </div>
  <h2>Detected Issues (${scan.issues.length})</h2>
  <table>
    <thead><tr><th>Rule</th><th>Severity</th><th>Elements</th><th>Description</th></tr></thead>
    <tbody>
      ${scan.issues
        .map(
          (i) =>
            `<tr><td><code>${i.ruleId}</code></td><td>${i.severity}</td><td>${i.elements.length}</td><td><strong>${i.title}</strong><br/>${i.description}</td></tr>`
        )
        .join('')}
    </tbody>
  </table>
  <div class="notice">
    <strong>Testing Limitations:</strong> This report reflects automated rule checks (axe-core) and does not represent complete WCAG certification. Manual testing with keyboard and screen readers (NVDA, JAWS, VoiceOver) is required.
  </div>
</body>
</html>`;
    fs.writeFileSync(filePath, html, 'utf-8');
  } else {
    // Real PDF generation via PDFKit
    await new Promise<void>((resolve, reject) => {
      const doc = new PDFDocument({ margin: 48, size: 'A4' });
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      // Header Accent Bar
      doc.rect(48, 42, 500, 4).fill('#FF6600');
      doc.moveDown(1.2);
      doc.fillColor('#101010').fontSize(24).font('Helvetica-Bold').text('AlterVue Accessibility Report');
      doc.fontSize(11).font('Helvetica').fillColor('#525252').text('One Website. Different Perspectives.');
      doc.moveDown(1);

      doc.fontSize(11).fillColor('#101010');
      doc.text(`Target Website: ${scan.websiteUrl}`);
      doc.text(`Scan Date: ${new Date(scan.completedAt || scan.startedAt).toUTCString()}`);
      doc.text(`Viewport: ${scan.viewport.width}x${scan.viewport.height} (${scan.viewport.preset})`);
      doc.text(`Accessibility Target: ${scan.wcagTarget}`);
      doc.moveDown(1);

      doc.rect(48, doc.y, 500, 2).fill('#E5E7EB');
      doc.moveDown(0.8);

      doc.fontSize(15).font('Helvetica-Bold').fillColor('#101010').text('Executive Summary');
      doc.moveDown(0.4);
      doc.fontSize(11).font('Helvetica');
      doc.text(`Automated-Check Indicator: ${formatIndicatorLabel(scan.accessibilityIndicator)}`);
      doc.text(`Passed Rules: ${scan.passedRules}   |   Failed Rules: ${scan.failedRules}   |   Incomplete (Manual Review): ${scan.incompleteRules}`);
      doc.text(`Severity Counts — Critical: ${scan.criticalCount}, Serious: ${scan.seriousCount}, Moderate: ${scan.moderateCount}, Minor: ${scan.minorCount}`);
      doc.moveDown(1);

      doc.fontSize(15).font('Helvetica-Bold').text(`Detected Issues (${scan.issues.length})`);
      doc.moveDown(0.5);

      for (const issue of scan.issues.slice(0, 25)) {
        doc.fontSize(11).font('Helvetica-Bold').fillColor('#C2410C').text(`[${issue.severity.toUpperCase()}] ${issue.title} (${issue.ruleId})`);
        doc.fontSize(10).font('Helvetica').fillColor('#101010').text(`Affected elements: ${issue.elements.length} | WCAG: ${issue.wcagTags.join(', ') || 'N/A'}`);
        doc.fontSize(9.5).fillColor('#525252').text(issue.description);
        doc.moveDown(0.6);
      }

      doc.moveDown(1);
      doc.fontSize(12).font('Helvetica-Bold').fillColor('#101010').text('Testing Limitations & Manual Checklist');
      doc.fontSize(9.5).font('Helvetica').fillColor('#525252').text(
        'Automated accessibility checks detect programmatic violations only and do not constitute complete WCAG compliance certification. Visual simulations are educational approximations. Always verify with real assistive technologies (NVDA, JAWS, VoiceOver) and keyboard-only testing.'
      );

      doc.end();
      stream.on('finish', resolve);
      stream.on('error', reject);
    });
  }

  const record: ReportRecord = {
    id,
    scanId: scan.id,
    websiteUrl: scan.websiteUrl,
    reportType: format,
    fileName,
    filePath,
    createdAt: new Date().toISOString(),
  };
  return store.saveReport(record);
}
