import { describe, expect, it } from 'vitest';
import {
  calculateAccessibilityIndicator,
  formatIndicatorLabel,
  type AccessibilityIssue,
} from '../../packages/shared/src/index';
import {
  buildSvgColorMatrixValues,
  getSimulationCssFilter,
  SIMULATION_METADATA,
} from '../../packages/simulation-engine/src/index';
import {
  contrastRatio,
  generateRuleBasedSuggestion,
  sanitizeHtmlSnippet,
} from '../../packages/accessibility-engine/src/index';
import {
  isPrivateOrReservedIp,
  validateScanTarget,
} from '../../apps/api/src/utils/urlValidator';

describe('Shared Accessibility Indicator', () => {
  it('calculates passed / (passed + failed) * 100', () => {
    expect(calculateAccessibilityIndicator(18, 2)).toBe(90);
    expect(calculateAccessibilityIndicator(0, 5)).toBe(0);
    expect(calculateAccessibilityIndicator(10, 0)).toBe(100);
  });

  it('returns null and Insufficient data when no applicable rules exist', () => {
    const val = calculateAccessibilityIndicator(0, 0);
    expect(val).toBeNull();
    expect(formatIndicatorLabel(val)).toBe('Insufficient data');
  });
});

describe('Vision Simulation Engine', () => {
  it('defines all 12 simulation modes with documented algorithms', () => {
    expect(Object.keys(SIMULATION_METADATA)).toHaveLength(12);
    expect(SIMULATION_METADATA.protanopia.algorithm).toContain('Machado');
  });

  it('generates valid 20-element SVG color matrices', () => {
    const matrix = buildSvgColorMatrixValues('deuteranopia', 1);
    expect(matrix.split(' ')).toHaveLength(20);
  });

  it('returns expected CSS filters for modes', () => {
    expect(getSimulationCssFilter({ mode: 'protanopia' })).toBe('url(#altervue-cvd-protanopia)');
    expect(getSimulationCssFilter({ mode: 'color_inversion' })).toContain('invert(100%)');
    expect(getSimulationCssFilter({ mode: 'original' })).toBe('none');
  });
});

describe('Accessibility & Rule-Based Fix Engine', () => {
  it('computes WCAG contrast ratio accurately', () => {
    // Black on White = 21:1
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBe(21);
    // White on White = 1:1
    expect(contrastRatio([255, 255, 255], [255, 255, 255])).toBe(1);
  });

  it('sanitizes script tags and inline event handlers', () => {
    const dirty = '<button onclick="alert(1)">Buy<script>evil()</script></button>';
    const clean = sanitizeHtmlSnippet(dirty);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onclick=');
  });

  it('generates deterministic contrast fix patch', () => {
    const mockIssue: AccessibilityIssue = {
      id: 'i1',
      scanId: 's1',
      ruleId: 'color-contrast',
      title: 'Elements must meet minimum color contrast ratio thresholds',
      description: 'Insufficient contrast',
      severity: 'serious',
      category: 'Color & Contrast',
      wcagTags: ['wcag2aa'],
      helpUrl: 'https://dequeuniversity.com/rules/axe/4.10/color-contrast',
      status: 'unverified',
      elements: [
        {
          id: 'e1',
          issueId: 'i1',
          selector: '.card-desc',
          sanitizedHtml: '<p class="card-desc">Low contrast</p>',
          computedStyles: { color: 'rgb(161, 161, 170)', backgroundColor: 'rgb(255, 255, 255)' },
          boundingBox: { x: 10, y: 10, width: 100, height: 20 },
          failureSummary: 'Contrast is 2.5:1',
        },
      ],
    };

    const sug = generateRuleBasedSuggestion(mockIssue);
    expect(sug.suggestionSource).toBe('rule_based');
    expect(sug.structuredPatch.length).toBeGreaterThan(0);
    expect(sug.structuredPatch[0].property).toBe('color');
    expect(sug.requiresHumanContext).toBe(false);
  });

  it('flags image-alt suggestions as requiring human context', () => {
    const mockIssue: AccessibilityIssue = {
      id: 'i2',
      scanId: 's1',
      ruleId: 'image-alt',
      title: 'Images must have alternate text',
      description: 'Missing alt',
      severity: 'critical',
      category: 'Images & Media',
      wcagTags: ['wcag2a'],
      helpUrl: '',
      status: 'unverified',
      elements: [
        {
          id: 'e2',
          issueId: 'i2',
          selector: 'img',
          sanitizedHtml: '<img src="a.png">',
          computedStyles: {},
          boundingBox: null,
          failureSummary: 'Element does not have an alt attribute',
        },
      ],
    };
    const sug = generateRuleBasedSuggestion(mockIssue);
    expect(sug.requiresHumanContext).toBe(true);
  });
});

describe('SSRF & URL Validation', () => {
  it('blocks private, loopback, and cloud metadata IPs', () => {
    expect(isPrivateOrReservedIp('127.0.0.1')).toBe(true);
    expect(isPrivateOrReservedIp('10.0.0.5')).toBe(true);
    expect(isPrivateOrReservedIp('192.168.1.1')).toBe(true);
    expect(isPrivateOrReservedIp('169.254.169.254')).toBe(true);
    expect(isPrivateOrReservedIp('8.8.8.8')).toBe(false);
  });

  it('blocks localhost URLs and allows trusted demo://novacart', async () => {
    const localRes = await validateScanTarget('http://localhost:3000', 4000);
    expect(localRes.valid).toBe(false);

    const demoRes = await validateScanTarget('demo://novacart', 4000);
    expect(demoRes.valid).toBe(true);
    expect(demoRes.isDemo).toBe(true);
  });
});
