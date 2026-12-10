CREATE TYPE public.run_status AS ENUM ('queued','running','succeeded','failed','cancelled');

CREATE TABLE public.generation_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id uuid NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'variants',
  status public.run_status NOT NULL DEFAULT 'queued',
  model text,
  prompt_version text,
  app_commit text,
  started_at timestamptz,
  finished_at timestamptz,
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX generation_runs_one_active
  ON public.generation_runs (assessment_id, kind)
  WHERE status IN ('queued','running');

GRANT SELECT ON public.generation_runs TO authenticated;
GRANT ALL ON public.generation_runs TO service_role;
ALTER TABLE public.generation_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own generation runs read" ON public.generation_runs FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.assessments a WHERE a.id = assessment_id AND a.user_id = auth.uid()));

ALTER TABLE public.redesigns
  ADD COLUMN run_id uuid REFERENCES public.generation_runs(id),
  ADD COLUMN prompt_version text,
  ADD COLUMN app_commit text,
  ADD COLUMN validation_status text NOT NULL DEFAULT 'legacy',
  ADD COLUMN validation_errors jsonb,
  ADD COLUMN superseded_at timestamptz,
  ADD COLUMN scoring_version text;
ALTER TABLE public.redesigns ALTER COLUMN validation_status SET DEFAULT 'unvalidated';

ALTER TABLE public.governance_logs
  ADD COLUMN run_id uuid REFERENCES public.generation_runs(id),
  ADD COLUMN model_used text,
  ADD COLUMN prompt_version text,
  ADD COLUMN app_commit text,
  ADD COLUMN validation_status text NOT NULL DEFAULT 'legacy',
  ADD COLUMN superseded_at timestamptz;
ALTER TABLE public.governance_logs ALTER COLUMN validation_status SET DEFAULT 'unvalidated';

ALTER TABLE public.assessments
  ADD COLUMN redacted_text text,
  ADD COLUMN redaction_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN source_sha256 text;

CREATE OR REPLACE FUNCTION public.scrub_pii(t text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT regexp_replace(
         regexp_replace(
         regexp_replace(
         regexp_replace(t,
           '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', '[REDACTED]', 'g'),
           '(\+263[\s-]?|\m0)7[1-9]([\s-]?\d){7}\M', '[REDACTED]', 'g'),
           '\m\d{2}[\s-]?\d{6,7}[\s-]?[A-Za-z][\s-]?\d{2}\M', '[REDACTED]', 'g'),
           '\m[A-Z]\d{5,7}[A-Z]?\M', '[REDACTED]', 'g')
$$;

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;
UPDATE public.assessments
   SET redacted_text = public.scrub_pii(original_text),
       source_sha256 = encode(extensions.digest(public.scrub_pii(original_text), 'sha256'), 'hex')
 WHERE redacted_text IS NULL
    OR redacted_text ~ '\m\d{2}[\s-]?\d{6,7}[\s-]?[A-Za-z][\s-]?\d{2}\M';

COMMENT ON COLUMN public.assessments.original_text IS 'DEPRECATED: replaced by redacted_text; app writes redacted text here until step two drops it';