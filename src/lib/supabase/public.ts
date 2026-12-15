import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "@/lib/supabase/client";
import type { Database } from "@/types/database.types";

/**
 * Cookie-free Supabase client using strictly the public anon/publishable key.
 * Safe for use inside Next.js `unstable_cache` for public RLS-governed reads.
 * Never uses the service-role key and never reads user session cookies.
 */
export function createSupabasePublicClient() {
  const { url, publishableKey } = getSupabasePublicConfig();

  return createClient<Database>(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
