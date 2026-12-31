function stripOuterQuotes(raw?: string): string {
  const trimmed = raw?.trim() ?? "";
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

/**
 * Normalise l'URL racine Supabase (supprime un éventuel suffixe /rest/v1 ou slash final)
 * et prend en charge les noms de variables injectés par Vercel ou configurés manuellement.
 */
export function normalizeSupabaseUrl(rawUrl?: string): string {
  const clean = stripOuterQuotes(rawUrl);
  if (!clean) return "";
  return clean.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
}

export function getSupabasePublicConfig(): {
  url: string;
  anonKey: string;
} {
  const url = normalizeSupabaseUrl(
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  );
  const anonKey = stripOuterQuotes(
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      process.env.SUPABASE_PUBLISHABLE_KEY
  );

  return { url, anonKey };
}

export function getSupabaseServiceConfig(): {
  url: string;
  serviceRoleKey: string;
} {
  const { url } = getSupabasePublicConfig();
  const serviceRoleKey = stripOuterQuotes(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  );

  return { url, serviceRoleKey };
}
