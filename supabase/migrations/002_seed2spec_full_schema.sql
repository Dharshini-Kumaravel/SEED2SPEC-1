-- SEED2SPEC Full Multi-User Collaboration, Visual Blueprint, Milestones & Visual Deliverables Schema
-- Extends 001_briefready_schema.sql with full PostgreSQL, RLS, Storage, and Realtime support.

-- 1. Extend existing tables with SEED2SPEC columns
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS target_audience TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS main_objective TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS preferred_language TEXT DEFAULT 'English',
  ADD COLUMN IF NOT EXISTS technical_preferences TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS additional_notes TEXT DEFAULT '';

ALTER TABLE public.requirements
  ADD COLUMN IF NOT EXISTS original_input TEXT,
  ADD COLUMN IF NOT EXISTS original_language TEXT DEFAULT 'English',
  ADD COLUMN IF NOT EXISTS is_ai_proposed BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.clarification_questions
  ADD COLUMN IF NOT EXISTS preferred_language TEXT DEFAULT 'English';

ALTER TABLE public.clarification_answers
  ADD COLUMN IF NOT EXISTS original_input TEXT,
  ADD COLUMN IF NOT EXISTS input_method TEXT DEFAULT 'text' CHECK (input_method IN ('text', 'voice'));

ALTER TABLE public.project_briefs
  ADD COLUMN IF NOT EXISTS version_number INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS features TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS dependencies TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS technical_recommendations TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS change_request_note TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS shared_with_developer BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS version_history JSONB NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.messages
  ADD COLUMN IF NOT EXISTS original_text TEXT,
  ADD COLUMN IF NOT EXISTS original_language TEXT DEFAULT 'English',
  ADD COLUMN IF NOT EXISTS input_method TEXT DEFAULT 'text' CHECK (input_method IN ('text', 'voice')),
  ADD COLUMN IF NOT EXISTS attachments JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 2. Milestones
CREATE TABLE IF NOT EXISTS public.milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  target_date DATE,
  status TEXT NOT NULL DEFAULT 'Planned' CHECK (status IN ('Planned', 'In Progress', 'Submitted for Review', 'Completed')),
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Extend tasks to link milestones & support expanded statuses
ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS milestone_id UUID REFERENCES public.milestones(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS start_date DATE,
  ADD COLUMN IF NOT EXISTS assigned_member_name TEXT DEFAULT '';

ALTER TABLE public.tasks DROP CONSTRAINT IF EXISTS tasks_status_check;
ALTER TABLE public.tasks
  ADD CONSTRAINT tasks_status_check CHECK (status IN ('To Do', 'Not Started', 'In Progress', 'Under Review', 'Completed'));

-- 3. Visual Project Blueprints
CREATE TABLE IF NOT EXISTS public.project_blueprints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID UNIQUE NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  blueprint_data JSONB NOT NULL,
  ai_mode TEXT NOT NULL DEFAULT 'heuristic-nlp',
  scope_snapshot_count INTEGER NOT NULL DEFAULT 0,
  generated_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Visual Deliverable Submissions (Immutable version history: never overwrite prior versions)
CREATE TABLE IF NOT EXISTS public.deliverable_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  milestone_id UUID REFERENCES public.milestones(id) ON DELETE SET NULL,
  milestone_name TEXT NOT NULL,
  submission_title TEXT NOT NULL,
  description TEXT DEFAULT '',
  version_number INTEGER NOT NULL DEFAULT 1,
  submitted_by UUID NOT NULL REFERENCES public.profiles(id),
  submitted_by_name TEXT NOT NULL,
  review_status TEXT NOT NULL DEFAULT 'Submitted for Review' CHECK (
    review_status IN (
      'Draft',
      'Submitted for Review',
      'Under Review',
      'Changes Requested',
      'Revision Submitted',
      'Approved'
    )
  ),
  reviewed_by UUID REFERENCES public.profiles(id),
  reviewed_by_name TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (project_id, milestone_name, version_number)
);

-- 5. Deliverable Files (attached to a specific immutable submission version)
CREATE TABLE IF NOT EXISTS public.deliverable_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES public.deliverable_submissions(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_category TEXT NOT NULL DEFAULT 'other' CHECK (file_category IN ('image', 'video', 'pdf', 'diagram', 'other')),
  file_size BIGINT NOT NULL DEFAULT 0,
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Review Feedback (Client voice or text comments linked to a specific submission version)
CREATE TABLE IF NOT EXISTS public.review_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES public.deliverable_submissions(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id),
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL CHECK (author_role IN ('Client', 'Developer', 'Project Owner')),
  decision TEXT NOT NULL CHECK (decision IN ('Comment', 'Under Review', 'Changes Requested', 'Approved')),
  feedback_text TEXT NOT NULL,
  original_language TEXT DEFAULT 'English',
  input_method TEXT NOT NULL DEFAULT 'text' CHECK (input_method IN ('text', 'voice')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Project Approvals Audit Table
CREATE TABLE IF NOT EXISTS public.project_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('brief', 'deliverable', 'milestone')),
  target_id UUID,
  version_number INTEGER DEFAULT 1,
  status TEXT NOT NULL CHECK (status IN ('Approved', 'Changes Requested', 'Pending Client Approval')),
  approved_by UUID NOT NULL REFERENCES public.profiles(id),
  approved_by_name TEXT NOT NULL,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Project passcodes and project-scoped client sessions
CREATE TABLE IF NOT EXISTS public.project_access_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  passcode_hash TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.client_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  session_token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_milestones_project ON public.milestones(project_id);
CREATE INDEX IF NOT EXISTS idx_deliverables_project ON public.deliverable_submissions(project_id);
CREATE INDEX IF NOT EXISTS idx_deliverable_files_sub ON public.deliverable_files(submission_id);
CREATE INDEX IF NOT EXISTS idx_review_feedback_sub ON public.review_feedback(submission_id);
CREATE INDEX IF NOT EXISTS idx_project_approvals_project ON public.project_approvals(project_id);
CREATE INDEX IF NOT EXISTS idx_project_access_codes_project ON public.project_access_codes(project_id);
CREATE INDEX IF NOT EXISTS idx_project_access_codes_hash ON public.project_access_codes(passcode_hash);
CREATE INDEX IF NOT EXISTS idx_client_sessions_project ON public.client_sessions(project_id);
CREATE INDEX IF NOT EXISTS idx_client_sessions_expiry ON public.client_sessions(expires_at);

-- Helper: Check if user is Client or Project Owner on a project (for approval authority)
CREATE OR REPLACE FUNCTION public.is_project_client_or_owner(p_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.project_members
    WHERE project_id = p_id
      AND user_id = auth.uid()
      AND role IN ('Client', 'Project Owner')
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper: Check if user is Developer or Project Owner on a project
CREATE OR REPLACE FUNCTION public.is_project_developer_or_owner(p_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.project_members
    WHERE project_id = p_id
      AND user_id = auth.uid()
      AND role IN ('Developer', 'Project Owner')
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Enable RLS on all new tables
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_blueprints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliverable_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliverable_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_access_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Members can view milestones" ON public.milestones FOR SELECT USING (public.is_project_member(project_id));
CREATE POLICY "Developers and owners manage milestones" ON public.milestones FOR ALL USING (public.is_project_developer_or_owner(project_id));

CREATE POLICY "Members can access blueprints" ON public.project_blueprints FOR ALL USING (public.is_project_member(project_id));

CREATE POLICY "Members can view deliverables" ON public.deliverable_submissions FOR SELECT USING (public.is_project_member(project_id));
CREATE POLICY "Developers submit deliverables" ON public.deliverable_submissions FOR INSERT WITH CHECK (
  public.is_project_developer_or_owner(project_id) AND submitted_by = auth.uid()
);
CREATE POLICY "Clients review and approve deliverables" ON public.deliverable_submissions FOR UPDATE USING (
  public.is_project_client_or_owner(project_id)
);

CREATE POLICY "Members can view deliverable files" ON public.deliverable_files FOR SELECT USING (public.is_project_member(project_id));
CREATE POLICY "Developers upload deliverable files" ON public.deliverable_files FOR INSERT WITH CHECK (public.is_project_developer_or_owner(project_id));

CREATE POLICY "Members can view review feedback" ON public.review_feedback FOR SELECT USING (public.is_project_member(project_id));
CREATE POLICY "Members can add review feedback" ON public.review_feedback FOR INSERT WITH CHECK (
  public.is_project_member(project_id) AND author_id = auth.uid()
);

CREATE POLICY "Members can view project approvals" ON public.project_approvals FOR SELECT USING (public.is_project_member(project_id));
CREATE POLICY "Only clients or owners record approvals" ON public.project_approvals FOR INSERT WITH CHECK (
  public.is_project_client_or_owner(project_id) AND approved_by = auth.uid()
);

CREATE POLICY "Developers manage project passcodes"
ON public.project_access_codes FOR ALL
USING (public.is_project_developer_or_owner(project_id));

CREATE POLICY "Client sessions are project scoped"
ON public.client_sessions FOR SELECT
USING (public.is_project_member(project_id));

-- Private Storage Bucket for Visual Deliverables & Project Files
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-deliverables', 'project-deliverables', FALSE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Project members can view storage files" ON storage.objects FOR SELECT
USING (
  bucket_id = 'project-deliverables'
  AND auth.role() = 'authenticated'
  AND public.is_project_member((storage.foldername(name))[1]::uuid)
);

CREATE POLICY "Project members can upload storage files" ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'project-deliverables'
  AND auth.role() = 'authenticated'
  AND public.is_project_member((storage.foldername(name))[1]::uuid)
);

-- Enable Supabase Realtime for live shared workspace sync
ALTER PUBLICATION supabase_realtime ADD TABLE
  public.projects,
  public.requirements,
  public.clarification_questions,
  public.clarification_answers,
  public.project_briefs,
  public.milestones,
  public.tasks,
  public.deliverable_submissions,
  public.review_feedback,
  public.messages,
  public.notifications;
