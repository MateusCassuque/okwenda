import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseUrl, isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Cliente público (anon key, sem sessão) para leituras públicas e inserção de leads.
 * Todas as operações estão sujeitas às políticas RLS.
 */
export function createSupabasePublicClient() {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase não está configurado.");
  }
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    "";
  return createClient(getSupabaseUrl(), key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
