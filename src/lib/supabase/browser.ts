"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Client navigateur utilisé uniquement sur /admin/login et /admin/mfa
 * pour l'authentification Supabase Auth + vérification MFA TOTP.
 */
export function getSupabaseBrowserAuthClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error("Variables publiques Supabase manquantes.");
  }

  return createBrowserClient(url, anonKey);
}
