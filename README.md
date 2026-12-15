# AlterVue — One Website. Different Perspectives.

**AI-powered web accessibility testing, vision simulation, and automated verification platform.**  
Built for **GenHacks 2026** (AI, Agentic Systems, Cybersecurity & Developer Tools track).

---

## Core Workflow

`SCAN → SIMULATE → IDENTIFY → FIX → VERIFY`

1. **Scan**: Launch an isolated Playwright Chromium browser context (`MAX_CONCURRENT_SCANS=1` by default for 8GB RAM laptops), capture a full-page screenshot, extract keyboard focus order & semantic tree, and run `axe-core` WCAG 2.2 AA checks.
2. **Simulate**: Experience 12 real-time visual perspectives (Protanopia, Deuteranopia, Tritanopia, Achromatopsia, Reduced Visual Acuity, Reduced Contrast, Peripheral Restriction, Central Obstruction, Glare Sensitivity, Magnification 100–400%, Colour Inversion) using Machado/Viénot sRGB matrices and optical filters.
3. **Identify**: Inspect element-level Accessibility Heatmap markers, keyboard tab order, and screen reader semantics preview.
4. **Fix**: Generate context-aware explanations and multi-framework code patches (HTML, CSS, JS, React, Tailwind) via Google Gemini API with a built-in deterministic rule-based fallback.
5. **Verify**: Apply structured patches to an isolated preview and re-run `axe-core` to confirm measurable improvements and detect regressions.
6. **Report**: Export branded PDF, JSON, CSV, or print-friendly HTML reports.

---

## Quick Start (Windows / VS Code)

### 1. Prerequisites
- Node.js 20+ (tested on Node v22.19.0)
- npm 10+

### 2. Install Dependencies & Playwright Browser
```powershell
npm install
npm run playwright:install
```

### 3. Configure Environment (Optional for Local Demo)
Copy `.env.example` to `.env`:
```powershell
Copy-Item .env.example .env
```
> **Note:** AlterVue works out-of-the-box without external credentials! It uses local JSON persistence (`apps/api/data/store.json`), local workspace auth fallback, and the deterministic rule-based fix engine. Add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `GEMINI_API_KEY` in `.env` when ready for cloud persistence & Gemini AI.

### 4. Run Development Servers
```powershell
npm run dev
```
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4000

### 5. Build, Typecheck & Test
```powershell
npm run build
npm run typecheck
npm test
```

---

## Monorepo Structure

```text
altervue/
├── apps/
│   ├── web/        # React + Vite + Tailwind CSS + Recharts + TanStack Query
│   └── api/        # Express + Playwright + axe-core + Gemini + PDFKit
├── packages/
│   ├── shared/                 # Shared TypeScript types & indicator math
│   ├── simulation-engine/      # 12 vision simulation matrices & filters
│   └── accessibility-engine/   # WCAG contrast math, sanitizer & rule-based fixes
├── supabase/migrations/        # PostgreSQL schema & RLS policies
├── tests/unit/                 # Vitest unit tests
└── docs/                       # Architecture, API, and Hackathon Demo Script
```

---

## Important Disclosures
- **Educational Visual Approximations**: Vision simulations are educational approximations and cannot reproduce every individual's experience of a disability.
- **Automated Checks ≠ Full Certification**: Automated `axe-core` rules detect programmatic issues only. Manual testing with keyboards and real screen readers (NVDA, JAWS, VoiceOver) is required for full WCAG 2.2 AA compliance.
