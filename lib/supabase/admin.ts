import { createClient } from "@supabase/supabase-js";

/** Client com service_role — SOMENTE em código de servidor. Ignora RLS. */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
