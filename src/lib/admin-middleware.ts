import { evaluateAdminAccess } from "@/lib/admin-auth";
import type { User } from "@supabase/supabase-js";

export type MiddlewareDecision =
  | { action: "allow" }
  | { action: "redirect"; pathname: string; query?: Record<string, string> }
  | { action: "json_error"; status: 401 | 403 | 500; error: string };

/**
 * Décide de l'action d'accès pour toute route /admin/* ou /api/admin/*.
 * Fonction pure testable directement dans les tests unitaires.
 */
export function resolveAdminRouteDecision(params: {
  pathname: string;
  user: User | null;
  aal: string | null | undefined;
  allowlist: string[];
  nowMs?: number;
  maxAgeSeconds?: number;
}): MiddlewareDecision {
  const { pathname } = params;
  const isApiRoute = pathname.startsWith("/api/admin");
  const isLoginPage = pathname === "/admin/login";
  const isMfaPage = pathname === "/admin/mfa";
  const isAuthPublicApi =
    pathname === "/api/admin/auth/login" ||
    pathname === "/api/admin/auth/logout";
  const isMfaApi = pathname === "/api/admin/auth/mfa";

  if (isAuthPublicApi) {
    return { action: "allow" };
  }

  const access = evaluateAdminAccess({
    user: params.user,
    aal: params.aal,
    allowlist: params.allowlist,
    nowMs: params.nowMs,
    maxAgeSeconds: params.maxAgeSeconds,
  });

  if (isLoginPage) {
    if (access.authorized) {
      return { action: "redirect", pathname: "/admin" };
    }
    return { action: "allow" };
  }

  if (!access.authorized) {
    if (isApiRoute) {
      if (isMfaApi && access.reason === "mfa_required") {
        return { action: "allow" };
      }

      const errorMessages: Record<typeof access.reason, string> = {
        unauthenticated: "Authentification requise.",
        not_allowlisted: "Accès refusé pour ce compte.",
        mfa_required: "Vérification à deux facteurs (MFA) requise.",
        session_expired: "Session expirée. Veuillez vous reconnecter.",
        misconfigured: "Liste blanche administrateur non configurée.",
      };
      return {
        action: "json_error",
        status: access.statusCode,
        error: errorMessages[access.reason],
      };
    }

    if (access.reason === "mfa_required") {
      if (isMfaPage) {
        return { action: "allow" };
      }
      return { action: "redirect", pathname: "/admin/mfa" };
    }

    if (access.reason === "session_expired") {
      return {
        action: "redirect",
        pathname: "/admin/login",
        query: { reason: "expired" },
      };
    }

    if (
      access.reason === "not_allowlisted" ||
      access.reason === "misconfigured"
    ) {
      return {
        action: "redirect",
        pathname: "/admin/login",
        query: { reason: "unauthorized" },
      };
    }

    return { action: "redirect", pathname: "/admin/login" };
  }

  // Si déjà pleinement autorisé (AAL2 + allowlist), rediriger /admin/mfa vers /admin
  if (isMfaPage) {
    return { action: "redirect", pathname: "/admin" };
  }

  return { action: "allow" };
}
