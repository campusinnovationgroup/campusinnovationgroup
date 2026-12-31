import fs from "fs";
import path from "path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  adminApplicationUpdateSchema,
  adminLoginSchema,
  adminMentorSchema,
  adminPartnerShowcaseSchema,
  partnerInquirySchema,
  privacyRequestSchema,
  shortApplicationSchema,
} from "@/lib/validation";
import {
  buildStrictCorsHeaders,
  handleStrictCorsPreflight,
  readJsonBodyWithLimit,
  validateCsrfOrigin,
} from "@/lib/request-security";
import {
  normalizeSingleRecipientEmail,
  renderApplicationConfirmationEmailHtml,
  renderDecisionEmailHtml,
  sanitizeEmailHeaderValue,
} from "@/lib/email";
import { buildApplicationsCsv, sanitizeCsvCell } from "@/lib/csv";
import {
  _clearMemoryRateLimitsForTest,
  checkSubmissionRateLimit,
} from "@/lib/rate-limit";
import { NextRequest } from "next/server";
import { getTurnstileSecretKey, verifyTurnstileToken } from "@/lib/turnstile";
import {
  getTurnstilePreSubmitError,
  resolveTurnstileSiteKey,
} from "@/components/security/TurnstileWidget";
import { proxy } from "@/proxy";
import {
  getSupabaseServiceConfig,
  normalizeSupabaseUrl,
} from "@/lib/supabase/config";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { CandidateDetailClient } from "@/components/admin/CandidateDetailClient";
import type { ApplicationRow } from "@/lib/types";
import { GET as getSecurityTxt } from "@/app/.well-known/security.txt/route";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/admin",
}));

function buildValidApplicationPayload(overrides: Record<string, unknown> = {}) {
  return {
    full_name: "Ahouansou Kossi Jean-Marc",
    email: "kossi.ahouansou@example.bj",
    phone: "+229 01 56 72 22 57",
    faculty: "ENEAM",
    field_of_study: "Gestion financière",
    study_level: "Licence 3",
    gender: "",
    entry_profile: "bootcamp",
    wants_bootcamp: true,
    wants_fellow: false,
    available_all_three_days: "Oui",
    participation_mode: "avec_idee",
    domains: ["Santé"],
    problem_statement:
      "Les cliniques rurales perdent des dossiers médicaux papier faute d'outil simple.",
    skills_list: ["Coordination & gestion de projet"],
    skills_other: "",
    team_status: "seul",
    team_members_names: "",
    motivation:
      "Je souhaite structurer ce projet avec des mentors expérimentés.",
    fellow: {
      q5_1: "",
      q5_2: [],
      q5_2_other: "",
      q5_5: "",
      q5_6: [],
      q5_6_other: "",
      q6_3: "",
    },
    consent_privacy: true,
    consent_second_edition: false,
    honeypot: "",
    turnstile_token: "",
    ...overrides,
  };
}

describe("Audit sécurité : validation stricte, CSRF, CORS, XSS et CSV", () => {
  it("rejette tout champ inconnu (.strict()) contre l'affectation de masse", () => {
    const appWithInjectedStatus = shortApplicationSchema.safeParse(
      buildValidApplicationPayload({ status: "retenue", role: "admin" })
    );
    expect(appWithInjectedStatus.success).toBe(false);

    const partnerWithInjectedNotes = partnerInquirySchema.safeParse({
      organization_name: "Entreprise Test",
      sector: "Finance",
      contact_name: "Nadine Soglo",
      contact_role: "Directrice",
      email: "nadine@exemple.bj",
      phone: "+229 01 61 13 50 08",
      support_types: ["Financement"],
      message: "Nous souhaitons accompagner le bootcamp cette année.",
      consent_privacy: true,
      internal_notes: "Auto-validé",
    });
    expect(partnerWithInjectedNotes.success).toBe(false);

    const privacyExtra = privacyRequestSchema.safeParse({
      full_name: "Jean Test",
      email: "jean@exemple.bj",
      request_type: "deletion",
      details: "Merci de supprimer ma fiche de candidature.",
      admin_override: true,
    });
    expect(privacyExtra.success).toBe(false);

    const adminUpdateExtra = adminApplicationUpdateSchema.safeParse({
      status: "retenue",
      admin_tags: [],
      internal_notes: "",
      email_normalized: "hacked@exemple.com",
    });
    expect(adminUpdateExtra.success).toBe(false);

    const loginExtra = adminLoginSchema.safeParse({
      email: "admin@cig.org",
      password: "Password123!",
      bypass_mfa: true,
    });
    expect(loginExtra.success).toBe(false);

    const badMentorSvg = adminMentorSchema.safeParse({
      full_name: "Nadia Test",
      role: "Fondatrice",
      photo_url: "data:image/svg+xml;base64,PHN2Zz4=",
      injected_field: true,
    });
    expect(badMentorSvg.success).toBe(false);

    const badMentorNonImgUrl = adminMentorSchema.safeParse({
      full_name: "Nadia Test",
      role: "Fondatrice",
      photo_url: "https://example.com/malicious.svg",
    });
    expect(badMentorNonImgUrl.success).toBe(false);

    const validMentorWebp = adminMentorSchema.safeParse({
      full_name: "Nadia Test",
      role: "Fondatrice",
      photo_url: "https://cdn.example.com/avatar.webp",
      bio: "8 ans d'expérience en structuration d'entreprises.",
    });
    expect(validMentorWebp.success).toBe(true);

    const badPartnerJsUrl = adminPartnerShowcaseSchema.safeParse({
      name: "Entreprise Test",
      website_url: "javascript:alert(1)",
    });
    expect(badPartnerJsUrl.success).toBe(false);

    const partnerDomainNormalized = adminPartnerShowcaseSchema.safeParse({
      name: "Entreprise Test",
      website_url: "organisation.bj",
      logo_url: "https://cdn.example.com/images/company-logo",
    });
    expect(partnerDomainNormalized.success).toBe(true);
    if (partnerDomainNormalized.success) {
      expect(partnerDomainNormalized.data.website_url).toBe(
        "https://organisation.bj"
      );
    }

    const badPartnerSvgUrl = adminPartnerShowcaseSchema.safeParse({
      name: "Entreprise Test",
      logo_url: "https://cdn.example.com/logo.svg",
    });
    expect(badPartnerSvgUrl.success).toBe(false);
  });

  it("rejette l'injection de retour à la ligne et de destinataires multiples dans les e-mails", () => {
    const badApp = shortApplicationSchema.safeParse(
      buildValidApplicationPayload({
        full_name: "Jean\r\nBcc: attacker@evil.example",
      })
    );
    expect(badApp.success).toBe(false);

    expect(sanitizeEmailHeaderValue("Objet\r\nBcc: evil@test.com")).toBe(
      "Objet Bcc: evil@test.com"
    );
    expect(
      normalizeSingleRecipientEmail("user@test.com\r\nBcc: evil@test.com")
    ).toBeNull();
    expect(
      normalizeSingleRecipientEmail("user@test.com, evil@test.com")
    ).toBeNull();
    expect(normalizeSingleRecipientEmail("  User@Example.BJ ")).toBe(
      "user@example.bj"
    );
  });

  it("valide l'origine CSRF et rejette les requêtes cross-site et CORS non autorisées", () => {
    const crossSiteReq = new Request(
      "https://campusinnovationgroup.org/api/applications",
      {
        method: "POST",
        headers: {
          host: "campusinnovationgroup.org",
          origin: "https://attaquant.example",
        },
      }
    );
    expect(validateCsrfOrigin(crossSiteReq).ok).toBe(false);

    const secFetchCross = new Request(
      "https://campusinnovationgroup.org/api/applications",
      {
        method: "POST",
        headers: {
          host: "campusinnovationgroup.org",
          "sec-fetch-site": "cross-site",
        },
      }
    );
    expect(validateCsrfOrigin(secFetchCross).ok).toBe(false);

    const sameOriginReq = new Request(
      "https://campusinnovationgroup.org/api/applications",
      {
        method: "POST",
        headers: {
          host: "campusinnovationgroup.org",
          origin: "https://campusinnovationgroup.org",
          "sec-fetch-site": "same-origin",
        },
      }
    );
    expect(validateCsrfOrigin(sameOriginReq).ok).toBe(true);

    const corsBad = handleStrictCorsPreflight(crossSiteReq);
    expect(corsBad.status).toBe(403);
    const corsHeaders = buildStrictCorsHeaders(sameOriginReq);
    expect(corsHeaders["Access-Control-Allow-Origin"]).toBe(
      "https://campusinnovationgroup.org"
    );
    expect(corsHeaders["Access-Control-Allow-Origin"]).not.toBe("*");
  });

  it("plafonne la taille du corps JSON (413) et le type de contenu (415)", async () => {
    const oversized = new Request("http://127.0.0.1:3000/api/applications", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ data: "a".repeat(2048) }),
    });
    const res413 = await readJsonBodyWithLimit(oversized, 512);
    expect(res413).toMatchObject({ ok: false, status: 413 });

    const wrongType = new Request("http://127.0.0.1:3000/api/applications", {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: "{}",
    });
    const res415 = await readJsonBodyWithLimit(wrongType, 512);
    expect(res415).toMatchObject({ ok: false, status: 415 });
  });

  it("neutralise toutes les formules CSV dangereuses (=, +, -, @, tab, CR)", () => {
    expect(sanitizeCsvCell('=HYPERLINK("http://example.com")')).toBe(
      `"'=HYPERLINK(""http://example.com"")"`
    );
    expect(sanitizeCsvCell("+cmd|' /C calc'!A0")).toBe(
      `"'+cmd|' /C calc'!A0"`
    );
    expect(sanitizeCsvCell("-1+1")).toBe(`"'-1+1"`);
    expect(sanitizeCsvCell("@SUM(1+1)")).toBe(`"'@SUM(1+1)"`);
    expect(sanitizeCsvCell("\t=1+1")).toBe(`"'=1+1"`);
  });

  it("échappe strictement les charges XSS dans /admin sans dangerouslySetInnerHTML", () => {
    const xssScript = "<script>alert(1)</script>";
    const xssImg = '"><img src=x onerror=alert(1)>';

    const maliciousApp: ApplicationRow = {
      id: "00000000-0000-4000-8000-000000000099",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      full_name: `${xssScript} ${xssImg}`,
      gender: "Homme",
      email: "xss@example.bj",
      phone: "+229 01 56 72 22 57",
      university: "UAC",
      faculty: "ENEAM",
      field_of_study: xssScript,
      study_level: "Licence 3",
      academic_year: "2026-2027",
      available_all_three_days: true,
      participation_mode: "avec_idee",
      domains: ["Santé"],
      problem_statement: xssImg,
      problem_evidence: xssScript,
      solution_idea: xssImg,
      skills: xssScript,
      motivation: xssImg,
      team_status: "seul",
      team_members_names: "",
      section2_experience: { q2_2: xssScript },
      section3_diagnostic: { q3_1: xssImg },
      section4_vision: {},
      section5_fellows: {},
      section6_ambition: {},
      skipped_sections: [],
      fellow_willingness: null,
      consent_privacy: true,
      consent_second_edition: false,
      consent_at: new Date().toISOString(),
      status: "nouvelle",
      admin_tags: [],
      internal_notes: xssScript,
    };

    const dashboardHtml = renderToStaticMarkup(
      React.createElement(AdminDashboardClient, {
        applications: [maliciousApp],
        partnerCount: 0,
      })
    );
    const detailHtml = renderToStaticMarkup(
      React.createElement(CandidateDetailClient, {
        application: maliciousApp,
        emailLogs: [],
      })
    );

    for (const html of [dashboardHtml, detailHtml]) {
      expect(html).not.toContain("<script>alert(1)</script>");
      expect(html).not.toContain("<img src=x onerror=alert(1)>");
      expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
      expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    }

    // Vérification de la double vue responsive /admin : cartes empilées mobiles (md:hidden) + tableau desktop (hidden md:block)
    expect(dashboardHtml).toContain("md:hidden");
    expect(dashboardHtml).toContain("Ouvrir le dossier");
    expect(dashboardHtml).toContain("Filtres &amp; tri");
    expect(dashboardHtml).toContain("Exporter CSV");

    // Vérification statique de l'absence totale de dangerouslySetInnerHTML / eval dans src/
    const srcFiles: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(ts|tsx)$/.test(entry.name)) srcFiles.push(full);
      }
    };
    walk(path.resolve("src"));
    for (const file of srcFiles) {
      const content = fs.readFileSync(file, "utf8");
      expect(content).not.toContain("dangerouslySetInnerHTML");
      expect(content).not.toMatch(/\beval\s*\(/);
    }
  });

  it("applique la limitation de débit par IP/identifiant et renvoie retryAfterSeconds", async () => {
    const savedUrl = process.env.UPSTASH_REDIS_REST_URL;
    const savedToken = process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    _clearMemoryRateLimitsForTest();

    try {
      for (let i = 0; i < 5; i++) {
        const res = await checkSubmissionRateLimit(
          "admin_login",
          "198.51.100.10",
          `user${i}@example.com`
        );
        expect(res.allowed).toBe(true);
      }
      const blocked = await checkSubmissionRateLimit(
        "admin_login",
        "198.51.100.10",
        "user99@example.com"
      );
      expect(blocked.allowed).toBe(false);
      expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    } finally {
      process.env.UPSTASH_REDIS_REST_URL = savedUrl;
      process.env.UPSTASH_REDIS_REST_TOKEN = savedToken;
      _clearMemoryRateLimitsForTest();
    }
  });

  it("refuse un jeton Turnstile absent lorsque la clé secrète est configurée", async () => {
    const saved = process.env.TURNSTILE_SECRET_KEY;
    process.env.TURNSTILE_SECRET_KEY = "1x0000000000000000000000000000000AA";
    try {
      const missing = await verifyTurnstileToken("", "198.51.100.10");
      expect(missing.success).toBe(false);
    } finally {
      process.env.TURNSTILE_SECRET_KEY = saved;
    }
  });

  it("garantit une réponse identique (201 { ok: true }) en cas de doublon e-mail 23505 (aucune énumération)", async () => {
    vi.resetModules();
    const savedNodeEnv = process.env.NODE_ENV;
    const savedSecret = process.env.TURNSTILE_SECRET_KEY;
    const savedRedisUrl = process.env.UPSTASH_REDIS_REST_URL;
    const savedRedisTok = process.env.UPSTASH_REDIS_REST_TOKEN;
    vi.stubEnv("NODE_ENV", "development");
    delete process.env.TURNSTILE_SECRET_KEY;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;

    vi.doMock("@/lib/supabase/service", () => ({
      getSupabaseServiceClient: () => ({
        from: () => ({
          insert: async () => ({ error: { code: "23505", message: "duplicate key" } }),
        }),
      }),
    }));

    const { POST } = await import("@/app/api/applications/route");
    const req = new Request("http://127.0.0.1:3000/api/applications", {
      method: "POST",
      headers: {
        host: "127.0.0.1:3000",
        origin: "http://127.0.0.1:3000",
        "content-type": "application/json",
        "x-forwarded-for": "198.51.100.222",
      },
      body: JSON.stringify(buildValidApplicationPayload()),
    });

    const res = await POST(req);
    const json = await res.json();
    expect(res.status).toBe(201);
    expect(json).toEqual({ ok: true });

    vi.doUnmock("@/lib/supabase/service");
    vi.unstubAllEnvs();
    process.env.TURNSTILE_SECRET_KEY = savedSecret;
    process.env.UPSTASH_REDIS_REST_URL = savedRedisUrl;
    process.env.UPSTASH_REDIS_REST_TOKEN = savedRedisTok;
    void savedNodeEnv;
  });

  it("sert /.well-known/security.txt avec Contact et Expires", async () => {
    const response = await getSecurityTxt();
    expect(response.status).toBe(200);
    const body = await response.text();
    expect(body).toContain("Contact: mailto:");
    expect(body).toContain("Expires:");
    expect(body).toContain("Preferred-Languages: fr, en");
  });

  it("génère des e-mails HTML identitaires CIG échappés (XSS, zéro nom de fondateur, zéro mention d'argent)", () => {
    const confirmHtml = renderApplicationConfirmationEmailHtml(
      'Nadia <script>alert(1)</script>'
    );
    expect(confirmHtml).not.toContain("<script>alert(1)</script>");
    expect(confirmHtml).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(confirmHtml).toContain("#2A1650");
    expect(confirmHtml).toContain("#6F42B8");
    expect(confirmHtml).toContain("#B8862D");
    expect(confirmHtml).toContain("Si vous êtes retenu(e), vous recevrez un e-mail avec la suite du dossier.");
    expect(confirmHtml).not.toMatch(/\b(Mario|Mitchoagan|Dahlia|Adjibi|FCFA|XOF|argent|montant|bourse|dotation)\b/i);

    const decisionHtml = renderDecisionEmailHtml({
      subject: "Félicitations",
      bodyText: 'Bonjour <img src=x onerror=alert(1)>\n\nVotre dossier est retenu.',
      decisionStatus: "retenue",
    });
    expect(decisionHtml).not.toContain("<img src=x");
    expect(decisionHtml).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(decisionHtml).toContain("Candidature retenue");
  });

  it("enregistre candidatures minimale, Fellow et mixte via POST /api/applications et bloque attaques & rate limit (429)", async () => {
    vi.resetModules();
    const savedSecret = process.env.TURNSTILE_SECRET_KEY;
    const savedRedisUrl = process.env.UPSTASH_REDIS_REST_URL;
    const savedRedisTok = process.env.UPSTASH_REDIS_REST_TOKEN;
    const savedResend = process.env.RESEND_API_KEY;
    const savedBrevo = process.env.BREVO_API_KEY;
    vi.stubEnv("NODE_ENV", "development");
    delete process.env.TURNSTILE_SECRET_KEY;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.RESEND_API_KEY;
    delete process.env.BREVO_API_KEY;
    _clearMemoryRateLimitsForTest();

    const insertedRows: Record<string, unknown>[] = [];
    vi.doMock("@/lib/supabase/service", () => ({
      getSupabaseServiceClient: () => ({
        from: () => ({
          insert: async (payload: Record<string, unknown>) => {
            insertedRows.push(payload);
            return { error: null };
          },
        }),
      }),
    }));

    const { POST } = await import("@/app/api/applications/route");
    const postJson = async (body: unknown, ip = "198.51.100.50") =>
      POST(
        new Request("http://127.0.0.1:3000/api/applications", {
          method: "POST",
          headers: {
            host: "127.0.0.1:3000",
            origin: "http://127.0.0.1:3000",
            "content-type": "application/json",
            "x-forwarded-for": ip,
          },
          body: JSON.stringify(body),
        })
      );

    // 1) Attaque champ inconnu -> 400
    const badExtra = await postJson(
      buildValidApplicationPayload({ status: "retenue" })
    );
    expect(badExtra.status).toBe(400);

    // 2) Attaque 4 domaines au lieu de 3 -> 400
    const bad4Domains = await postJson(
      buildValidApplicationPayload({
        domains: ["Santé", "Agriculture", "Droit", "Éducation"],
      })
    );
    expect(bad4Domains.status).toBe(400);

    // 3) Attaque texte trop long (> 400 problème / > 300 motivation) -> 400
    const badTooLong = await postJson(
      buildValidApplicationPayload({
        problem_statement: "p".repeat(401),
        motivation: "m".repeat(301),
      })
    );
    expect(badTooLong.status).toBe(400);

    // 4) Candidature minimale bootcamp sans idée (IP distincte pour isoler rate-limit)
    const minRes = await postJson(
      buildValidApplicationPayload({
        participation_mode: "sans_idee",
        problem_statement: "",
      }),
      "198.51.100.51"
    );
    expect(minRes.status).toBe(201);
    expect(insertedRows[0]).toMatchObject({
      university: "ENEAM",
      wants_bootcamp: true,
      wants_fellow: false,
      participation_mode: "sans_idee",
    });

    // 5) Candidature Fellow seule
    const fellowRes = await postJson(
      {
        full_name: "Nadège Fellow",
        email: "fellow@example.bj",
        phone: "+229 01 56 72 22 60",
        faculty: "ENEAM",
        field_of_study: "Statistiques",
        study_level: "Master 1",
        gender: "",
        entry_profile: "fellow",
        wants_bootcamp: false,
        wants_fellow: true,
        fellow: {
          q5_1: "Oui, pleinement",
          q5_2: ["Organisation d'activités et de bootcamps"],
          q5_5: "Entre 2 et 5 heures",
          q5_6: ["Membre de l'équipe d'organisation"],
          q6_3: "Développer une communauté d'innovation étudiante active à l'ENEAM.",
        },
        consent_privacy: true,
        consent_second_edition: false,
        honeypot: "",
        turnstile_token: "",
      },
      "198.51.100.52"
    );
    expect(fellowRes.status).toBe(201);
    expect(insertedRows[1]).toMatchObject({
      university: "ENEAM",
      wants_bootcamp: false,
      wants_fellow: true,
    });

    // 6) Candidature mixte avec payload XSS -> stockée échappée à l'affichage / neutralisée en CSV
    const mixedRes = await postJson(
      buildValidApplicationPayload({
        full_name: "Candidat Mixte <script>alert(1)</script>",
        email: "mixte@example.bj",
        wants_fellow: true,
        problem_statement: "=CMD('calc') Les dossiers médicaux s'égarent.",
      }),
      "198.51.100.53"
    );
    expect(mixedRes.status).toBe(201);
    expect(insertedRows[2]).toMatchObject({
      wants_bootcamp: true,
      wants_fellow: true,
    });

    // 7) Limitation de débit (6e requête de la même IP -> 429 + Retry-After)
    const spamIp = "198.51.100.99";
    for (let i = 0; i < 5; i++) {
      const okRes = await postJson(
        buildValidApplicationPayload({ email: `spam${i}@example.bj` }),
        spamIp
      );
      expect(okRes.status).toBe(201);
    }
    const blocked429 = await postJson(
      buildValidApplicationPayload({ email: "spam6@example.bj" }),
      spamIp
    );
    expect(blocked429.status).toBe(429);
    expect(blocked429.headers.get("Retry-After")).toBeTruthy();

    vi.doUnmock("@/lib/supabase/service");
    vi.unstubAllEnvs();
    process.env.TURNSTILE_SECRET_KEY = savedSecret;
    process.env.UPSTASH_REDIS_REST_URL = savedRedisUrl;
    process.env.UPSTASH_REDIS_REST_TOKEN = savedRedisTok;
    process.env.RESEND_API_KEY = savedResend;
    process.env.BREVO_API_KEY = savedBrevo;
    _clearMemoryRateLimitsForTest();
  });

  it("conserve l'affichage /admin et l'export CSV des anciennes candidatures sans wants_bootcamp/wants_fellow", () => {
    const legacyRow: ApplicationRow = {
      id: "00000000-0000-4000-8000-000000000077",
      created_at: "2026-12-20T10:00:00.000Z",
      updated_at: "2026-12-20T10:00:00.000Z",
      full_name: "Ancien Candidat Pilote",
      gender: "Femme",
      email: "ancien@example.bj",
      phone: "+229 01 56 72 22 57",
      university: "Université d'Abomey-Calavi (UAC)",
      faculty: "ENEAM",
      field_of_study: "Assurances",
      study_level: "Licence 2",
      academic_year: "2026-2027",
      available_all_three_days: true,
      participation_mode: "avec_idee",
      domains: ["Gestion & Finance (gestion d'entreprise, gestion des risques, fintech)"],
      problem_statement: "Ancien problème documenté",
      problem_evidence: "Preuve terrain historique",
      solution_idea: "Ancienne idée de solution",
      skills: "Anciennes compétences texte libre",
      motivation: "Ancienne motivation",
      team_status: "seul",
      team_members_names: "",
      section2_experience: { q2_1: "Oui", q2_2: "Ancien projet détaillé" },
      section3_diagnostic: { q3_1: "Diagnostic historique" },
      section4_vision: { q4_2: "Vision historique" },
      section5_fellows: { q5_1: "Oui, pleinement" },
      section6_ambition: { q6_4: "Motivation historique" },
      skipped_sections: [],
      fellow_willingness: "Oui, pleinement",
      consent_privacy: true,
      consent_second_edition: true,
      consent_at: "2026-12-20T10:00:00.000Z",
      status: "nouvelle",
      admin_tags: [],
      internal_notes: "Note interne historique",
    };

    const dashHtml = renderToStaticMarkup(
      React.createElement(AdminDashboardClient, {
        applications: [legacyRow],
        partnerCount: 1,
      })
    );
    const detailHtml = renderToStaticMarkup(
      React.createElement(CandidateDetailClient, {
        application: legacyRow,
        emailLogs: [],
      })
    );
    const csv = buildApplicationsCsv([legacyRow]);

    expect(dashHtml).toContain("Ancien Candidat Pilote");
    expect(dashHtml).toContain("Bootcamp");
    expect(dashHtml).toContain("Fellow");
    expect(detailHtml).toContain("Preuve terrain historique");
    expect(detailHtml).toContain("Ancienne idée de solution");
    expect(detailHtml).toContain("2026-2027");
    expect(detailHtml).toContain("Ancien projet détaillé");
    expect(csv).toContain("Souhaite bootcamp");
    expect(csv).toContain("Souhaite Fellow");
    expect(csv).toContain("Preuve terrain historique");
    expect(csv).toContain("2026-2027");
  });

  it("normalise les clés Turnstile entourées de guillemets et refuse en production sans clé secrète", async () => {
    const savedSecret = process.env.TURNSTILE_SECRET_KEY;
    const savedPublic = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    try {
      process.env.TURNSTILE_SECRET_KEY = ' "1x0000000000000000000000000000000AA" ';
      expect(getTurnstileSecretKey()).toBe("1x0000000000000000000000000000000AA");

      process.env.TURNSTILE_SECRET_KEY = "votre_cle_secrete_turnstile";
      expect(getTurnstileSecretKey()).toBeNull();

      vi.stubEnv("NODE_ENV", "production");
      const missingInProd = await verifyTurnstileToken("dummy-token", "198.51.100.10");
      expect(missingInProd.success).toBe(false);

      expect(resolveTurnstileSiteKey(" '0x4AAAAAAG7iadtwBZIp1GyJ' ")).toBe(
        "0x4AAAAAAG7iadtwBZIp1GyJ"
      );
      expect(
        getTurnstilePreSubmitError("0x4AAAAAAG7iadtwBZIp1GyJ", "loading", "")
      ).toContain("encore en cours");
      expect(
        getTurnstilePreSubmitError(undefined, "loading", "")
      ).toBeNull();
    } finally {
      vi.unstubAllEnvs();
      process.env.TURNSTILE_SECRET_KEY = savedSecret;
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = savedPublic;
    }
  });

  it("omet remoteip lors de l'appel siteverify et demande un reset en cas de timeout-or-duplicate", async () => {
    const savedSecret = process.env.TURNSTILE_SECRET_KEY;
    const savedFetch = global.fetch;
    process.env.TURNSTILE_SECRET_KEY = "1x0000000000000000000000000000000AA";

    let capturedBody = "";
    global.fetch = vi.fn(async (_url, init) => {
      capturedBody = String(init?.body ?? "");
      return new Response(
        JSON.stringify({ success: false, "error-codes": ["timeout-or-duplicate"] }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    }) as typeof fetch;

    try {
      const res = await verifyTurnstileToken("1.used-token", "203.0.113.42");
      expect(capturedBody).not.toContain("remoteip=");
      expect(capturedBody).toContain("secret=1x0000000000000000000000000000000AA");
      expect(capturedBody).toContain("response=1.used-token");
      expect(res.success).toBe(false);
      expect(res.shouldReset).toBe(true);
      expect(res.errorCodes).toEqual(["timeout-or-duplicate"]);
    } finally {
      global.fetch = savedFetch;
      process.env.TURNSTILE_SECRET_KEY = savedSecret;
    }
  });

  it("autorise challenges.cloudflare.com et *.challenges.cloudflare.com dans la CSP sans unsafe-eval en production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    try {
      const req = new NextRequest("https://campusinnovationgroup.vercel.app/postuler", {
        headers: { "x-forwarded-proto": "https" },
      });
      const res = await proxy(req);
      const csp = res.headers.get("Content-Security-Policy") ?? "";
      expect(csp).toContain("https://challenges.cloudflare.com");
      expect(csp).toContain("https://*.challenges.cloudflare.com");
      expect(csp).not.toContain("'unsafe-eval'");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("normalise les variables Supabase entourées de guillemets et masque les détails DB au client", async () => {
    const savedUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const savedKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const savedSecret = process.env.TURNSTILE_SECRET_KEY;
    const savedRedisUrl = process.env.UPSTASH_REDIS_REST_URL;
    const savedRedisTok = process.env.UPSTASH_REDIS_REST_TOKEN;
    try {
      process.env.NEXT_PUBLIC_SUPABASE_URL = ' "https://example.supabase.co/rest/v1/" ';
      process.env.SUPABASE_SERVICE_ROLE_KEY = " 'sb_secret_test_value' ";
      expect(normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL)).toBe(
        "https://example.supabase.co"
      );
      expect(getSupabaseServiceConfig()).toEqual({
        url: "https://example.supabase.co",
        serviceRoleKey: "sb_secret_test_value",
      });

      vi.resetModules();
      vi.stubEnv("NODE_ENV", "development");
      delete process.env.TURNSTILE_SECRET_KEY;
      delete process.env.UPSTASH_REDIS_REST_URL;
      delete process.env.UPSTASH_REDIS_REST_TOKEN;

      const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      vi.doMock("@/lib/supabase/service", () => ({
        getSupabaseServiceClient: () => ({
          from: () => ({
            insert: async () => ({
              error: {
                code: "PGRST204",
                message: "Could not find the 'wants_bootcamp' column of 'applications' in the schema cache",
              },
            }),
          }),
        }),
      }));

      const { POST } = await import("@/app/api/applications/route");
      const req = new Request("http://127.0.0.1:3000/api/applications", {
        method: "POST",
        headers: {
          host: "127.0.0.1:3000",
          origin: "http://127.0.0.1:3000",
          "content-type": "application/json",
          "x-forwarded-for": "198.51.100.223",
        },
        body: JSON.stringify(buildValidApplicationPayload()),
      });
      const res = await POST(req);
      const json = await res.json();
      expect(res.status).toBe(500);
      expect(json.error).toBe(
        "Une erreur est survenue lors de l'enregistrement de votre candidature. Veuillez réessayer."
      );
      expect(JSON.stringify(json)).not.toContain("PGRST204");
      expect(JSON.stringify(json)).not.toContain("wants_bootcamp");
      expect(errSpy).toHaveBeenCalledWith(
        "[Applications] Échec insertion Supabase:",
        expect.objectContaining({
          code: "PGRST204",
          target: "wants_bootcamp",
        })
      );
      errSpy.mockRestore();
      vi.doUnmock("@/lib/supabase/service");
    } finally {
      vi.unstubAllEnvs();
      process.env.NEXT_PUBLIC_SUPABASE_URL = savedUrl;
      process.env.SUPABASE_SERVICE_ROLE_KEY = savedKey;
      process.env.TURNSTILE_SECRET_KEY = savedSecret;
      process.env.UPSTASH_REDIS_REST_URL = savedRedisUrl;
      process.env.UPSTASH_REDIS_REST_TOKEN = savedRedisTok;
    }
  });
});
