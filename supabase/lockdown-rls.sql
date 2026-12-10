-- =============================================================================
-- Supabase PostgREST / Public Schema Lockdown for Speak Up Step Up
-- =============================================================================
-- Payload CMS v3 connects via PostgreSQL (`postgres` owner role, bypasses RLS),
-- and server-side Storage uploads use `SUPABASE_SECRET_KEY` (service_role).
-- Neither public visitors nor browser bundles ever read/write `public.*` tables
-- over Supabase PostgREST (`/rest/v1/*`).
--
-- Without RLS enabled, ANY table created in `public` is readable/writable with
-- the public `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `anon` key.
-- Run this script once in Supabase SQL Editor (or via `npm run security:lockdown-rls`).

DO $$
DECLARE
  tbl RECORD;
BEGIN
  -- 1. Enable RLS on every existing table in `public` (default-deny with zero policies)
  FOR tbl IN
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl.tablename);
  END LOOP;
END $$;

-- 2. Revoke direct table, sequence, and function privileges from public API roles
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated;

-- 3. Auto-enable RLS on any future table created in `public` (e.g. Stage B-D migrations)
CREATE OR REPLACE FUNCTION public.enforce_rls_on_new_tables()
RETURNS event_trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  obj RECORD;
BEGIN
  FOR obj IN
    SELECT * FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND schema_name = 'public'
  LOOP
    EXECUTE format('ALTER TABLE %s ENABLE ROW LEVEL SECURITY;', obj.object_identity);
  END LOOP;
END;
$$;

DROP EVENT TRIGGER IF EXISTS trg_enforce_rls_public;
CREATE EVENT TRIGGER trg_enforce_rls_public
  ON ddl_command_end
  WHEN TAG IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
  EXECUTE FUNCTION public.enforce_rls_on_new_tables();
