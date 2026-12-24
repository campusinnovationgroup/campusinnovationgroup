-- Migration incrémentale à exécuter dans Supabase (Dashboard > SQL Editor)
-- Ajoute les tables public.mentors et public.partners avec RLS strict et met à jour le journal d'audit.

CREATE TABLE IF NOT EXISTS public.mentors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
  role TEXT NOT NULL CHECK (char_length(trim(role)) BETWEEN 2 AND 140),
  organization TEXT NOT NULL DEFAULT '' CHECK (char_length(organization) <= 140),
  bio TEXT NOT NULL DEFAULT '' CHECK (char_length(bio) <= 2000),
  photo_url TEXT NOT NULL DEFAULT '' CHECK (char_length(photo_url) <= 150000),
  display_order INTEGER NOT NULL DEFAULT 0 CHECK (display_order BETWEEN 0 AND 1000),
  is_published BOOLEAN NOT NULL DEFAULT true
);

CREATE INDEX IF NOT EXISTS idx_mentors_published_order
  ON public.mentors (is_published, display_order ASC, created_at ASC);

DROP TRIGGER IF EXISTS trg_mentors_updated_at ON public.mentors;
CREATE TRIGGER trg_mentors_updated_at
  BEFORE UPDATE ON public.mentors
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 140),
  sector TEXT NOT NULL DEFAULT '' CHECK (char_length(sector) <= 120),
  contribution TEXT NOT NULL DEFAULT '' CHECK (char_length(contribution) <= 180),
  logo_url TEXT NOT NULL DEFAULT '' CHECK (char_length(logo_url) <= 150000),
  website_url TEXT NOT NULL DEFAULT '' CHECK (char_length(website_url) <= 500),
  display_order INTEGER NOT NULL DEFAULT 0 CHECK (display_order BETWEEN 0 AND 1000),
  is_published BOOLEAN NOT NULL DEFAULT true
);

CREATE INDEX IF NOT EXISTS idx_partners_published_order
  ON public.partners (is_published, display_order ASC, created_at ASC);

DROP TRIGGER IF EXISTS trg_partners_updated_at ON public.partners;
CREATE TRIGGER trg_partners_updated_at
  BEFORE UPDATE ON public.partners
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.mentors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.mentors FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.partners FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.mentors TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partners TO service_role;

ALTER TABLE public.admin_audit_logs
  DROP CONSTRAINT IF EXISTS admin_audit_logs_action_check;

ALTER TABLE public.admin_audit_logs
  ADD CONSTRAINT admin_audit_logs_action_check CHECK (
    action IN (
      'login_success',
      'login_failed',
      'logout',
      'view_dashboard',
      'view_application',
      'update_application',
      'delete_application',
      'export_candidate_data',
      'export_csv',
      'send_decision_email',
      'view_partners',
      'update_partner',
      'create_mentor',
      'update_mentor',
      'delete_mentor',
      'create_partner_showcase',
      'update_partner_showcase',
      'delete_partner_showcase'
    )
  );

ALTER TABLE public.admin_audit_logs
  DROP CONSTRAINT IF EXISTS admin_audit_logs_target_type_check;

ALTER TABLE public.admin_audit_logs
  ADD CONSTRAINT admin_audit_logs_target_type_check CHECK (
    target_type IN ('application', 'partner', 'mentor', 'partner_showcase', 'export', 'dashboard', 'auth')
  );
