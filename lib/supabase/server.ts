// Server Supabase client. Phase-0 uses the anon key for reads.
// Phase-1 should migrate to @supabase/ssr with cookie-based auth so parent
// sessions and RLS work end to end.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function supabaseServer(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}
