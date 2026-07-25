
-- Enums
CREATE TYPE public.subject_area AS ENUM (
  'economics_business','sciences','engineering','humanities_law',
  'health_sciences','education','agriculture','computing','other'
);
CREATE TYPE public.variant_type AS ENUM ('ai_assisted','ai_limited','ai_resistant');
CREATE TYPE public.assessment_status AS ENUM ('draft','variants_generated','log_generated');

-- profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  institution TEXT,
  department TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- assessments
CREATE TABLE public.assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  course_code TEXT,
  subject_area public.subject_area NOT NULL DEFAULT 'other',
  level TEXT NOT NULL DEFAULT 'tertiary',
  original_text TEXT NOT NULL,
  source_file_name TEXT,
  status public.assessment_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assessments TO authenticated;
GRANT ALL ON public.assessments TO service_role;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own assessments" ON public.assessments FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX assessments_user_idx ON public.assessments(user_id, created_at DESC);

-- redesigns
CREATE TABLE public.redesigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
  variant public.variant_type NOT NULL,
  content_markdown TEXT NOT NULL,
  alignment_score INT NOT NULL CHECK (alignment_score BETWEEN 0 AND 100),
  alignment_rationale TEXT,
  model_used TEXT,
  generation_ms INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.redesigns TO authenticated;
GRANT ALL ON public.redesigns TO service_role;
ALTER TABLE public.redesigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own redesigns" ON public.redesigns FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.assessments a WHERE a.id = assessment_id AND a.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.assessments a WHERE a.id = assessment_id AND a.user_id = auth.uid()));
CREATE INDEX redesigns_assessment_idx ON public.redesigns(assessment_id);

-- governance_logs
CREATE TABLE public.governance_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_json JSONB NOT NULL,
  document_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.governance_logs TO authenticated;
GRANT ALL ON public.governance_logs TO service_role;
ALTER TABLE public.governance_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own governance logs" ON public.governance_logs FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- cultural_contexts (public read)
CREATE TABLE public.cultural_contexts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_area public.subject_area,
  western_pattern TEXT NOT NULL,
  zimbabwean_replacement TEXT NOT NULL,
  usage_note TEXT
);
GRANT SELECT ON public.cultural_contexts TO anon, authenticated;
GRANT ALL ON public.cultural_contexts TO service_role;
ALTER TABLE public.cultural_contexts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cultural read all" ON public.cultural_contexts FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.cultural_contexts (subject_area, western_pattern, zimbabwean_replacement, usage_note) VALUES
  ('economics_business','Wall Street','Zimbabwe Stock Exchange (ZSE)','Use ZSE for capital markets examples'),
  ('economics_business','Amazon','Zimbabwe e-commerce platform (e.g. TechZim / Classifieds.co.zw)','Local online commerce reference'),
  ('economics_business','Walmart','OK Zimbabwe','Large retail chain example'),
  ('economics_business','Starbucks','Chicken Inn','Familiar chain quick-service brand'),
  ('economics_business','Venmo / PayPal','EcoCash','Dominant mobile-money platform'),
  ('economics_business','Uber','Vaya / inDrive Zimbabwe','Ride-hailing example'),
  ('economics_business','Silicon Valley','Msasa Industrial Park / Willowvale','Industrial/tech district'),
  ('economics_business','Times Square','Africa Unity Square, Harare','Iconic public square'),
  ('economics_business','New York Stock Exchange','Victoria Falls Stock Exchange (VFEX)','USD-denominated bourse'),
  ('economics_business','Amazon Prime','TelOne / ZOL fibre bundle','Local subscription service analog'),
  ('sciences','Mississippi River','Zambezi River','Major regional river system'),
  ('sciences','Grand Canyon','Chimanimani Mountains','Notable geological feature'),
  ('agriculture','corn (maize) belt','Mashonaland maize belt','Primary maize-producing region'),
  ('agriculture','John Deere','Bain / local Ministry of Agriculture co-op equipment','Agricultural machinery reference'),
  ('humanities_law','Supreme Court of the United States','Constitutional Court of Zimbabwe','Apex court reference'),
  ('humanities_law','Congress','Parliament of Zimbabwe','Legislature reference'),
  ('health_sciences','CDC','Ministry of Health and Child Care Zimbabwe','Public health authority'),
  ('computing','AT&T / Verizon','Econet / NetOne / Telecel','Mobile network operator'),
  ('computing','Facebook','WhatsApp (dominant local platform)','Zimbabwe communications is WhatsApp-first'),
  ('other','dollar bills','US dollar / ZiG (Zimbabwe Gold)','Post-2024 dual-currency environment');

-- waitlist (public insert only)
CREATE TABLE public.waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  role TEXT,
  institution TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT INSERT ON public.waitlist TO anon, authenticated;
GRANT ALL ON public.waitlist TO service_role;
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;
CREATE POLICY "waitlist insert" ON public.waitlist FOR INSERT TO anon, authenticated WITH CHECK (true);
-- No SELECT policy: rows are write-only from the app.

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
