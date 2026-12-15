import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AlterVueLogo } from './components/brand/AlterVueLogo';
import { SvgCvdFilters } from './components/simulator/SvgCvdFilters';
import { useAppStore } from './stores/appStore';

const LandingPage = lazy(() => import('./pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const AuthPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.AuthPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })));
const NewScanPage = lazy(() => import('./pages/NewScanPage').then((m) => ({ default: m.NewScanPage })));
const ScanProgressPage = lazy(() => import('./pages/ScanProgressPage').then((m) => ({ default: m.ScanProgressPage })));
const ScanOverviewPage = lazy(() => import('./pages/ScanOverviewPage').then((m) => ({ default: m.ScanOverviewPage })));
const SimulatorPage = lazy(() => import('./pages/SimulatorPage').then((m) => ({ default: m.SimulatorPage })));
const KeyboardTestingPage = lazy(() => import('./pages/KeyboardTestingPage').then((m) => ({ default: m.KeyboardTestingPage })));
const ScreenReaderPage = lazy(() => import('./pages/ScreenReaderPage').then((m) => ({ default: m.ScreenReaderPage })));
const IssuesPage = lazy(() => import('./pages/IssuesPage').then((m) => ({ default: m.IssuesPage })));
const FixesPage = lazy(() => import('./pages/FixesPage').then((m) => ({ default: m.FixesPage })));
const ComparePage = lazy(() => import('./pages/ComparePage').then((m) => ({ default: m.ComparePage })));
const VerifyPage = lazy(() => import('./pages/VerifyPage').then((m) => ({ default: m.VerifyPage })));
const ReportsPage = lazy(() => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const HistoryPage = lazy(() => import('./pages/HistoryPage').then((m) => ({ default: m.HistoryPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const DemoPage = lazy(() => import('./pages/DemoPage').then((m) => ({ default: m.DemoPage })));
const AboutPage = lazy(() => import('./pages/StaticPages').then((m) => ({ default: m.AboutPage })));
const PrivacyPage = lazy(() => import('./pages/StaticPages').then((m) => ({ default: m.PrivacyPage })));

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 10_000, retry: 1 } },
});

const LoadingFallback: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-[var(--av-bg)]">
    <AlterVueLogo variant="loading" />
  </div>
);

export const App: React.FC = () => {
  const { theme, highContrast, reducedMotion, fontScale, enhancedFocus } = useAppStore();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('high-contrast', highContrast);
    root.classList.toggle('reduce-motion', reducedMotion);
    root.classList.toggle('enhanced-focus', enhancedFocus);
    root.style.fontSize = `${fontScale}%`;
  }, [theme, highContrast, reducedMotion, fontScale, enhancedFocus]);

  return (
    <QueryClientProvider client={queryClient}>
      <SvgCvdFilters intensity={100} />
      <BrowserRouter>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/scan" element={<NewScanPage />} />
            <Route path="/scan/:id/progress" element={<ScanProgressPage />} />
            <Route path="/scan/:id/overview" element={<ScanOverviewPage />} />
            <Route path="/scan/:id/simulator" element={<SimulatorPage />} />
            <Route path="/scan/:id/keyboard" element={<KeyboardTestingPage />} />
            <Route path="/scan/:id/reader" element={<ScreenReaderPage />} />
            <Route path="/scan/:id/issues" element={<IssuesPage />} />
            <Route path="/scan/:id/fixes" element={<FixesPage />} />
            <Route path="/scan/:id/compare" element={<ComparePage />} />
            <Route path="/scan/:id/verify" element={<VerifyPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/demo" element={<DemoPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
