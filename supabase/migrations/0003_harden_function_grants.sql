-- ============================================================================
-- SOROT — Platform Transparansi Pembangunan Bali (Techomfest 2026)
-- Migration 0003: Harden SECURITY DEFINER Function Grants
-- ============================================================================

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_my_role() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_my_status() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_my_agency_id() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_active_citizen() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_verified_agency_staff() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_active_admin() FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.get_my_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_status() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_agency_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_active_citizen() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_verified_agency_staff() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_active_admin() TO authenticated;
