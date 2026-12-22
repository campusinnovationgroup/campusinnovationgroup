import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getAdminCookieOptions, logAdminAudit } from "@/lib/admin-auth";
import {
  handleStrictCorsPreflight,
  isHttpsRequest,
  validateCsrfOrigin,
} from "@/lib/request-security";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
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

  const cookieStore = await cookies();
  const existingCookies = cookieStore.getAll();
  const isHttps = isHttpsRequest(request) || process.env.VERCEL === "1";
  const cookieOptions = getAdminCookieOptions(isHttps);

  const pendingDeletes = new Set<string>();
  const { url: supabaseUrl, anonKey: supabaseAnonKey } =
    getSupabasePublicConfig();

  if (supabaseUrl && supabaseAnonKey) {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookieOptions,
      cookies: {
        getAll() {
          return existingCookies;
        },
        setAll(cookiesToSet) {
          for (const c of cookiesToSet) {
            if (!c.value) pendingDeletes.add(c.name);
          }
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user?.email) {
      await logAdminAudit({
        adminUserId: user.id,
        adminEmail: user.email,
        action: "logout",
        targetType: "auth",
        ipAddress: getClientIp(request),
      });
    }

    await supabase.auth.signOut();
  }

  const response = NextResponse.json({ ok: true });
  for (const existing of existingCookies) {
    if (existing.name.startsWith("sb-") || pendingDeletes.has(existing.name)) {
      response.cookies.set(existing.name, "", {
        ...cookieOptions,
        maxAge: 0,
      });
    }
  }

  return response;
}
