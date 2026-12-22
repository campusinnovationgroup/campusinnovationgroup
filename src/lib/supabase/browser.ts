"use client";

import { createBrowserClient } from "@supabase/ssr";
import { normalizeSupabaseUrl } from "@/lib/supabase/config";

export interface SupabaseBrowserConfig {
  url?: string;
  anonKey?: string;
}

/**
 * Client navigateur utilisé uniquement sur /admin/login, /admin/mfa et AdminNav
 * pour l'authentification Supabase Auth + vérification MFA TOTP.
 */
export function getSupabaseBrowserAuthClient(override?: SupabaseBrowserConfig) {
  const url = normalizeSupabaseUrl(
    override?.url || process.env.NEXT_PUBLIC_SUPABASE_URL
  );
  const anonKey = (
    override?.anonKey ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ""
  ).trim();

  if (!url || !anonKey) {
    throw new Error("Variables publiques Supabase manquantes.");
  }

  return createBrowserClient(url, anonKey);
}
