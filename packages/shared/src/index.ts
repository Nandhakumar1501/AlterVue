export type ViewportPreset = 'desktop' | 'tablet' | 'mobile';

export interface ViewportDimensions {
  preset: ViewportPreset;
  width: number;
  height: number;
}

export const VIEWPORT_PRESETS: Record<ViewportPreset, ViewportDimensions> = {
  desktop: { preset: 'desktop', width: 1366, height: 768 },
  tablet: { preset: 'tablet', width: 768, height: 1024 },
  mobile: { preset: 'mobile', width: 390, height: 844 },
};

export type IssueSeverity = 'critical' | 'serious' | 'moderate' | 'minor' | 'manual_review';

export type VerificationStatus =
  | 'unverified'
  | 'verified_fixed'
  | 'partially_improved'
  | 'unresolved'
  | 'regression_detected'
  | 'manual_review_required'
  | 'verification_unavailable';

export type ScanStage =
  | 'preparing_scan'
  | 'connecting_to_website'
  | 'loading_page'
  | 'capturing_preview'
  | 'analysing_accessibility'
  | 'inspecting_interactive_elements'
  | 'processing_results'
  | 'preparing_report'
  | 'completed'
  | 'failed'
  | 'cancelled';

export const SCAN_STAGE_LABELS: Record<ScanStage, string> = {
  preparing_scan: 'Preparing scan',
  connecting_to_website: 'Connecting to website',
  loading_page: 'Loading page',
  capturing_preview: 'Capturing preview',
  analysing_accessibility: 'Analysing accessibility',
  inspecting_interactive_elements: 'Inspecting interactive elements',
  processing_results: 'Processing results',
  preparing_report: 'Preparing report',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface IssueElement {
  id: string;
  issueId: string;
  selector: string;
  sanitizedHtml: string;
  computedStyles: Record<string, string>;
  boundingBox: BoundingBox | null;
  failureSummary: string;
}

export interface AccessibilityIssue {
  id: string;
  scanId: string;
  ruleId: string;
  title: string;
  description: string;
  severity: IssueSeverity;
  category: string;
  wcagTags: string[];
  helpUrl: string;
  status: VerificationStatus;
  impactExplanation?: string;
  recommendedImprovement?: string;
  elements: IssueElement[];
}

export interface KeyboardFocusNode {
  index: number;
  selector: string;
  tagName: string;
  role: string;
  accessibleName: string;
  hasVisibleFocus: boolean;
  tabIndex: number;
  boundingBox: BoundingBox | null;
  potentialIssue?: string;
}

export interface SemanticNode {
  id: string;
  role: string;
  name: string;
  tagName: string;
  level?: number;
  value?: string;
  states: string[];
  ariaAttributes: Record<string, string>;
  selector: string;
  boundingBox: BoundingBox | null;
  speechPreview: string;
}

export interface AISuggestion {
  id: string;
  issueId: string;
  elementId?: string;
  beginnerExplanation: string;
  developerExplanation: string;
  reasonOccurred: string;
  whoAffected: string;
  recommendedSolution: string;
  originalCode: string;
  suggestedCode: string;
  codeVariants: {
    html: string;
    css: string;
    javascript: string;
    react: string;
    tailwind: string;
  };
  structuredPatch: PreviewPatchOperation[];
  expectedImprovement: string;
  manualVerificationSteps: string[];
  limitations: string;
  requiresHumanContext: boolean;
  suggestionSource: 'gemini' | 'rule_based';
  createdAt: string;
}

export interface PreviewPatchOperation {
  selector: string;
  action: 'set_style' | 'set_attribute' | 'set_text' | 'add_label' | 'replace_tag_hint';
  property?: string;
  value: string;
  description: string;
}

export interface VerificationResult {
  id: string;
  scanId: string;
  suggestionId?: string;
  status: VerificationStatus;
  beforeIndicator: number | null;
  afterIndicator: number | null;
  beforeFailedRules: number;
  afterFailedRules: number;
  beforeCriticalCount: number;
  afterCriticalCount: number;
  resolvedRules: string[];
  remainingRules: string[];
  regressions: string[];
  afterScreenshotUrl?: string;
  createdAt: string;
}

export interface ScanRecord {
  id: string;
  projectId?: string;
  userId?: string;
  websiteUrl: string;
  isDemo: boolean;
  viewport: ViewportDimensions;
  wcagTarget: 'WCAG2AA' | 'WCAG21AA' | 'WCAG22AA';
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  stage: ScanStage;
  progress: number;
  accessibilityIndicator: number | null;
  passedRules: number;
  failedRules: number;
  incompleteRules: number;
  inapplicableRules: number;
  criticalCount: number;
  seriousCount: number;
  moderateCount: number;
  minorCount: number;
  manualReviewCount: number;
  screenshotUrl?: string;
  pageTitle?: string;
  documentLanguage?: string;
  pageWidth: number;
  pageHeight: number;
  issues: AccessibilityIssue[];
  keyboardFocusOrder: KeyboardFocusNode[];
  semanticTree: SemanticNode[];
  appliedPatches: PreviewPatchOperation[];
  verifications: VerificationResult[];
  startedAt: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface ProjectRecord {
  id: string;
  userId?: string;
  name: string;
  websiteUrl: string;
  description: string;
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
  lastScanId?: string;
  lastIndicator?: number | null;
  lastCriticalCount?: number;
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  highContrast: boolean;
  reducedMotion: boolean;
  fontScale: 100 | 110 | 125 | 150;
  enhancedFocus: boolean;
  defaultViewport: ViewportPreset;
  defaultWcagTarget: 'WCAG2AA' | 'WCAG21AA' | 'WCAG22AA';
  screenshotRetentionDays: number;
}

export interface SimulationPreset {
  id: string;
  name: string;
  mode: SimulationMode;
  intensity: number;
  blurPx: number;
  contrastPercent: number;
  tunnelRadiusPercent: number;
  obstructionSizePercent: number;
  glareIntensity: number;
  magnification: 100 | 125 | 150 | 200 | 300 | 400;
  invertColors: boolean;
}

export type SimulationMode =
  | 'original'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia'
  | 'achromatopsia'
  | 'reduced_acuity'
  | 'reduced_contrast'
  | 'peripheral_restriction'
  | 'central_obstruction'
  | 'glare_sensitivity'
  | 'magnification'
  | 'color_inversion';

/**
 * Transparent 0-100 automated-check indicator:
 * Passed automated rules / (passed + failed applicable automated rules) * 100.
 * Excludes inapplicable and incomplete checks from denominator.
 * Returns null ("Insufficient data") if passed + failed === 0.
 */
export function calculateAccessibilityIndicator(
  passedRules: number,
  failedRules: number
): number | null {
  const total = passedRules + failedRules;
  if (total <= 0) return null;
  return Math.round((passedRules / total) * 100);
}

export function formatIndicatorLabel(indicator: number | null): string {
  return indicator === null ? 'Insufficient data' : `${indicator}%`;
}
