-- ============================================================================
-- Campus Innovation Group (CIG) — Schéma PostgreSQL Supabase & Politiques RLS
-- À exécuter dans l'éditeur SQL de Supabase (Dashboard > SQL Editor).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Fonction utilitaire pour mettre à jour automatiquement updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

-- Fonction empêchant toute modification ou suppression du journal d'audit
CREATE OR REPLACE FUNCTION public.prevent_audit_log_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'Le journal d''audit est immuable : modification et suppression interdites.';
END;
$$;

REVOKE ALL ON FUNCTION public.prevent_audit_log_mutation() FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 1. Table des candidatures étudiantes (Bootcamp & CIG Innovation Fellows)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Section 1 : Identité académique (obligatoire)
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 150),
  gender TEXT NOT NULL CHECK (gender IN ('Femme', 'Homme', 'Préfère ne pas préciser')),
  email TEXT NOT NULL CHECK (char_length(trim(email)) BETWEEN 5 AND 254),
  email_normalized TEXT GENERATED ALWAYS AS (lower(trim(email))) STORED,
  phone TEXT NOT NULL CHECK (char_length(trim(phone)) BETWEEN 8 AND 30),
  university TEXT NOT NULL CHECK (char_length(trim(university)) BETWEEN 2 AND 150),
  faculty TEXT NOT NULL CHECK (char_length(trim(faculty)) BETWEEN 2 AND 150),
  field_of_study TEXT NOT NULL CHECK (char_length(trim(field_of_study)) BETWEEN 2 AND 150),
  study_level TEXT NOT NULL CHECK (char_length(trim(study_level)) BETWEEN 2 AND 80),
  academic_year TEXT NOT NULL CHECK (char_length(trim(academic_year)) BETWEEN 4 AND 30),

  -- Étape 2 : Candidature au bootcamp (obligatoire)
  available_all_three_days BOOLEAN NOT NULL,
  participation_mode TEXT NOT NULL CHECK (participation_mode IN ('avec_idee', 'sans_idee')),
  domains TEXT[] NOT NULL DEFAULT '{}' CHECK (cardinality(domains) BETWEEN 1 AND 8),
  problem_statement TEXT NOT NULL CHECK (char_length(trim(problem_statement)) BETWEEN 10 AND 600),
  problem_evidence TEXT NOT NULL CHECK (char_length(trim(problem_evidence)) BETWEEN 10 AND 1000),
  solution_idea TEXT DEFAULT '' CHECK (char_length(solution_idea) <= 1000),
  skills TEXT NOT NULL CHECK (char_length(trim(skills)) BETWEEN 2 AND 1000),
  motivation TEXT NOT NULL CHECK (char_length(trim(motivation)) BETWEEN 10 AND 1000),
  team_status TEXT NOT NULL CHECK (team_status IN ('seul', 'en_equipe')),
  team_members_names TEXT DEFAULT '' CHECK (char_length(team_members_names) <= 500),

  -- Étapes 3 à 6 (Sections 2 à 6, facultatives, stockées en JSONB structuré)
  section2_experience JSONB NOT NULL DEFAULT '{}'::jsonb,
  section3_diagnostic JSONB NOT NULL DEFAULT '{}'::jsonb,
  section4_vision JSONB NOT NULL DEFAULT '{}'::jsonb,
  section5_fellows JSONB NOT NULL DEFAULT '{}'::jsonb,
  section6_ambition JSONB NOT NULL DEFAULT '{}'::jsonb,
  skipped_sections TEXT[] NOT NULL DEFAULT '{}' CHECK (cardinality(skipped_sections) <= 6),

  -- Champ indexé facilitant le filtrage des volontaires Fellows dans /admin
  fellow_willingness TEXT DEFAULT NULL,

  -- Consentements & conformité (Code du numérique / APDP Bénin)
  consent_privacy BOOLEAN NOT NULL CHECK (consent_privacy = true),
  consent_second_edition BOOLEAN NOT NULL DEFAULT false,
  consent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  consent_version TEXT NOT NULL DEFAULT '2026-12-v1',

  -- Suivi administratif interne (jamais accessible au public)
  status TEXT NOT NULL DEFAULT 'nouvelle' CHECK (
    status IN ('nouvelle', 'preselectionnee', 'retenue', 'liste_attente', 'refusee')
  ),
  admin_tags TEXT[] NOT NULL DEFAULT '{}' CHECK (cardinality(admin_tags) <= 5),
  internal_notes TEXT NOT NULL DEFAULT '' CHECK (char_length(internal_notes) <= 5000),

  CONSTRAINT applications_email_unique UNIQUE (email_normalized)
);

CREATE INDEX IF NOT EXISTS idx_applications_created_at ON public.applications (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_status ON public.applications (status);
CREATE INDEX IF NOT EXISTS idx_applications_faculty ON public.applications (faculty);
CREATE INDEX IF NOT EXISTS idx_applications_study_level ON public.applications (study_level);
CREATE INDEX IF NOT EXISTS idx_applications_domains ON public.applications USING GIN (domains);
CREATE INDEX IF NOT EXISTS idx_applications_admin_tags ON public.applications USING GIN (admin_tags);

DROP TRIGGER IF EXISTS trg_applications_updated_at ON public.applications;
CREATE TRIGGER trg_applications_updated_at
  BEFORE UPDATE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 2. Table des demandes de partenariat entreprises / institutions
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.partner_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  organization_name TEXT NOT NULL CHECK (char_length(trim(organization_name)) BETWEEN 2 AND 150),
  sector TEXT NOT NULL CHECK (char_length(trim(sector)) BETWEEN 2 AND 150),
  contact_name TEXT NOT NULL CHECK (char_length(trim(contact_name)) BETWEEN 2 AND 150),
  contact_role TEXT NOT NULL CHECK (char_length(trim(contact_role)) BETWEEN 2 AND 150),
  email TEXT NOT NULL CHECK (char_length(trim(email)) BETWEEN 5 AND 254),
  phone TEXT NOT NULL CHECK (char_length(trim(phone)) BETWEEN 8 AND 30),
  support_types TEXT[] NOT NULL DEFAULT '{}' CHECK (cardinality(support_types) BETWEEN 1 AND 4),
  message TEXT NOT NULL CHECK (char_length(trim(message)) BETWEEN 10 AND 2000),
  consent_privacy BOOLEAN NOT NULL CHECK (consent_privacy = true),
  consent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  consent_version TEXT NOT NULL DEFAULT '2026-12-v1',

  status TEXT NOT NULL DEFAULT 'nouvelle' CHECK (
    status IN ('nouvelle', 'en_cours', 'confirmee', 'archivee')
  ),
  internal_notes TEXT NOT NULL DEFAULT '' CHECK (char_length(internal_notes) <= 5000)
);

CREATE INDEX IF NOT EXISTS idx_partner_inquiries_created_at ON public.partner_inquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_partner_inquiries_status ON public.partner_inquiries (status);

DROP TRIGGER IF EXISTS trg_partner_inquiries_updated_at ON public.partner_inquiries;
CREATE TRIGGER trg_partner_inquiries_updated_at
  BEFORE UPDATE ON public.partner_inquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 3. Journal d'audit immuable des accès et actions administratives
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  admin_user_id UUID,
  admin_email TEXT NOT NULL,
  action TEXT NOT NULL CHECK (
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
      'update_partner'
    )
  ),
  target_type TEXT NOT NULL CHECK (target_type IN ('application', 'partner', 'export', 'dashboard', 'auth')),
  target_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address TEXT
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created_at ON public.admin_audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_admin_email ON public.admin_audit_logs (admin_email);

DROP TRIGGER IF EXISTS trg_audit_logs_immutable ON public.admin_audit_logs;
CREATE TRIGGER trg_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.admin_audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_audit_log_mutation();

-- ============================================================================
-- 4. Historique des e-mails de décision envoyés depuis /admin
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  sent_by_email TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body_preview TEXT NOT NULL,
  decision_status TEXT,
  provider_message_id TEXT
);

CREATE INDEX IF NOT EXISTS idx_email_logs_application_id ON public.email_logs (application_id, created_at DESC);

-- ============================================================================
-- 5. VERROUILLAGE STRICT ROW LEVEL SECURITY (RLS)
-- Aucune table n'est lisible ou modifiable depuis le navigateur (anon/authenticated).
-- Toutes les lectures et écritures passent exclusivement par les Route Handlers
-- et Server Components Next.js côté serveur via la clé service_role.
-- ============================================================================
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.applications FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.partner_inquiries FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.admin_audit_logs FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.email_logs FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.applications TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_inquiries TO service_role;
GRANT SELECT, INSERT ON public.admin_audit_logs TO service_role;
GRANT SELECT, INSERT ON public.email_logs TO service_role;

COMMENT ON TABLE public.applications IS 'Candidatures CIG (accès exclusif serveur via service_role).';
COMMENT ON TABLE public.partner_inquiries IS 'Demandes de partenariat entreprises CIG (accès exclusif serveur via service_role).';
COMMENT ON TABLE public.admin_audit_logs IS 'Journal d''audit immuable des connexions, consultations, exports et modifications admin.';
COMMENT ON TABLE public.email_logs IS 'Traçabilité des e-mails de décision envoyés individuellement depuis /admin.';
