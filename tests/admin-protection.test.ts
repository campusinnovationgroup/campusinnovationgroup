import { describe, expect, it } from "vitest";
import type { User } from "@supabase/supabase-js";
import { resolveAdminRouteDecision } from "@/lib/admin-middleware";
import {
  parseAdminAllowlist,
  sanitizeAdminRedirectPath,
} from "@/lib/admin-auth";

function createMockUser(overrides: Partial<User> = {}): User {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    app_metadata: {},
    user_metadata: {},
    aud: "authenticated",
    created_at: new Date().toISOString(),
    email: "admin@campusinnovationgroup.org",
    last_sign_in_at: new Date().toISOString(),
    ...overrides,
  } as User;
}

describe("Protection des routes /admin et /api/admin", () => {
  const allowlist = ["admin@campusinnovationgroup.org"];

  it("redirige un visiteur non connecté vers /admin/login", () => {
    const decision = resolveAdminRouteDecision({
      pathname: "/admin",
      user: null,
      aal: null,
      allowlist,
    });
    expect(decision).toEqual({ action: "redirect", pathname: "/admin/login" });
  });

  it("renvoie 401 sur /api/admin/* sans session (y compris /api/admin/auth/mfa)", () => {
    for (const pathname of [
      "/api/admin/export",
      "/api/admin/applications/00000000-0000-4000-8000-000000000002",
      "/api/admin/auth/mfa",
    ]) {
      const decision = resolveAdminRouteDecision({
        pathname,
        user: null,
        aal: null,
        allowlist,
      });
      expect(decision.action).toBe("json_error");
      if (decision.action === "json_error") {
        expect(decision.status).toBe(401);
      }
    }
  });

  it("refuse un utilisateur authentifié absent de la liste blanche", () => {
    const user = createMockUser({ email: "intrus@exemple.com" });

    const pageDecision = resolveAdminRouteDecision({
      pathname: "/admin",
      user,
      aal: "aal2",
      allowlist,
    });
    expect(pageDecision).toEqual({
      action: "redirect",
      pathname: "/admin/login",
      query: { reason: "unauthorized" },
    });

    const apiDecision = resolveAdminRouteDecision({
      pathname:
        "/api/admin/applications/00000000-0000-4000-8000-000000000002",
      user,
      aal: "aal2",
      allowlist,
    });
    expect(apiDecision.action).toBe("json_error");
    if (apiDecision.action === "json_error") {
      expect(apiDecision.status).toBe(403);
    }
  });

  it("exige le niveau MFA aal2 pour les données /admin mais autorise la vérification sur /admin/mfa et /api/admin/auth/mfa", () => {
    const user = createMockUser();

    const pageDecision = resolveAdminRouteDecision({
      pathname: "/admin/candidats/00000000-0000-4000-8000-000000000002",
      user,
      aal: "aal1",
      allowlist,
    });
    expect(pageDecision).toEqual({ action: "redirect", pathname: "/admin/mfa" });

    const mfaPageDecision = resolveAdminRouteDecision({
      pathname: "/admin/mfa",
      user,
      aal: "aal1",
      allowlist,
    });
    expect(mfaPageDecision).toEqual({ action: "allow" });

    const mfaApiDecision = resolveAdminRouteDecision({
      pathname: "/api/admin/auth/mfa",
      user,
      aal: "aal1",
      allowlist,
    });
    expect(mfaApiDecision).toEqual({ action: "allow" });

    const apiDecision = resolveAdminRouteDecision({
      pathname: "/api/admin/export",
      user,
      aal: "aal1",
      allowlist,
    });
    expect(apiDecision.action).toBe("json_error");
    if (apiDecision.action === "json_error") {
      expect(apiDecision.status).toBe(403);
    }
  });

  it("bloque les sessions expirées selon la durée limite", () => {
    const oldLogin = new Date(Date.now() - 7200 * 1000).toISOString();
    const user = createMockUser({ last_sign_in_at: oldLogin });

    const decision = resolveAdminRouteDecision({
      pathname: "/admin",
      user,
      aal: "aal2",
      allowlist,
      maxAgeSeconds: 3600,
    });
    expect(decision).toEqual({
      action: "redirect",
      pathname: "/admin/login",
      query: { reason: "expired" },
    });
  });

  it("autorise un administrateur sur liste blanche avec MFA aal2 et session valide", () => {
    const user = createMockUser();

    const pageDecision = resolveAdminRouteDecision({
      pathname: "/admin",
      user,
      aal: "aal2",
      allowlist,
    });
    expect(pageDecision).toEqual({ action: "allow" });

    const apiDecision = resolveAdminRouteDecision({
      pathname: "/api/admin/export",
      user,
      aal: "aal2",
      allowlist,
    });
    expect(apiDecision).toEqual({ action: "allow" });
  });

  it("empêche toute redirection ouverte sur le paramètre next", () => {
    expect(sanitizeAdminRedirectPath("https://evil.example")).toBe("/admin");
    expect(sanitizeAdminRedirectPath("//evil.example/admin")).toBe("/admin");
    expect(sanitizeAdminRedirectPath("/postuler")).toBe("/admin");
    expect(sanitizeAdminRedirectPath("/admin/partenaires")).toBe(
      "/admin/partenaires"
    );
    expect(
      sanitizeAdminRedirectPath(
        "/admin/candidats/00000000-0000-4000-8000-000000000002"
      )
    ).toBe("/admin/candidats/00000000-0000-4000-8000-000000000002");
  });

  it("parse correctement ADMIN_EMAIL_ALLOWLIST", () => {
    expect(
      parseAdminAllowlist(" Admin@CIG.org , autre@cig.org , invalide ")
    ).toEqual(["admin@cig.org", "autre@cig.org"]);
  });
});
