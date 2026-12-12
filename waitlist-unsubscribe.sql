-- Waitlist: unsubscribing needs the code from the welcome email. Run in the Supabase SQL editor. Safe to run again.
--
-- The unsubscribe page deleted any address it was given, with the site's public key, so anyone could remove
-- anyone from the waitlist (and, if the table allowed reads, see every address). Now:
--   - visitors can only join (insert); reading, changing and deleting the list is for the dashboard only
--   - each sign-up gets a secret unsubscribe_token, put in the welcome email's unsubscribe link
--   - waitlist_unsubscribe(email, token) removes an address only with its token

BEGIN;

ALTER TABLE waitlist ADD COLUMN IF NOT EXISTS unsubscribe_token UUID NOT NULL DEFAULT gen_random_uuid();

ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;

-- Whatever policies were added from the dashboard: replaced by one that only lets visitors join
DO $$
DECLARE p RECORD;
BEGIN
  FOR p IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'waitlist' LOOP
    EXECUTE format('DROP POLICY %I ON public.waitlist', p.policyname);
  END LOOP;
END $$;
CREATE POLICY "waitlist: join" ON waitlist FOR INSERT TO anon, authenticated WITH CHECK (true);

REVOKE SELECT, UPDATE, DELETE ON waitlist FROM anon, authenticated;

CREATE OR REPLACE FUNCTION waitlist_unsubscribe(p_email TEXT, p_token UUID)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM waitlist WHERE lower(email) = lower(p_email) AND unsubscribe_token = p_token;
  RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION waitlist_unsubscribe(TEXT, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION waitlist_unsubscribe(TEXT, UUID) TO anon, authenticated;

COMMIT;
