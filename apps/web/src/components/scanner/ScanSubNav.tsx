import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Columns2,
  Eye,
  Keyboard,
  LayoutGrid,
  Sparkles,
  Volume2,
} from 'lucide-react';

export const ScanSubNav: React.FC<{ scanId: string }> = ({ scanId }) => {
  const location = useLocation();
  const base = `/scan/${scanId}`;

  const tabs = [
    { label: 'Overview', to: `${base}/overview`, icon: LayoutGrid },
    { label: 'Simulator', to: `${base}/simulator`, icon: Eye },
    { label: 'Keyboard', to: `${base}/keyboard`, icon: Keyboard },
    { label: 'Screen Reader', to: `${base}/reader`, icon: Volume2 },
    { label: 'Issues', to: `${base}/issues`, icon: AlertTriangle },
    { label: 'AI Fixes', to: `${base}/fixes`, icon: Sparkles },
    { label: 'Compare', to: `${base}/compare`, icon: Columns2 },
    { label: 'Verify', to: `${base}/verify`, icon: CheckCircle2 },
  ];

  return (
    <nav
      aria-label="Scan studio modules"
      className="mb-5 flex flex-wrap gap-1.5 rounded-2xl border border-[var(--av-border)] bg-[var(--av-surface)] p-2"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = location.pathname === tab.to;
        return (
          <Link
            key={tab.to}
            to={tab.to}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
              active
                ? 'bg-[#101010] text-white dark:bg-[#FF6600] dark:text-[#101010]'
                : 'text-[var(--av-text-secondary)] hover:bg-[var(--av-bg-secondary)] hover:text-[var(--av-text)]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
