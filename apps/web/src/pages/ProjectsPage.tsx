import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FolderPlus, Play, Trash2 } from 'lucide-react';
import { formatIndicatorLabel } from '@altervue/shared';
import { AppShell } from '../components/layout/AppShell';
import { api } from '../services/api';

export const ProjectsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data } = useQuery({ queryKey: ['projects'], queryFn: api.listProjects });
  const projects = data?.projects ?? [];

  const [name, setName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.createProject({ name, websiteUrl, description });
      setName('');
      setWebsiteUrl('');
      setDescription('');
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string, projName: string) => {
    if (!window.confirm(`Delete project "${projName}"?`)) return;
    await api.deleteProject(id);
    await queryClient.invalidateQueries({ queryKey: ['projects'] });
  };

  const handleScanProject = async (projId: string, url: string) => {
    const { scan } = await api.createScan({ projectId: projId, websiteUrl: url });
    navigate(`/scan/${scan.id}/progress`);
  };

  return (
    <AppShell title="Project Management" breadcrumb="Projects">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <form
            onSubmit={handleCreate}
            className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-5 space-y-4"
          >
            <h2 className="font-heading text-base font-bold">Create Project</h2>
            <div>
              <label htmlFor="proj-name" className="block text-xs font-semibold">
                Project Name
              </label>
              <input
                id="proj-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Company Storefront"
                className="mt-1 h-10 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="proj-url" className="block text-xs font-semibold">
                Authorized Website URL
              </label>
              <input
                id="proj-url"
                type="text"
                required
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://example.com"
                className="mt-1 h-10 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="proj-desc" className="block text-xs font-semibold">
                Description
              </label>
              <textarea
                id="proj-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--av-border)] bg-[var(--av-bg)] p-3 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#FF6600] text-sm font-bold text-[#101010]"
            >
              <FolderPlus className="h-4 w-4" />
              <span>{creating ? 'Creating...' : 'Create Project'}</span>
            </button>
          </form>
        </div>

        <div className="lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-2">
            {projects.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/projects/${p.id}`}
                      className="font-heading text-base font-bold hover:text-[#C2410C]"
                    >
                      {p.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleDelete(p.id, p.name)}
                      aria-label={`Delete project ${p.name}`}
                      className="rounded-lg p-1.5 text-[var(--av-text-muted)] hover:bg-red-50 hover:text-[#B91C1C]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-1 truncate text-xs text-[var(--av-text-muted)]">
                    {p.websiteUrl}
                  </p>
                  {p.description && (
                    <p className="mt-2 text-xs text-[var(--av-text-secondary)]">{p.description}</p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--av-border)] pt-3">
                  <span className="text-xs font-semibold">
                    Indicator: {p.lastIndicator !== undefined ? formatIndicatorLabel(p.lastIndicator) : '—'}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleScanProject(p.id, p.websiteUrl)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#101010] px-3 py-1.5 text-xs font-bold text-white dark:bg-[#FF6600] dark:text-[#101010]"
                  >
                    <Play className="h-3 w-3" />
                    <span>Scan Now</span>
                  </button>
                </div>
              </div>
            ))}
            {projects.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-[var(--av-border)] p-8 text-center text-sm text-[var(--av-text-muted)]">
                No projects yet. Create a project or start a scan to track website history.
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
