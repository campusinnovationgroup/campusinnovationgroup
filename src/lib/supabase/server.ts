import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

/**
 * Client Supabase SSR destiné exclusivement à la gestion de session Auth / MFA de l'espace /admin.
 * Aucune table métier n'est lisible via la clé anon grâce au verrouillage RLS.
 */
export async function getSupabaseServerAuthClient() {
  const { url, anonKey } = getSupabasePublicConfig();

  if (!url || !anonKey) {
    throw new Error(
      "Configuration Supabase Auth manquante (NEXT_PUBLIC_SUPABASE_URL ou NEXT_PUBLIC_SUPABASE_ANON_KEY)."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Appelé depuis un Server Component en lecture seule : ignoré sans danger
        }
      },
    },
  });
}
