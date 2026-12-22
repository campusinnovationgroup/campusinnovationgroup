/**
 * Normalise l'URL racine Supabase (supprime un éventuel suffixe /rest/v1 ou slash final)
 * et prend en charge les noms de variables injectés par Vercel ou configurés manuellement.
 */
export function normalizeSupabaseUrl(rawUrl?: string): string {
  if (!rawUrl) return "";
  return rawUrl
    .trim()
    .replace(/\/rest\/v1\/?$/i, "")
    .replace(/\/+$/, "");
}

export function getSupabasePublicConfig(): {
  url: string;
  anonKey: string;
} {
  const url = normalizeSupabaseUrl(
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  );
  const anonKey = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    ""
  ).trim();

  return { url, anonKey };
}

export function getSupabaseServiceConfig(): {
  url: string;
  serviceRoleKey: string;
} {
  const { url } = getSupabasePublicConfig();
  const serviceRoleKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ""
  ).trim();

  return { url, serviceRoleKey };
}
