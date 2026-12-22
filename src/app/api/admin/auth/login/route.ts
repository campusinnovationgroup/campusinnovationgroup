import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import {
  getAdminCookieOptions,
  isEmailAllowlisted,
  logAdminAudit,
  parseAdminAllowlist,
  sanitizeAdminRedirectPath,
} from "@/lib/admin-auth";
import { checkSubmissionRateLimit } from "@/lib/rate-limit";
import {
  handleStrictCorsPreflight,
  isHttpsRequest,
  readJsonBodyWithLimit,
  validateCsrfOrigin,
} from "@/lib/request-security";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { adminLoginSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/utils";

export function OPTIONS(request: Request) {
  return handleStrictCorsPreflight(request);
}

export async function POST(request: Request) {
  const csrf = validateCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json(
      { ok: false, error: csrf.error },
      { status: 403 }
    );
  }

  const bodyResult = await readJsonBodyWithLimit(request, 16_384);
  if (!bodyResult.ok) {
    return NextResponse.json(
      { ok: false, error: bodyResult.error },
      { status: bodyResult.status }
    );
  }

  const parsed = adminLoginSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Identifiants invalides." },
      { status: 400 }
    );
  }

  const { email, password, next } = parsed.data;
  const ip = getClientIp(request);

  const rateLimit = await checkSubmissionRateLimit("admin_login", ip, email);
  if (!rateLimit.allowed) {
    await logAdminAudit({
      adminEmail: email,
      action: "login_failed",
      targetType: "auth",
      metadata: { reason: "rate_limited" },
      ipAddress: ip,
    });
    return NextResponse.json(
      {
        ok: false,
        error:
          "Trop de tentatives de connexion. Veuillez patienter avant de réessayer.",
      },
      {
        status: 429,
        headers: rateLimit.retryAfterSeconds
          ? { "Retry-After": String(rateLimit.retryAfterSeconds) }
          : undefined,
      }
    );
  }

  const { url: supabaseUrl, anonKey: supabaseAnonKey } =
    getSupabasePublicConfig();
  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json(
      { ok: false, error: "Configuration d'authentification manquante." },
      { status: 500 }
    );
  }

  const allowlist = parseAdminAllowlist();
  if (allowlist.length === 0) {
    return NextResponse.json(
      { ok: false, error: "Liste blanche administrateur non configurée." },
      { status: 500 }
    );
  }

  const cookieStore = await cookies();
  const cookieJar = new Map(
    cookieStore.getAll().map((c) => [c.name, c.value])
  );
  const pendingCookies: Array<{
    name: string;
    value: string;
    options?: Record<string, unknown>;
  }> = [];

  const isHttps = isHttpsRequest(request) || process.env.VERCEL === "1";
  const cookieOptions = getAdminCookieOptions(isHttps);

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookieOptions,
    cookies: {
      getAll() {
        return Array.from(cookieJar.entries()).map(([name, value]) => ({
          name,
          value,
        }));
      },
      setAll(cookiesToSet) {
        for (const item of cookiesToSet) {
          cookieJar.set(item.name, item.value);
          pendingCookies.push(item);
        }
      },
    },
  });

  const { data: signInData, error: signInError } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (signInError || !signInData.user) {
    await logAdminAudit({
      adminEmail: email,
      action: "login_failed",
      targetType: "auth",
      metadata: { reason: "invalid_credentials" },
      ipAddress: ip,
    });
    return NextResponse.json(
      { ok: false, error: "Identifiants incorrects ou compte non activé." },
      { status: 401 }
    );
  }

  if (!isEmailAllowlisted(signInData.user.email, allowlist)) {
    await supabase.auth.signOut();
    await logAdminAudit({
      adminUserId: signInData.user.id,
      adminEmail: signInData.user.email ?? email,
      action: "login_failed",
      targetType: "auth",
      metadata: { reason: "not_allowlisted" },
      ipAddress: ip,
    });
    return NextResponse.json(
      { ok: false, error: "Accès refusé pour ce compte." },
      { status: 403 }
    );
  }

  const { data: aalData } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const isAal2 = aalData?.currentLevel === "aal2";
  const safeTarget = sanitizeAdminRedirectPath(next);
  const redirectTo = isAal2
    ? safeTarget
    : `/admin/mfa?next=${encodeURIComponent(safeTarget)}`;

  await logAdminAudit({
    adminUserId: signInData.user.id,
    adminEmail: signInData.user.email ?? email,
    action: "login_success",
    targetType: "auth",
    metadata: { stage: isAal2 ? "aal2" : "aal1_pending_mfa" },
    ipAddress: ip,
  });

  const response = NextResponse.json({
    ok: true,
    redirectTo,
    mfaVerified: isAal2,
  });

  for (const item of pendingCookies) {
    response.cookies.set(item.name, item.value, {
      ...(item.options ?? {}),
      ...cookieOptions,
    });
  }

  return response;
}
