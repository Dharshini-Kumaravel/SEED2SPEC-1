# SEED2SPEC Supabase Schema & Setup

## Migrations
1. `001_briefready_schema.sql`: Core profiles, projects, project_members, invitations, requirements, clarifications, briefs, tasks, messages, notifications, and activity logs.
2. `002_seed2spec_full_schema.sql`: Extends core tables with multilingual original-input fields, `milestones`, `project_blueprints`, `deliverable_submissions` (immutable versioned submissions), `deliverable_files`, `review_feedback`, `project_approvals`, private `project-deliverables` storage bucket policies, role-restricted RLS functions (`is_project_client_or_owner`, `is_project_developer_or_owner`), and `supabase_realtime` publication.

## Environment Setup
1. Copy `.env.example` to `.env` and populate `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Copy `server/.env.example` to `server/.env` and populate `GEMINI_API_KEY` (and optional `OPENAI_API_KEY` for Whisper audio transcription).
3. Run both SQL migrations in the Supabase SQL Editor in order (`001` then `002`).
