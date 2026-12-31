import { headers } from "next/headers";
import type { User } from "@supabase/supabase-js";
import { getSupabaseServerAuthClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { UUID_REGEX, validateAdminMutationHeaders } from "@/lib/request-security";

export const DEFAULT_ADMIN_SESSION_MAX_AGE_SECONDS = 3600; // 1 heure

export function parseAdminAllowlist(rawValue?: string): string[] {
  const source = rawValue ?? process.env.ADMIN_EMAIL_ALLOWLIST ?? "";
  return source
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter((entry) => entry.length > 0 && entry.includes("@"));
}

export function isEmailAllowlisted(
  email: string | null | undefined,
  allowlist?: string[]
): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const list = allowlist ?? parseAdminAllowlist();
  if (list.length === 0) return false;
  return list.includes(normalized);
}

export function getAdminSessionMaxAgeSeconds(): number {
  const parsed = Number(process.env.ADMIN_SESSION_MAX_AGE_SECONDS);
  if (Number.isFinite(parsed) && parsed >= 300 && parsed <= 86400) {
    return Math.floor(parsed);
  }
  return DEFAULT_ADMIN_SESSION_MAX_AGE_SECONDS;
}

export function isSessionExpired(
  lastSignInAt: string | undefined,
  nowMs: number = Date.now(),
  maxAgeSeconds: number = getAdminSessionMaxAgeSeconds()
): boolean {
  if (!lastSignInAt) return true;
  const signedInMs = new Date(lastSignInAt).getTime();
  if (Number.isNaN(signedInMs)) return true;
  return nowMs - signedInMs > maxAgeSeconds * 1000;
}

/**
 * Empêche toute redirection ouverte sur /admin/login ou /admin/mfa :
 * seules les routes internes connues de l'administration sont acceptées.
 */
export function sanitizeAdminRedirectPath(
  rawNext: string | null | undefined
): string {
  if (!rawNext || typeof rawNext !== "string") {
    return "/admin";
  }
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith("/admin") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return "/admin";
  }
  if (trimmed === "/admin" || trimmed === "/admin/partenaires" || trimmed === "/admin/audit") {
    return trimmed;
  }
  const candidateMatch = /^\/admin\/candidats\/([0-9a-f-]+)$/i.exec(trimmed);
  if (candidateMatch && UUID_REGEX.test(candidateMatch[1])) {
    return `/admin/candidats/${candidateMatch[1]}`;
  }
  return "/admin";
}

export function getAdminCookieOptions(isHttps: boolean) {
  return {
    path: "/",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttps,
  };
}

export type AdminAuthCheckResult =
  | {
      authorized: true;
      user: User;
      email: string;
    }
  | {
      authorized: false;
      reason:
        | "unauthenticated"
        | "not_allowlisted"
        | "mfa_required"
        | "session_expired"
        | "misconfigured";
      statusCode: 401 | 403 | 500;
    };

/**
 * Vérification pure de l'autorisation admin, réutilisable dans les tests et les routes serveur.
 */
export function evaluateAdminAccess(params: {
  user: User | null;
  aal: string | null | undefined;
  allowlist: string[];
  nowMs?: number;
  maxAgeSeconds?: number;
}): AdminAuthCheckResult {
  if (!params.user || !params.user.email) {
    return { authorized: false, reason: "unauthenticated", statusCode: 401 };
  }

  if (params.allowlist.length === 0) {
    return { authorized: false, reason: "misconfigured", statusCode: 500 };
  }

  if (!isEmailAllowlisted(params.user.email, params.allowlist)) {
    return { authorized: false, reason: "not_allowlisted", statusCode: 403 };
  }

  if (
    isSessionExpired(
      params.user.last_sign_in_at,
      params.nowMs,
      params.maxAgeSeconds
    )
  ) {
    return { authorized: false, reason: "session_expired", statusCode: 401 };
  }

  if (params.aal !== "aal2") {
    return { authorized: false, reason: "mfa_required", statusCode: 403 };
  }

  return {
    authorized: true,
    user: params.user,
    email: params.user.email.toLowerCase(),
  };
}

/**
 * Vérifie côté serveur la session Supabase Auth, la liste blanche d'e-mails admin,
 * l'expiration de session et l'authentification forte à deux facteurs (AAL2).
 */
export async function verifyAdminSession(): Promise<AdminAuthCheckResult> {
  const supabase = await getSupabaseServerAuthClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { authorized: false, reason: "unauthenticated", statusCode: 401 };
  }

  const { data: aalData } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

  return evaluateAdminAccess({
    user,
    aal: aalData?.currentLevel,
    allowlist: parseAdminAllowlist(),
  });
}

export async function verifyAdminActionRequest(): Promise<
  | { authorized: true; user: User; email: string; ip: string }
  | { authorized: false; error: string; statusCode: 401 | 403 | 500 }
> {
  const headerList = await headers();
  const originCheck = validateAdminMutationHeaders(headerList);
  if (!originCheck.ok) {
    return { authorized: false, error: originCheck.error, statusCode: 403 };
  }

  const auth = await verifyAdminSession();
  if (!auth.authorized) {
    return {
      authorized: false,
      error:
        auth.reason === "mfa_required"
          ? "Validation MFA requise pour cette action."
          : "Accès administrateur refusé.",
      statusCode: auth.statusCode,
    };
  }

  const forwarded = headerList.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ??
    headerList.get("x-real-ip")?.trim() ??
    "127.0.0.1";

  return {
    authorized: true,
    user: auth.user,
    email: auth.email,
    ip,
  };
}

export async function logAdminAudit(params: {
  adminUserId?: string | null;
  adminEmail: string;
  action:
    | "login_success"
    | "login_failed"
    | "logout"
    | "view_dashboard"
    | "view_application"
    | "update_application"
    | "delete_application"
    | "export_candidate_data"
    | "export_csv"
    | "send_decision_email"
    | "retain_application"
    | "selection_email_sent"
    | "selection_email_failed"
    | "selection_email_resent"
    | "cancel_selection"
    | "followup_received"
    | "view_partners"
    | "update_partner"
    | "create_mentor"
    | "update_mentor"
    | "delete_mentor"
    | "create_partner_showcase"
    | "update_partner_showcase"
    | "delete_partner_showcase";
  targetType:
    | "application"
    | "followup"
    | "partner"
    | "mentor"
    | "partner_showcase"
    | "export"
    | "dashboard"
    | "auth";
  targetId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}): Promise<void> {
  try {
    const service = getSupabaseServiceClient();
    await service.from("admin_audit_logs").insert({
      admin_user_id: params.adminUserId ?? null,
      admin_email: params.adminEmail,
      action: params.action,
      target_type: params.targetType,
      target_id: params.targetId ?? null,
      metadata: params.metadata ?? {},
      ip_address: params.ipAddress ?? null,
    });
  } catch {
    console.error("[Audit] Erreur lors de l'enregistrement du journal d'audit.");
  }
}
