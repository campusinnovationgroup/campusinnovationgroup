-- Migration Étape B : tables application_followups, email_log et journal d'audit étendu
-- À exécuter dans Supabase (Dashboard > SQL Editor). RLS activé sur toutes les tables, accès navigateur refusé.

-- 1. Table des suites de dossier (un enregistrement unique par candidature retenue)
CREATE TABLE IF NOT EXISTS public.application_followups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  application_id UUID NOT NULL UNIQUE REFERENCES public.applications(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE CHECK (token_hash IS NULL OR token_hash ~ '^[a-f0-9]{64}$'),
  token_expires_at TIMESTAMPTZ NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_by TEXT NOT NULL CHECK (char_length(trim(sent_by)) BETWEEN 3 AND 254),
  resend_count INTEGER NOT NULL DEFAULT 0 CHECK (resend_count BETWEEN 0 AND 3),
  opened_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  withdrawn BOOLEAN NOT NULL DEFAULT false,
  previous_status TEXT NOT NULL DEFAULT 'nouvelle' CHECK (
    previous_status IN ('nouvelle', 'preselectionnee', 'liste_attente', 'refusee', 'retenue')
  )
);

CREATE INDEX IF NOT EXISTS idx_application_followups_token_active
  ON public.application_followups (token_hash)
  WHERE token_hash IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_application_followups_completed
  ON public.application_followups (completed_at);

DROP TRIGGER IF EXISTS trg_application_followups_updated_at ON public.application_followups;
CREATE TRIGGER trg_application_followups_updated_at
  BEFORE UPDATE ON public.application_followups
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 2. Table de traçabilité des e-mails de sélection automatiques
CREATE TABLE IF NOT EXISTS public.email_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('selection')),
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_by TEXT NOT NULL CHECK (char_length(trim(sent_by)) BETWEEN 3 AND 254),
  provider_message_id TEXT,
  statut TEXT NOT NULL CHECK (statut IN ('envoye', 'echec')),
  erreur TEXT NOT NULL DEFAULT '' CHECK (char_length(erreur) <= 500)
);

CREATE INDEX IF NOT EXISTS idx_email_log_app_sent_at
  ON public.email_log (application_id, sent_at DESC);

-- 3. Verrouillage RLS strict : aucune lecture ni écriture possible côté anon/authenticated
ALTER TABLE public.application_followups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_log ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.application_followups FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.email_log FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.application_followups TO service_role;
GRANT SELECT, INSERT ON public.email_log TO service_role;

-- 4. Extension du journal d'audit pour les actions de sélection et suite du dossier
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
      'retain_application',
      'selection_email_sent',
      'selection_email_failed',
      'selection_email_resent',
      'cancel_selection',
      'followup_received',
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
    target_type IN ('application', 'followup', 'partner', 'mentor', 'partner_showcase', 'export', 'dashboard', 'auth')
  );

-- 5. Rafraîchissement immédiat du cache PostgREST (évite PGRST204/PGRST205)
NOTIFY pgrst, 'reload schema';
