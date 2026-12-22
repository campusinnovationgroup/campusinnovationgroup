import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import {
  getAdminCookieOptions,
  getAdminSessionMaxAgeSeconds,
  isEmailAllowlisted,
  isSessionExpired,
  logAdminAudit,
  parseAdminAllowlist,
} from "@/lib/admin-auth";
import { checkSubmissionRateLimit } from "@/lib/rate-limit";
import {
  handleStrictCorsPreflight,
  isHttpsRequest,
  readJsonBodyWithLimit,
  validateCsrfOrigin,
} from "@/lib/request-security";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { adminMfaVerifySchema } from "@/lib/validation";
import { getClientIp } from "@/lib/utils";

export function OPTIONS(request: Request) {
  return handleStrictCorsPreflight(request);
}

function createRouteAuthClient(
  supabaseUrl: string,
  supabaseAnonKey: string,
  isHttps: boolean,
  cookieJar: Map<string, string>,
  pendingCookies: Array<{
    name: string;
    value: string;
    options?: Record<string, unknown>;
  }>
) {
  const cookieOptions = getAdminCookieOptions(isHttps);
  const client = createServerClient(supabaseUrl, supabaseAnonKey, {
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
  return { client, cookieOptions };
}

export async function GET(request: Request) {
  const { url: supabaseUrl, anonKey: supabaseAnonKey } =
    getSupabasePublicConfig();
  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json(
      { ok: false, error: "Configuration d'authentification manquante." },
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

  const { client: supabase, cookieOptions } = createRouteAuthClient(
    supabaseUrl,
    supabaseAnonKey,
    isHttps,
    cookieJar,
    pendingCookies
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return NextResponse.json(
      { ok: false, error: "Authentification requise." },
      { status: 401 }
    );
  }

  const allowlist = parseAdminAllowlist();
  if (!isEmailAllowlisted(user.email, allowlist)) {
    return NextResponse.json(
      { ok: false, error: "Accès refusé." },
      { status: 403 }
    );
  }

  if (
    isSessionExpired(
      user.last_sign_in_at,
      Date.now(),
      getAdminSessionMaxAgeSeconds()
    )
  ) {
    return NextResponse.json(
      { ok: false, error: "Session expirée." },
      { status: 401 }
    );
  }

  const { data: aal } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel === "aal2") {
    return NextResponse.json({ ok: true, alreadyVerified: true });
  }

  const { data: factorsData, error: listError } =
    await supabase.auth.mfa.listFactors();
  if (listError) {
    return NextResponse.json(
      { ok: false, error: "Impossible de charger la configuration MFA." },
      { status: 500 }
    );
  }

  const verifiedTotp = factorsData?.totp?.find(
    (factor) => factor.status === "verified"
  );
  if (verifiedTotp) {
    const response = NextResponse.json({
      ok: true,
      alreadyVerified: false,
      requiresEnrollment: false,
      factorId: verifiedTotp.id,
    });
    for (const item of pendingCookies) {
      response.cookies.set(item.name, item.value, {
        ...(item.options ?? {}),
        ...cookieOptions,
      });
    }
    return response;
  }

  const unverifiedTotp = (factorsData?.all ?? []).filter(
    (factor) => factor.factor_type === "totp" && factor.status !== "verified"
  );
  for (const stale of unverifiedTotp) {
    await supabase.auth.mfa.unenroll({ factorId: stale.id });
  }

  const { data: enrollData, error: enrollError } =
    await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "CIG Admin Authenticator",
    });

  if (enrollError || !enrollData) {
    return NextResponse.json(
      {
        ok: false,
        error: "Impossible d'initialiser la double authentification TOTP.",
      },
      { status: 500 }
    );
  }

  const response = NextResponse.json({
    ok: true,
    alreadyVerified: false,
    requiresEnrollment: true,
    factorId: enrollData.id,
    qrCodeUrl: enrollData.totp.qr_code,
    secretKey: enrollData.totp.secret,
  });

  for (const item of pendingCookies) {
    response.cookies.set(item.name, item.value, {
      ...(item.options ?? {}),
      ...cookieOptions,
    });
  }

  return response;
}

export async function POST(request: Request) {
  const csrf = validateCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json(
      { ok: false, error: csrf.error },
      { status: 403 }
    );
  }

  const bodyResult = await readJsonBodyWithLimit(request, 8_192);
  if (!bodyResult.ok) {
    return NextResponse.json(
      { ok: false, error: bodyResult.error },
      { status: bodyResult.status }
    );
  }

  const parsed = adminMfaVerifySchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Code de vérification invalide." },
      { status: 400 }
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

  const { client: supabase, cookieOptions } = createRouteAuthClient(
    supabaseUrl,
    supabaseAnonKey,
    isHttps,
    cookieJar,
    pendingCookies
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return NextResponse.json(
      { ok: false, error: "Authentification requise." },
      { status: 401 }
    );
  }

  const allowlist = parseAdminAllowlist();
  if (!isEmailAllowlisted(user.email, allowlist)) {
    return NextResponse.json(
      { ok: false, error: "Accès refusé." },
      { status: 403 }
    );
  }

  const ip = getClientIp(request);
  const rateLimit = await checkSubmissionRateLimit(
    "admin_mfa",
    ip,
    user.email
  );
  if (!rateLimit.allowed) {
    await logAdminAudit({
      adminUserId: user.id,
      adminEmail: user.email,
      action: "login_failed",
      targetType: "auth",
      metadata: { reason: "mfa_rate_limited" },
      ipAddress: ip,
    });
    return NextResponse.json(
      {
        ok: false,
        error:
          "Trop de tentatives MFA. Veuillez patienter avant de réessayer.",
      },
      {
        status: 429,
        headers: rateLimit.retryAfterSeconds
          ? { "Retry-After": String(rateLimit.retryAfterSeconds) }
          : undefined,
      }
    );
  }

  const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
    factorId: parsed.data.factorId,
    code: parsed.data.code,
  });

  if (verifyError) {
    await logAdminAudit({
      adminUserId: user.id,
      adminEmail: user.email,
      action: "login_failed",
      targetType: "auth",
      metadata: { stage: "mfa_totp" },
      ipAddress: ip,
    });
    return NextResponse.json(
      {
        ok: false,
        error:
          "Code invalide ou expiré. Vérifiez votre application d'authentification.",
      },
      { status: 401 }
    );
  }

  await logAdminAudit({
    adminUserId: user.id,
    adminEmail: user.email,
    action: "login_success",
    targetType: "auth",
    metadata: { stage: "mfa_verified_aal2" },
    ipAddress: ip,
  });

  const response = NextResponse.json({ ok: true });
  for (const item of pendingCookies) {
    response.cookies.set(item.name, item.value, {
      ...(item.options ?? {}),
      ...cookieOptions,
    });
  }

  return response;
}
