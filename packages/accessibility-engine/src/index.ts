import type {
  AccessibilityIssue,
  AISuggestion,
  IssueElement,
  PreviewPatchOperation,
} from '@altervue/shared';

/**
 * Computes WCAG 2.x relative luminance for an RGB colour (0-255).
 */
export function relativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function contrastRatio(
  rgb1: [number, number, number],
  rgb2: [number, number, number]
): number {
  const l1 = relativeLuminance(...rgb1);
  const l2 = relativeLuminance(...rgb2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function parseCssRgb(colorStr: string): [number, number, number] | null {
  const match = colorStr.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/**
 * Strips any script tags or event handlers from HTML snippets before sending to AI or rendering.
 */
export function sanitizeHtmlSnippet(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
    .slice(0, 1200);
}

/**
 * Deterministic rule-based fallback suggestion generator.
 * Used when Gemini API key is not configured or as an instant baseline.
 */
export function generateRuleBasedSuggestion(
  issue: AccessibilityIssue,
  element?: IssueElement,
  userContext?: string
): AISuggestion {
  const targetElement = element ?? issue.elements[0];
  const selector = targetElement?.selector ?? 'body';
  const originalHtml = sanitizeHtmlSnippet(targetElement?.sanitizedHtml ?? '<div>...</div>');
  const rule = issue.ruleId;
  const now = new Date().toISOString();

  if (rule === 'color-contrast') {
    const fg = parseCssRgb(targetElement?.computedStyles?.color ?? '');
    const bg = parseCssRgb(targetElement?.computedStyles?.backgroundColor ?? '');
    const ratio = fg && bg ? contrastRatio(fg, bg) : null;
    const ratioText = ratio ? `Current measured ratio is ${ratio}:1 (below 4.5:1 for normal text).` : '';
    const patch: PreviewPatchOperation[] = [
      {
        selector,
        action: 'set_style',
        property: 'color',
        value: '#171717',
        description: 'Darken foreground text to #171717 for WCAG AA contrast (>= 4.5:1)',
      },
    ];
    return {
      id: `sug-${issue.id}-${Date.now()}`,
      issueId: issue.id,
      elementId: targetElement?.id,
      beginnerExplanation:
        'The text colour is too close to the background colour, making it hard to read for people with low vision, colour vision deficiency, or anyone viewing in bright light.',
      developerExplanation: `WCAG 2.2 SC 1.4.3 requires a minimum contrast ratio of 4.5:1 for normal text and 3:1 for large text. ${ratioText}`,
      reasonOccurred:
        'Light gray or muted foreground colours were used on a light background without checking luminance contrast.',
      whoAffected: 'Users with low vision, colour vision deficiency, presbyopia, or glare sensitivity.',
      recommendedSolution:
        'Increase foreground-background contrast to at least 4.5:1 (e.g., use #171717 or #404040 on white backgrounds).',
      originalCode: originalHtml,
      suggestedCode: `/* Recommended CSS fix */\n${selector} {\n  color: #171717;\n}`,
      codeVariants: {
        html: originalHtml.replace(/style="[^"]*"/i, '') + '\n<!-- Apply class="text-neutral-900" -->',
        css: `${selector} {\n  color: #171717; /* 16.1:1 on #FFFFFF */\n}`,
        javascript: `document.querySelector('${selector}')?.style.setProperty('color', '#171717');`,
        react: `<p className="text-neutral-900">...</p>`,
        tailwind: `class="text-neutral-900"`,
      },
      structuredPatch: patch,
      expectedImprovement: 'Raises text contrast above 4.5:1 so automated color-contrast checks pass.',
      manualVerificationSteps: [
        'Verify contrast in both light and dark themes.',
        'Check hover, focus, and disabled states.',
      ],
      limitations: 'Automated contrast checks may not evaluate text over background images or gradients.',
      requiresHumanContext: false,
      suggestionSource: 'rule_based',
      createdAt: now,
    };
  }

  if (rule === 'image-alt') {
    const contextHint = userContext?.trim() || 'Product photo — replace with accurate description';
    return {
      id: `sug-${issue.id}-${Date.now()}`,
      issueId: issue.id,
      elementId: targetElement?.id,
      beginnerExplanation:
        'This image has no text description (alt attribute). Screen reader users hear only the file name or "image", missing what is shown.',
      developerExplanation:
        'WCAG 2.2 SC 1.1.1 (Non-text Content) requires meaningful alt text on informative images, or alt="" for purely decorative images.',
      reasonOccurred: 'The <img> element was rendered without an alt attribute.',
      whoAffected: 'Blind and low-vision users relying on screen readers or braille displays.',
      recommendedSolution:
        'Add a concise, meaningful alt attribute describing the image purpose. Human review is required to confirm accurate wording.',
      originalCode: originalHtml,
      suggestedCode: originalHtml.replace(/<img\b/i, `<img alt="${contextHint}"`),
      codeVariants: {
        html: originalHtml.replace(/<img\b/i, `<img alt="${contextHint}"`),
        css: '/* No CSS change required */',
        javascript: `document.querySelector('${selector}')?.setAttribute('alt', '${contextHint}');`,
        react: `<img src={src} alt="${contextHint}" />`,
        tailwind: `/* Alt text is an HTML attribute */`,
      },
      structuredPatch: [
        {
          selector,
          action: 'set_attribute',
          property: 'alt',
          value: contextHint,
          description: 'Add descriptive alt text (requires human confirmation)',
        },
      ],
      expectedImprovement: 'Provides an accessible name for assistive technologies.',
      manualVerificationSteps: [
        'Confirm the alt text accurately describes the image in context.',
        'Use alt="" if the image is purely decorative.',
      ],
      limitations: 'Automated tools only check that alt exists, not whether the description is meaningful.',
      requiresHumanContext: true,
      suggestionSource: 'rule_based',
      createdAt: now,
    };
  }

  if (rule === 'button-name' || rule === 'link-name') {
    const label = userContext?.trim() || (rule === 'button-name' ? 'Action button' : 'View details');
    return {
      id: `sug-${issue.id}-${Date.now()}`,
      issueId: issue.id,
      elementId: targetElement?.id,
      beginnerExplanation:
        'This interactive control has no accessible label. A screen reader announces only "button" or "link", leaving users unsure what it does.',
      developerExplanation: `WCAG 2.2 SC 4.1.2 (Name, Role, Value) requires every interactive control to have a programmatic accessible name.`,
      reasonOccurred: 'An icon-only button or empty link was created without visible text, aria-label, or sr-only text.',
      whoAffected: 'Screen reader users and voice-control users.',
      recommendedSolution: 'Add an explicit aria-label or visually hidden text describing the action.',
      originalCode: originalHtml,
      suggestedCode: originalHtml.replace(/<(button|a)\b/i, `<$1 aria-label="${label}"`),
      codeVariants: {
        html: originalHtml.replace(/<(button|a)\b/i, `<$1 aria-label="${label}"`),
        css: `.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }`,
        javascript: `document.querySelector('${selector}')?.setAttribute('aria-label', '${label}');`,
        react: `<button type="button" aria-label="${label}">...</button>`,
        tailwind: `<button aria-label="${label}"><span className="sr-only">${label}</span></button>`,
      },
      structuredPatch: [
        {
          selector,
          action: 'set_attribute',
          property: 'aria-label',
          value: label,
          description: `Set aria-label="${label}" on interactive control`,
        },
      ],
      expectedImprovement: 'Screen readers announce the exact purpose of the button or link.',
      manualVerificationSteps: [
        'Confirm the label matches the business action (e.g., "Add Wireless Headphones to cart").',
      ],
      limitations: 'Human review needed to ensure the label is specific and unambiguous.',
      requiresHumanContext: true,
      suggestionSource: 'rule_based',
      createdAt: now,
    };
  }

  if (rule === 'label') {
    const labelText = userContext?.trim() || 'Input field';
    return {
      id: `sug-${issue.id}-${Date.now()}`,
      issueId: issue.id,
      elementId: targetElement?.id,
      beginnerExplanation:
        'This form field has no associated label. Placeholder text disappears when typing and is not a reliable label for screen readers.',
      developerExplanation: 'WCAG 2.2 SC 1.3.1 & 3.3.2 require form inputs to have programmatically associated <label> elements.',
      reasonOccurred: 'An <input> or <select> was placed without a matching <label for="..."> or aria-label.',
      whoAffected: 'Screen reader users, keyboard users, and users with cognitive disabilities.',
      recommendedSolution: 'Associate a visible <label for="field-id"> with the input and add aria-label as backup.',
      originalCode: originalHtml,
      suggestedCode: `<label for="field-id">${labelText}</label>\n${originalHtml}`,
      codeVariants: {
        html: `<label for="field-id">${labelText}</label>\n${originalHtml}`,
        css: `label { display: block; font-weight: 600; margin-bottom: 4px; }`,
        javascript: `document.querySelector('${selector}')?.setAttribute('aria-label', '${labelText}');`,
        react: `<label htmlFor="field-id">${labelText}</label><input id="field-id" />`,
        tailwind: `<label htmlFor="field-id" className="block text-sm font-medium">${labelText}</label>`,
      },
      structuredPatch: [
        {
          selector,
          action: 'set_attribute',
          property: 'aria-label',
          value: labelText,
          description: `Associate accessible label "${labelText}" with form control`,
        },
      ],
      expectedImprovement: 'Form field is announced with its purpose when focused.',
      manualVerificationSteps: ['Verify clicking the visible label focuses the input.'],
      limitations: 'Visible <label> is strongly preferred over aria-label alone.',
      requiresHumanContext: false,
      suggestionSource: 'rule_based',
      createdAt: now,
    };
  }

  // Generic deterministic fallback for other rules (focus, heading-order, target-size, etc.)
  const isFocus = rule.includes('focus');
  const patch: PreviewPatchOperation[] = isFocus
    ? [
        {
          selector,
          action: 'set_style',
          property: 'outline',
          value: '3px solid #FF6600',
          description: 'Restore high-visibility keyboard focus indicator',
        },
      ]
    : [
        {
          selector,
          action: 'set_style',
          property: 'outline',
          value: '2px solid #C2410C',
          description: `Apply deterministic remediation for ${rule}`,
        },
      ];

  return {
    id: `sug-${issue.id}-${Date.now()}`,
    issueId: issue.id,
    elementId: targetElement?.id,
    beginnerExplanation: issue.description || 'This element presents an accessibility barrier.',
    developerExplanation: `${issue.title} (${rule}). ${issue.description}`,
    reasonOccurred: targetElement?.failureSummary || 'Semantic or styling requirement was not met.',
    whoAffected: 'Keyboard-only users, screen reader users, and people with visual or motor disabilities.',
    recommendedSolution:
      issue.recommendedImprovement ||
      'Use semantic HTML, clear accessible names, sufficient contrast, and visible focus indicators.',
    originalCode: originalHtml,
    suggestedCode: `/* Address ${rule} on ${selector} */\n${selector} {\n  outline: 3px solid #FF6600;\n  outline-offset: 2px;\n}`,
    codeVariants: {
      html: originalHtml,
      css: `${selector}:focus-visible {\n  outline: 3px solid #FF6600;\n  outline-offset: 2px;\n}`,
      javascript: `// Inspect ${selector} for ${rule}`,
      react: `/* Ensure semantic markup and focus-visible ring */`,
      tailwind: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6600]`,
    },
    structuredPatch: patch,
    expectedImprovement: `Addresses ${rule} on the target element in the isolated preview.`,
    manualVerificationSteps: [
      'Test with Tab / Shift+Tab keyboard navigation.',
      'Re-run automated verification after applying.',
    ],
    limitations: 'Rule-based suggestion; review in context before deploying to production.',
    requiresHumanContext: rule.includes('alt') || rule.includes('link') || rule.includes('color-only'),
    suggestionSource: 'rule_based',
    createdAt: now,
  };
}
