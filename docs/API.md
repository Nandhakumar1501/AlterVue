# AlterVue REST API Reference

Base URL: `http://localhost:4000`

## Health
- `GET /api/health` — Returns service status and whether Gemini/Supabase keys are configured.

## Projects
- `GET /api/projects` — List all projects.
- `POST /api/projects` — Create a project (`{ name, websiteUrl, description }`).
- `GET /api/projects/:id` — Get project details and its historical scans.
- `PATCH /api/projects/:id` — Update project metadata or archive status.
- `DELETE /api/projects/:id` — Delete a project.

## Scans
- `POST /api/scans` — Start a Playwright + axe-core scan (`{ websiteUrl, viewport, wcagTarget, projectId?, projectName? }`). Supports `demo://novacart` and public HTTP/HTTPS URLs.
- `GET /api/scans` — List all scans.
- `GET /api/scans/:id` — Get full scan record including issues, keyboard focus order, and semantic tree.
- `GET /api/scans/:id/progress` — Poll live scan stage and percentage.
- `GET /api/scans/:id/issues` — List detected issues for a scan.
- `GET /api/scans/:id/preview` — Get screenshot URL, page dimensions, and applied patches.
- `POST /api/scans/:id/cancel` — Cancel a running scan.
- `POST /api/scans/:id/rescan` — Re-run scan on the same target.

## AI Fix Engine
- `POST /api/ai/suggest-fix` — Generate beginner/developer explanations and multi-framework code patches (`{ scanId, issueId, elementId?, userContext? }`).
- `POST /api/ai/explain` — Generate impact explanation.
- `POST /api/ai/regenerate` — Regenerate suggestion with updated context.

## Preview & Automated Verification
- `POST /api/preview/apply` — Apply `PreviewPatchOperation[]` to isolated preview.
- `POST /api/preview/undo` — Undo last preview patch.
- `POST /api/preview/reset` — Clear all preview patches.
- `POST /api/verify` — Re-run Playwright + axe-core with applied patches and compute before/after diff.
- `GET /api/verify/:id` — Retrieve verification result.

## Reports & Settings
- `POST /api/reports/generate` — Generate `pdf`, `json`, `csv`, or `html` report (`{ scanId, format }`).
- `GET /api/reports` — List generated reports.
- `GET /api/reports/:id/download` — Download generated report file.
- `GET /api/settings` / `PATCH /api/settings` — Read or update user preferences.
- `DELETE /api/history` — Clear locally stored scan history.
