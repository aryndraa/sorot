-- ============================================================================
-- SOROT — Migration 0010: Reliable Profile Provisioning for OAuth (Google)
-- ============================================================================
-- Additive & non-destructive. Does NOT drop tables or overwrite existing rows.
--
-- 1. Hardens `handle_new_user()` for Google OAuth metadata (`name`/`full_name`)
--    and prevents sign-up failures on profile edge cases.
-- 2. Re-creates `on_auth_user_created` trigger idempotently.
-- 3. Backfills missing `public.profiles` rows for existing `auth.users`.
-- 4. Adds RLS INSERT policy `profiles_insert_own_citizen` (own id, citizen, active).
-- 5. Adds `ensure_my_profile()` RPC for the authenticated user only.
-- ============================================================================

-- 1. Hardened trigger function -------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role, status)
  VALUES (
    NEW.id,
    COALESCE(
      NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
      NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'name'), ''),
      split_part(COALESCE(NEW.email, ''), '@', 1)
    ),
    COALESCE(NEW.email, NEW.id::TEXT || '@users.invalid'),
    'citizen',
    'active'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'handle_new_user failed for %: %', NEW.id, SQLERRM;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- 2. Trigger (idempotent) ------------------------------------------------------
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Backfill missing profiles (existing rows are never touched) ----------------
INSERT INTO public.profiles (id, full_name, email, role, status)
SELECT
  u.id,
  COALESCE(
    NULLIF(BTRIM(u.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(BTRIM(u.raw_user_meta_data ->> 'name'), ''),
    split_part(COALESCE(u.email, ''), '@', 1)
  ),
  u.email,
  'citizen',
  'active'
FROM auth.users u
WHERE u.email IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id)
  AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.email = u.email)
ON CONFLICT (id) DO NOTHING;

-- 4. Safe self-insert RLS policy on profiles -----------------------------------
DROP POLICY IF EXISTS "profiles_insert_own_citizen" ON public.profiles;
CREATE POLICY "profiles_insert_own_citizen"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    id = auth.uid()
    AND role = 'citizen'
    AND status = 'active'
    AND agency_id IS NULL
  );

-- 5. Self-heal RPC for the authenticated caller only ---------------------------
CREATE OR REPLACE FUNCTION public.ensure_my_profile()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_user auth.users%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RETURN FALSE;
  END IF;

  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = v_uid) THEN
    RETURN TRUE;
  END IF;

  SELECT * INTO v_user FROM auth.users WHERE id = v_uid;
  IF NOT FOUND OR v_user.email IS NULL THEN
    RETURN FALSE;
  END IF;

  INSERT INTO public.profiles (id, full_name, email, role, status)
  VALUES (
    v_uid,
    COALESCE(
      NULLIF(BTRIM(v_user.raw_user_meta_data ->> 'full_name'), ''),
      NULLIF(BTRIM(v_user.raw_user_meta_data ->> 'name'), ''),
      split_part(v_user.email, '@', 1)
    ),
    v_user.email,
    'citizen',
    'active'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN EXISTS (SELECT 1 FROM public.profiles WHERE id = v_uid);
EXCEPTION WHEN unique_violation THEN
  RETURN FALSE;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.ensure_my_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ensure_my_profile() TO authenticated;
