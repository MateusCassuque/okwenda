import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseUrl, hasSupabaseServiceRole } from "@/lib/supabase/config";

/**
 * Cliente com a service role. Usar APENAS no servidor para operações privilegiadas
 * (criar/remover utilizadores e upload de imagens). Nunca expor a chave ao browser.
 */
export function createSupabaseAdminClient() {
  if (!hasSupabaseServiceRole()) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY não está configurada. Esta operação requer privilégios de administrador no Supabase.",
    );
  }
  return createClient(getSupabaseUrl(), process.env.SUPABASE_SERVICE_ROLE_KEY!.trim(), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
