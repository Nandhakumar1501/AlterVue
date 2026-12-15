import React from 'react';
import { Navbar } from '../components/layout/Navbar';
import { AlterVueLogo } from '../components/brand/AlterVueLogo';

export const AboutPage: React.FC = () => (
  <div className="min-h-screen bg-[var(--av-bg)] text-[var(--av-text)]">
    <Navbar />
    <main id="main-content" className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <AlterVueLogo variant="full" className="items-start" />
      <h1 className="mt-6 font-heading text-3xl font-bold">About AlterVue</h1>
      <p className="mt-4 text-[var(--av-text-secondary)] leading-relaxed">
        AlterVue is an AI-powered web accessibility testing platform built for GenHacks 2026 under
        the AI, Agentic Systems, Cybersecurity &amp; Developer Tools track. Our mission is to help
        developers, designers, and QA teams understand how people with different visual, motor, and
        assistive-technology needs experience the web.
      </p>
      <div className="mt-8 rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-6 space-y-3 text-sm">
        <h2 className="font-heading text-lg font-bold">Important Methodological Disclosures</h2>
        <p>
          • <strong>Visual Simulations:</strong> All colour-vision deficiency and low-vision
          simulations are educational approximations based on published sRGB transformation matrices
          and optical filters. Individual visual experiences vary.
        </p>
        <p>
          • <strong>Automated Accessibility Checks:</strong> AlterVue uses axe-core to detect
          programmatic WCAG 2.2 AA violations. Automated checks do not represent complete WCAG
          compliance certification and must be paired with manual keyboard and assistive-technology
          testing.
        </p>
      </div>
    </main>
  </div>
);

export const PrivacyPage: React.FC = () => (
  <div className="min-h-screen bg-[var(--av-bg)] text-[var(--av-text)]">
    <Navbar />
    <main id="main-content" className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-heading text-3xl font-bold">Privacy &amp; Scanner Safety</h1>
      <div className="mt-6 space-y-4 text-sm text-[var(--av-text-secondary)] leading-relaxed">
        <p>
          AlterVue scans only authorized public HTTP and HTTPS URLs (plus the bundled NovaCart
          demonstration store). Private IP ranges, localhost, link-local addresses, and cloud
          metadata endpoints are blocked at validation time.
        </p>
        <p>
          The scanner does not collect passwords, authentication cookies, or personal form values.
          When AI suggestions are requested, only sanitized HTML snippets, CSS selectors, and
          computed styles of the affected element are transmitted.
        </p>
      </div>
    </main>
  </div>
);
