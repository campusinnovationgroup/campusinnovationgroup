import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

/**
 * Client Supabase SSR destiné exclusivement à la gestion de session Auth / MFA de l'espace /admin.
 * Tous les cookies d'authentification sont forcés en HttpOnly + SameSite=Lax (+ Secure sous HTTPS).
 */
export async function getSupabaseServerAuthClient() {
  const { url, anonKey } = getSupabasePublicConfig();

  if (!url || !anonKey) {
    throw new Error(
      "Configuration Supabase Auth manquante (NEXT_PUBLIC_SUPABASE_URL ou NEXT_PUBLIC_SUPABASE_ANON_KEY)."
    );
  }

  const [cookieStore, reqHeaders] = await Promise.all([cookies(), headers()]);
  const forwardedProto = reqHeaders
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  const isHttps = forwardedProto
    ? forwardedProto === "https"
    : process.env.VERCEL === "1";

  return createServerClient(url, anonKey, {
    cookieOptions: {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
    },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, {
              ...options,
              path: "/",
              httpOnly: true,
              sameSite: "lax",
              secure: isHttps,
            });
          });
        } catch {
          // Appelé depuis un Server Component en lecture seule : ignoré sans danger
        }
      },
    },
  });
}
