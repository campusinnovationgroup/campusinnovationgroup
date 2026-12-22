import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { parseAdminAllowlist } from "@/lib/admin-auth";
import { resolveAdminRouteDecision } from "@/lib/admin-middleware";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/admin") && !pathname.startsWith("/api/admin")) {
    return NextResponse.next();
  }

  const { url: supabaseUrl, anonKey: supabaseAnonKey } =
    getSupabasePublicConfig();

  if (!supabaseUrl || !supabaseAnonKey) {
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json(
        { ok: false, error: "Configuration d'authentification manquante." },
        { status: 500 }
      );
    }
    if (pathname === "/admin/login") {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({
          request: { headers: request.headers },
        });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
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
    return NextResponse.json(
      { ok: false, error: decision.error },
      { status: decision.status }
    );
  }

  if (decision.action === "redirect") {
    const targetUrl = new URL(decision.pathname, request.url);
    if (decision.query) {
      for (const [k, v] of Object.entries(decision.query)) {
        targetUrl.searchParams.set(k, v);
      }
    }
    return NextResponse.redirect(targetUrl);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
