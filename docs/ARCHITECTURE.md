# AlterVue Architecture

## System Overview
1. **Frontend (`@altervue/web`)**: React 18, TypeScript, Vite, Tailwind CSS v4, TanStack Query, Zustand, Recharts. Route-level lazy loading keeps memory footprint low on 8GB RAM laptops.
2. **Backend API (`@altervue/api`)**: Node.js, Express, Playwright Chromium, `@axe-core/playwright`, Google Gemini SDK, PDFKit.
3. **Shared Packages**:
   - `@altervue/shared`: Domain types, viewport presets, and `calculateAccessibilityIndicator`.
   - `@altervue/simulation-engine`: Machado/Viénot sRGB 3x3 colour-vision deficiency matrices and CSS/SVG filter builders.
   - `@altervue/accessibility-engine`: WCAG relative luminance contrast math, HTML snippet sanitizer, and deterministic rule-based fix generator.
4. **Scanner Safety**:
   - `MAX_CONCURRENT_SCANS=1` semaphore prevents multiple Chromium instances from exhausting RAM.
   - `validateScanTarget` blocks private IPv4/IPv6 ranges, loopback, link-local (`169.254.0.0/16`), and cloud metadata endpoints, while whitelisting `demo://novacart`.
5. **Database (`supabase/migrations/001_initial_schema.sql`)**:
   - 10 PostgreSQL tables with UUID primary keys, foreign keys, indexes, Row Level Security ownership policies, and private storage buckets (`screenshots`, `reports`).
