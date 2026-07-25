
DROP POLICY IF EXISTS "waitlist insert" ON public.waitlist;
CREATE POLICY "waitlist insert" ON public.waitlist FOR INSERT TO anon, authenticated
  WITH CHECK (email IS NOT NULL AND length(email) > 3 AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$');

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
