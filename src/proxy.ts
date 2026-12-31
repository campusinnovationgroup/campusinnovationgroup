import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getAdminCookieOptions, parseAdminAllowlist } from "@/lib/admin-auth";
import { resolveAdminRouteDecision } from "@/lib/admin-middleware";
import { checkSubmissionRateLimit } from "@/lib/rate-limit";
import {
  handleStrictCorsPreflight,
  isHttpsRequest,
} from "@/lib/request-security";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

function buildCspHeader(nonce: string, request: NextRequest): string {
  const { pathname } = request.nextUrl;
  const isSuite =
    pathname.startsWith("/suite") || pathname.startsWith("/api/suite");
  const isDev = process.env.NODE_ENV === "development";
  const isHttps = isHttpsRequest(request) || process.env.VERCEL === "1";
  const hasPlausible =
    !isSuite && Boolean(process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim());

  const scriptSources = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    ...(isDev ? ["'unsafe-eval'"] : []),
    "https://challenges.cloudflare.com",
    "https://*.challenges.cloudflare.com",
    ...(hasPlausible ? ["https://plausible.io"] : []),
  ];

  const connectSources = [
    "'self'",
    "https://challenges.cloudflare.com",
    "https://*.challenges.cloudflare.com",
    ...(hasPlausible ? ["https://plausible.io"] : []),
  ];

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSources.join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data: blob:",
    "font-src 'self' data:",
    `connect-src ${connectSources.join(" ")}`,
    "frame-src https://challenges.cloudflare.com https://*.challenges.cloudflare.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    ...(isHttps ? ["upgrade-insecure-requests"] : []),
  ];

  return directives.join("; ");
}

function applySecurityHeaders(
  response: NextResponse,
  cspHeaderValue: string,
  pathname: string
): NextResponse {
  response.headers.set("Content-Security-Policy", cspHeaderValue);
  if (pathname.startsWith("/admin") || pathname.startsWith("/api")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, private"
    );
  }
  if (pathname.startsWith("/suite") || pathname.startsWith("/api/suite")) {
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, private"
    );
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const cspHeaderValue = buildCspHeader(nonce, request);
  const isHttps = isHttpsRequest(request) || process.env.VERCEL === "1";

  // Contrôle strict des prévols CORS sur les routes /api/*
  if (request.method === "OPTIONS" && pathname.startsWith("/api")) {
    return applySecurityHeaders(
      handleStrictCorsPreflight(request),
      cspHeaderValue,
      pathname
    );
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspHeaderValue);

  if (pathname.startsWith("/suite")) {
    requestHeaders.set("x-suite-route", "1");

    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip")?.trim() ||
      "127.0.0.1";
    const viewLimit = await checkSubmissionRateLimit(
      "suite_view",
      clientIp,
      clientIp
    );
    if (!viewLimit.allowed) {
      return applySecurityHeaders(
        new NextResponse("Trop de requêtes. Veuillez patienter.", {
          status: 429,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            ...(viewLimit.retryAfterSeconds
              ? { "Retry-After": String(viewLimit.retryAfterSeconds) }
              : {}),
          },
        }),
        cspHeaderValue,
        pathname
      );
    }
  }

  if (!pathname.startsWith("/admin") && !pathname.startsWith("/api/admin")) {
    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    return applySecurityHeaders(response, cspHeaderValue, pathname);
  }

  // Routes publiques /api/admin/auth/login et /logout n'exigent pas de session active
  if (
    pathname === "/api/admin/auth/login" ||
    pathname === "/api/admin/auth/logout"
  ) {
    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    return applySecurityHeaders(response, cspHeaderValue, pathname);
  }

  const { url: supabaseUrl, anonKey: supabaseAnonKey } =
    getSupabasePublicConfig();

  if (!supabaseUrl || !supabaseAnonKey) {
    if (pathname.startsWith("/api/admin")) {
      return applySecurityHeaders(
        NextResponse.json(
          { ok: false, error: "Configuration d'authentification manquante." },
          { status: 500 }
        ),
        cspHeaderValue,
        pathname
      );
    }
    if (pathname === "/admin/login") {
      return applySecurityHeaders(
        NextResponse.next({ request: { headers: requestHeaders } }),
        cspHeaderValue,
        pathname
      );
    }
    return applySecurityHeaders(
      NextResponse.redirect(new URL("/admin/login", request.url)),
      cspHeaderValue,
      pathname
    );
  }

  const cookieOptions = getAdminCookieOptions(isHttps);
  let response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookieOptions,
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({
          request: { headers: requestHeaders },
        });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, {
            ...options,
            ...cookieOptions,
          });
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let aalLevel: string | null = null;
  if (user) {
    const { data: aalData } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    aalLevel = aalData?.currentLevel ?? null;
  }

  const decision = resolveAdminRouteDecision({
    pathname,
    user,
    aal: aalLevel,
    allowlist: parseAdminAllowlist(),
  });

  if (decision.action === "json_error") {
    return applySecurityHeaders(
      NextResponse.json(
        { ok: false, error: decision.error },
        { status: decision.status }
      ),
      cspHeaderValue,
      pathname
    );
  }

  if (decision.action === "redirect") {
    const targetUrl = new URL(decision.pathname, request.url);
    if (decision.query) {
      for (const [k, v] of Object.entries(decision.query)) {
        targetUrl.searchParams.set(k, v);
      }
    }
    return applySecurityHeaders(
      NextResponse.redirect(targetUrl),
      cspHeaderValue,
      pathname
    );
  }

  return applySecurityHeaders(response, cspHeaderValue, pathname);
}

export const config = {
  // Protège toutes les pages SSR et routes API tout en excluant les fichiers statiques immuables.
  // Aucun filtre prefetch n'est exclu afin qu'aucun en-tête falsifié ne puisse contourner /admin.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|brand/.*\\.svg|robots.txt|sitemap.xml).*)",
  ],
};
