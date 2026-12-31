-- Migration Étape A : formulaire court + drapeaux wants_bootcamp / wants_fellow
-- À exécuter dans Supabase (Dashboard > SQL Editor) sans supprimer aucune colonne ni donnée existante.

-- 1. Ajout des drapeaux de parcours et des compétences structurées
ALTER TABLE public.applications
  ADD COLUMN IF NOT EXISTS wants_bootcamp BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS wants_fellow BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS skills_list TEXT[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS skills_other TEXT NOT NULL DEFAULT '';

-- 2. Assouplissement des colonnes anciennement obligatoires (pour compatibilité Fellow seul et formulaire court)
ALTER TABLE public.applications
  ALTER COLUMN gender DROP NOT NULL,
  ALTER COLUMN gender SET DEFAULT '',
  ALTER COLUMN university SET DEFAULT 'ENEAM',
  ALTER COLUMN academic_year SET DEFAULT '',
  ALTER COLUMN available_all_three_days DROP NOT NULL,
  ALTER COLUMN participation_mode DROP NOT NULL,
  ALTER COLUMN problem_statement SET DEFAULT '',
  ALTER COLUMN problem_evidence DROP NOT NULL,
  ALTER COLUMN problem_evidence SET DEFAULT '',
  ALTER COLUMN skills SET DEFAULT '',
  ALTER COLUMN motivation SET DEFAULT '',
  ALTER COLUMN team_status DROP NOT NULL,
  ALTER COLUMN team_status SET DEFAULT '';

-- 3. Suppression des anciennes contraintes inline CHECK trop restrictives sur ces colonnes
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.applications'::regclass
      AND contype = 'c'
      AND (
        pg_get_constraintdef(oid) ~ '\m(gender|academic_year|participation_mode|domains|problem_statement|problem_evidence|skills|motivation|team_status)\M'
      )
      AND conname NOT IN (
        'applications_wants_at_least_one_check',
        'applications_gender_check',
        'applications_academic_year_check',
        'applications_participation_mode_check',
        'applications_domains_check',
        'applications_problem_statement_check',
        'applications_problem_evidence_check',
        'applications_skills_check',
        'applications_skills_list_check',
        'applications_skills_other_check',
        'applications_motivation_check',
        'applications_team_status_check'
      )
  LOOP
    EXECUTE format('ALTER TABLE public.applications DROP CONSTRAINT IF EXISTS %I', r.conname);
  END LOOP;
END $$;

-- 4. Nouvelles contraintes compatibles (anciennes candidatures conservées, longueurs max maintenues)
ALTER TABLE public.applications
  DROP CONSTRAINT IF EXISTS applications_wants_at_least_one_check,
  ADD CONSTRAINT applications_wants_at_least_one_check CHECK (wants_bootcamp OR wants_fellow),

  DROP CONSTRAINT IF EXISTS applications_gender_check,
  ADD CONSTRAINT applications_gender_check CHECK (
    gender IS NULL OR gender = '' OR gender IN ('Femme', 'Homme', 'Préfère ne pas préciser')
  ),

  DROP CONSTRAINT IF EXISTS applications_academic_year_check,
  ADD CONSTRAINT applications_academic_year_check CHECK (char_length(academic_year) <= 30),

  DROP CONSTRAINT IF EXISTS applications_participation_mode_check,
  ADD CONSTRAINT applications_participation_mode_check CHECK (
    participation_mode IS NULL OR participation_mode = '' OR participation_mode IN ('avec_idee', 'sans_idee')
  ),

  DROP CONSTRAINT IF EXISTS applications_domains_check,
  ADD CONSTRAINT applications_domains_check CHECK (cardinality(domains) BETWEEN 0 AND 8),

  DROP CONSTRAINT IF EXISTS applications_problem_statement_check,
  ADD CONSTRAINT applications_problem_statement_check CHECK (char_length(problem_statement) <= 600),

  DROP CONSTRAINT IF EXISTS applications_problem_evidence_check,
  ADD CONSTRAINT applications_problem_evidence_check CHECK (
    problem_evidence IS NULL OR char_length(problem_evidence) <= 1000
  ),

  DROP CONSTRAINT IF EXISTS applications_skills_check,
  ADD CONSTRAINT applications_skills_check CHECK (char_length(skills) <= 1000),

  DROP CONSTRAINT IF EXISTS applications_skills_list_check,
  ADD CONSTRAINT applications_skills_list_check CHECK (cardinality(skills_list) <= 12),

  DROP CONSTRAINT IF EXISTS applications_skills_other_check,
  ADD CONSTRAINT applications_skills_other_check CHECK (char_length(skills_other) <= 200),

  DROP CONSTRAINT IF EXISTS applications_motivation_check,
  ADD CONSTRAINT applications_motivation_check CHECK (char_length(motivation) <= 1000),

  DROP CONSTRAINT IF EXISTS applications_team_status_check,
  ADD CONSTRAINT applications_team_status_check CHECK (
    team_status IS NULL OR team_status = '' OR team_status IN ('seul', 'en_equipe')
  );

-- 5. Index de filtrage sur les drapeaux de parcours
CREATE INDEX IF NOT EXISTS idx_applications_wants_bootcamp
  ON public.applications (wants_bootcamp);

CREATE INDEX IF NOT EXISTS idx_applications_wants_fellow
  ON public.applications (wants_fellow);

-- 6. Rafraîchissement immédiat du cache PostgREST (évite PGRST204)
NOTIFY pgrst, 'reload schema';
