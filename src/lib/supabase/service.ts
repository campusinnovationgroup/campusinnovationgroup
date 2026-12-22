import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseServiceConfig } from "@/lib/supabase/config";

let cachedServiceClient: SupabaseClient | null = null;

/**
 * Client Supabase utilisant exclusivement la clé secrète service_role côté serveur.
 * Contourne RLS pour les opérations validées et autorisées par nos Route Handlers / Server Actions.
 */
export function getSupabaseServiceClient(): SupabaseClient {
  if (typeof window !== "undefined") {
    throw new Error("getSupabaseServiceClient ne doit jamais être appelé côté navigateur.");
  }

  const { url, serviceRoleKey } = getSupabaseServiceConfig();

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Configuration Supabase serveur manquante (NEXT_PUBLIC_SUPABASE_URL/SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY)."
    );
  }

  if (!cachedServiceClient) {
    cachedServiceClient = createClient(url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }

  return cachedServiceClient;
}
