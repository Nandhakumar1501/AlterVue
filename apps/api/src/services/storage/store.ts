import fs from 'node:fs';
import path from 'node:path';
import type {
  AISuggestion,
  ProjectRecord,
  ScanRecord,
  UserSettings,
  VerificationResult,
} from '@altervue/shared';
import { env } from '../../config/env.js';

export interface ReportRecord {
  id: string;
  scanId: string;
  websiteUrl: string;
  reportType: 'pdf' | 'json' | 'csv' | 'html';
  fileName: string;
  filePath: string;
  createdAt: string;
}

interface StoreData {
  projects: ProjectRecord[];
  scans: ScanRecord[];
  suggestions: AISuggestion[];
  verifications: VerificationResult[];
  reports: ReportRecord[];
  settings: UserSettings;
}

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  highContrast: false,
  reducedMotion: false,
  fontScale: 100,
  enhancedFocus: false,
  defaultViewport: 'desktop',
  defaultWcagTarget: 'WCAG22AA',
  screenshotRetentionDays: 7,
};

class LocalStore {
  private filePath: string;
  private data: StoreData;

  constructor() {
    fs.mkdirSync(env.dataDir, { recursive: true });
    fs.mkdirSync(env.screenshotsDir, { recursive: true });
    fs.mkdirSync(env.reportsDir, { recursive: true });
    this.filePath = path.join(env.dataDir, 'store.json');
    this.data = this.load();
  }

  private load(): StoreData {
    if (fs.existsSync(this.filePath)) {
      try {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<StoreData>;
        return {
          projects: parsed.projects ?? [],
          scans: parsed.scans ?? [],
          suggestions: parsed.suggestions ?? [],
          verifications: parsed.verifications ?? [],
          reports: parsed.reports ?? [],
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
        };
      } catch {
        // Fallback to clean store if corrupted
      }
    }
    return {
      projects: [],
      scans: [],
      suggestions: [],
      verifications: [],
      reports: [],
      settings: DEFAULT_SETTINGS,
    };
  }

  private save() {
    fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf-8');
  }

  getProjects(): ProjectRecord[] {
    return this.data.projects;
  }

  getProject(id: string): ProjectRecord | undefined {
    return this.data.projects.find((p) => p.id === id);
  }

  upsertProject(project: ProjectRecord): ProjectRecord {
    const idx = this.data.projects.findIndex((p) => p.id === project.id);
    if (idx >= 0) {
      this.data.projects[idx] = project;
    } else {
      this.data.projects.unshift(project);
    }
    this.save();
    return project;
  }

  deleteProject(id: string): boolean {
    const before = this.data.projects.length;
    this.data.projects = this.data.projects.filter((p) => p.id !== id);
    this.save();
    return this.data.projects.length < before;
  }

  getScans(): ScanRecord[] {
    return this.data.scans;
  }

  getScan(id: string): ScanRecord | undefined {
    return this.data.scans.find((s) => s.id === id);
  }

  upsertScan(scan: ScanRecord): ScanRecord {
    const idx = this.data.scans.findIndex((s) => s.id === scan.id);
    if (idx >= 0) {
      this.data.scans[idx] = scan;
    } else {
      this.data.scans.unshift(scan);
    }
    // Sync project summary if linked
    if (scan.projectId && scan.status === 'completed') {
      const proj = this.getProject(scan.projectId);
      if (proj) {
        proj.lastScanId = scan.id;
        proj.lastIndicator = scan.accessibilityIndicator;
        proj.lastCriticalCount = scan.criticalCount;
        proj.updatedAt = new Date().toISOString();
      }
    }
    this.save();
    return scan;
  }

  getSuggestionsForIssue(issueId: string): AISuggestion[] {
    return this.data.suggestions.filter((s) => s.issueId === issueId);
  }

  saveSuggestion(suggestion: AISuggestion): AISuggestion {
    this.data.suggestions.unshift(suggestion);
    this.save();
    return suggestion;
  }

  saveVerification(verification: VerificationResult): VerificationResult {
    this.data.verifications.unshift(verification);
    this.save();
    return verification;
  }

  getVerification(id: string): VerificationResult | undefined {
    return this.data.verifications.find((v) => v.id === id);
  }

  getReports(): ReportRecord[] {
    return this.data.reports;
  }

  getReport(id: string): ReportRecord | undefined {
    return this.data.reports.find((r) => r.id === id);
  }

  saveReport(report: ReportRecord): ReportRecord {
    this.data.reports.unshift(report);
    this.save();
    return report;
  }

  getSettings(): UserSettings {
    return this.data.settings;
  }

  updateSettings(partial: Partial<UserSettings>): UserSettings {
    this.data.settings = { ...this.data.settings, ...partial };
    this.save();
    return this.data.settings;
  }

  clearHistory() {
    this.data.scans = [];
    this.data.suggestions = [];
    this.data.verifications = [];
    this.data.reports = [];
    this.save();
  }
}

export const store = new LocalStore();
