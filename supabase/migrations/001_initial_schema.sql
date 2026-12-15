-- AlterVue Initial Supabase PostgreSQL Schema
-- Enables UUID generation, creates all 9 application tables, indexes, RLS policies, and private storage buckets.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. PROJECTS
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  website_url TEXT NOT NULL,
  description TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON public.projects(user_id);

-- 3. SCANS
CREATE TABLE IF NOT EXISTS public.scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  website_url TEXT NOT NULL,
  viewport JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  progress INTEGER NOT NULL DEFAULT 0,
  accessibility_indicator INTEGER,
  passed_rules INTEGER NOT NULL DEFAULT 0,
  failed_rules INTEGER NOT NULL DEFAULT 0,
  incomplete_rules INTEGER NOT NULL DEFAULT 0,
  critical_count INTEGER NOT NULL DEFAULT 0,
  serious_count INTEGER NOT NULL DEFAULT 0,
  moderate_count INTEGER NOT NULL DEFAULT 0,
  minor_count INTEGER NOT NULL DEFAULT 0,
  screenshot_path TEXT,
  scan_configuration JSONB DEFAULT '{}'::jsonb,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  error_message TEXT
);
CREATE INDEX IF NOT EXISTS idx_scans_user_id ON public.scans(user_id);
CREATE INDEX IF NOT EXISTS idx_scans_project_id ON public.scans(project_id);

-- 4. ISSUES
CREATE TABLE IF NOT EXISTS public.issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id UUID NOT NULL REFERENCES public.scans(id) ON DELETE CASCADE,
  rule_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  severity TEXT NOT NULL,
  category TEXT NOT NULL,
  wcag_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  help_url TEXT,
  status TEXT NOT NULL DEFAULT 'unverified',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_issues_scan_id ON public.issues(scan_id);

-- 5. ISSUE_ELEMENTS
CREATE TABLE IF NOT EXISTS public.issue_elements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id UUID NOT NULL REFERENCES public.issues(id) ON DELETE CASCADE,
  selector TEXT NOT NULL,
  sanitized_html TEXT NOT NULL,
  computed_styles JSONB DEFAULT '{}'::jsonb,
  bounding_box JSONB,
  failure_summary TEXT
);
CREATE INDEX IF NOT EXISTS idx_issue_elements_issue_id ON public.issue_elements(issue_id);

-- 6. AI_SUGGESTIONS
CREATE TABLE IF NOT EXISTS public.ai_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id UUID NOT NULL REFERENCES public.issues(id) ON DELETE CASCADE,
  element_id UUID REFERENCES public.issue_elements(id) ON DELETE SET NULL,
  explanation TEXT NOT NULL,
  original_code TEXT NOT NULL,
  suggested_code TEXT NOT NULL,
  structured_patch JSONB NOT NULL DEFAULT '[]'::jsonb,
  suggestion_source TEXT NOT NULL DEFAULT 'rule_based',
  requires_review BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. VERIFICATIONS
CREATE TABLE IF NOT EXISTS public.verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id UUID NOT NULL REFERENCES public.scans(id) ON DELETE CASCADE,
  suggestion_id UUID REFERENCES public.ai_suggestions(id) ON DELETE SET NULL,
  status TEXT NOT NULL,
  before_result JSONB NOT NULL,
  after_result JSONB NOT NULL,
  regression_result JSONB DEFAULT '[]'::jsonb,
  screenshot_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. REPORTS
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scan_id UUID NOT NULL REFERENCES public.scans(id) ON DELETE CASCADE,
  report_type TEXT NOT NULL CHECK (report_type IN ('pdf', 'json', 'csv', 'html')),
  storage_path TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. SIMULATION_PRESETS
CREATE TABLE IF NOT EXISTS public.simulation_presets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  simulation_type TEXT NOT NULL,
  configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. USER_SETTINGS
CREATE TABLE IF NOT EXISTS public.user_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  theme TEXT NOT NULL DEFAULT 'light',
  reduced_motion BOOLEAN NOT NULL DEFAULT FALSE,
  font_scale INTEGER NOT NULL DEFAULT 100,
  contrast_mode BOOLEAN NOT NULL DEFAULT FALSE,
  scan_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ROW LEVEL SECURITY (Ownership-based policies)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issue_elements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.simulation_presets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users own profile" ON public.profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Users own projects" ON public.projects FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own scans" ON public.scans FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own reports" ON public.reports FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own presets" ON public.simulation_presets FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own settings" ON public.user_settings FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users access scan issues" ON public.issues FOR ALL
  USING (EXISTS (SELECT 1 FROM public.scans s WHERE s.id = scan_id AND s.user_id = auth.uid()));
CREATE POLICY "Users access issue elements" ON public.issue_elements FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.issues i JOIN public.scans s ON s.id = i.scan_id
    WHERE i.id = issue_id AND s.user_id = auth.uid()
  ));
CREATE POLICY "Users access suggestions" ON public.ai_suggestions FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.issues i JOIN public.scans s ON s.id = i.scan_id
    WHERE i.id = issue_id AND s.user_id = auth.uid()
  ));
CREATE POLICY "Users access verifications" ON public.verifications FOR ALL
  USING (EXISTS (SELECT 1 FROM public.scans s WHERE s.id = scan_id AND s.user_id = auth.uid()));

-- Private storage buckets for screenshots and generated reports
INSERT INTO storage.buckets (id, name, public)
VALUES ('screenshots', 'screenshots', false), ('reports', 'reports', false)
ON CONFLICT (id) DO NOTHING;
