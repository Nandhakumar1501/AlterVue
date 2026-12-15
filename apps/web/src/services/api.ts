import type {
  AISuggestion,
  PreviewPatchOperation,
  ProjectRecord,
  ScanRecord,
  UserSettings,
  VerificationResult,
} from '@altervue/shared';

const BASE = import.meta.env.VITE_API_URL || '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  health: () => request<{ ok: boolean; geminiConfigured: boolean; supabaseConfigured: boolean }>('/api/health'),

  // Projects
  listProjects: () => request<{ projects: ProjectRecord[] }>('/api/projects'),
  createProject: (body: { name: string; websiteUrl: string; description?: string }) =>
    request<{ project: ProjectRecord }>('/api/projects', { method: 'POST', body: JSON.stringify(body) }),
  getProject: (id: string) => request<{ project: ProjectRecord; scans: ScanRecord[] }>(`/api/projects/${id}`),
  updateProject: (id: string, body: Partial<ProjectRecord>) =>
    request<{ project: ProjectRecord }>(`/api/projects/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteProject: (id: string) => request<{ deleted: boolean }>(`/api/projects/${id}`, { method: 'DELETE' }),

  // Scans
  createScan: (body: {
    websiteUrl: string;
    projectId?: string;
    projectName?: string;
    viewport?: 'desktop' | 'tablet' | 'mobile';
    wcagTarget?: 'WCAG2AA' | 'WCAG21AA' | 'WCAG22AA';
  }) => request<{ scan: ScanRecord }>('/api/scans', { method: 'POST', body: JSON.stringify(body) }),
  listScans: () => request<{ scans: ScanRecord[] }>('/api/scans'),
  getScan: (id: string) => request<{ scan: ScanRecord }>(`/api/scans/${id}`),
  getScanProgress: (id: string) =>
    request<{ id: string; status: string; stage: string; progress: number; errorMessage?: string }>(
      `/api/scans/${id}/progress`
    ),
  rescan: (id: string) => request<{ scan: ScanRecord }>(`/api/scans/${id}/rescan`, { method: 'POST' }),
  cancelScan: (id: string) => request<{ scan: ScanRecord }>(`/api/scans/${id}/cancel`, { method: 'POST' }),

  // AI Fix Engine
  suggestFix: (body: { scanId: string; issueId: string; elementId?: string; userContext?: string }) =>
    request<{ suggestion: AISuggestion }>('/api/ai/suggest-fix', { method: 'POST', body: JSON.stringify(body) }),
  regenerateFix: (body: { scanId: string; issueId: string; elementId?: string; userContext?: string }) =>
    request<{ suggestion: AISuggestion }>('/api/ai/regenerate', { method: 'POST', body: JSON.stringify(body) }),

  // Preview Patches & Verification
  applyPatches: (scanId: string, patches: PreviewPatchOperation[]) =>
    request<{ appliedPatches: PreviewPatchOperation[] }>('/api/preview/apply', {
      method: 'POST',
      body: JSON.stringify({ scanId, patches }),
    }),
  undoPatch: (scanId: string) =>
    request<{ appliedPatches: PreviewPatchOperation[] }>('/api/preview/undo', {
      method: 'POST',
      body: JSON.stringify({ scanId }),
    }),
  resetPatches: (scanId: string) =>
    request<{ appliedPatches: PreviewPatchOperation[] }>('/api/preview/reset', {
      method: 'POST',
      body: JSON.stringify({ scanId }),
    }),
  verifyScan: (scanId: string, suggestionId?: string) =>
    request<{ verification: VerificationResult }>('/api/verify', {
      method: 'POST',
      body: JSON.stringify({ scanId, suggestionId }),
    }),

  // Reports
  generateReport: (scanId: string, format: 'pdf' | 'json' | 'csv' | 'html') =>
    request<{ report: { id: string; fileName: string; reportType: string; createdAt: string } }>(
      '/api/reports/generate',
      { method: 'POST', body: JSON.stringify({ scanId, format }) }
    ),
  listReports: () =>
    request<{ reports: Array<{ id: string; scanId: string; websiteUrl: string; reportType: string; fileName: string; createdAt: string }> }>(
      '/api/reports'
    ),
  getReportDownloadUrl: (id: string) => `${BASE}/api/reports/${id}/download`,

  // Settings
  getSettings: () => request<{ settings: UserSettings }>('/api/settings'),
  updateSettings: (settings: Partial<UserSettings>) =>
    request<{ settings: UserSettings }>('/api/settings', { method: 'PATCH', body: JSON.stringify(settings) }),
  clearHistory: () => request<{ cleared: boolean }>('/api/history', { method: 'DELETE' }),
};
