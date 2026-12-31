import fs from "fs";
import path from "path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { buildApplicationsCsv } from "@/lib/csv";
import {
  getEmailMode,
  renderSelectionEmailContent,
} from "@/lib/email";
import {
  _clearMemoryRateLimitsForTest,
} from "@/lib/rate-limit";
import {
  generateFollowupToken,
  hashFollowupToken,
  maskSecretToken,
  verifyTokenHashConstantTime,
} from "@/lib/tokens";
import type {
  ApplicationFollowupRow,
  ApplicationRow,
  SelectionEmailLogRow,
} from "@/lib/types";
import {
  adminBulkRetainSchema,
  buildFollowupSubmissionSchema,
} from "@/lib/validation";
import { CandidateDetailClient } from "@/components/admin/CandidateDetailClient";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/admin/candidats/00000000-0000-4000-8000-000000000001",
}));

/**
 * Base de données fictive en mémoire pour tester tout le cycle Étape B
 * sans jamais toucher ni lire aucune candidature réelle en production.
 */
function createMockDb(initialApps: ApplicationRow[]) {
  const apps = new Map<string, ApplicationRow>(
    initialApps.map((a) => [a.id, { ...a }])
  );
  const followupsByAppId = new Map<string, ApplicationFollowupRow>();
  const emailLogs: SelectionEmailLogRow[] = [];
  const auditLogs: Array<Record<string, unknown>> = [];

  const serviceClient = {
    from(table: string) {
      if (table === "applications") {
        let targetId: string | null = null;
        let inIds: string[] | null = null;
        let updatePatch: Partial<ApplicationRow> | null = null;

        const api = {
          select() {
            return api;
          },
          update(patch: Partial<ApplicationRow>) {
            updatePatch = patch;
            return api;
          },
          eq(col: string, val: string) {
            if (col === "id") targetId = val;
            return api;
          },
          in(col: string, vals: string[]) {
            if (col === "id") inIds = vals;
            return api;
          },
          async single() {
            if (updatePatch && targetId) {
              const row = apps.get(targetId);
              if (!row) return { data: null, error: { code: "PGRST116" } };
              const next = { ...row, ...updatePatch, updated_at: new Date().toISOString() };
              apps.set(targetId, next);
              return { data: next, error: null };
            }
            const row = targetId ? apps.get(targetId) ?? null : null;
            return row
              ? { data: row, error: null }
              : { data: null, error: { code: "PGRST116" } };
          },
          then(resolve: (res: unknown) => void) {
            if (updatePatch && targetId) {
              const row = apps.get(targetId);
              if (!row) return resolve({ error: { code: "PGRST116" } });
              apps.set(targetId, { ...row, ...updatePatch });
              return resolve({ error: null });
            }
            if (inIds) {
              const rows = inIds
                .map((id) => apps.get(id))
                .filter(Boolean);
              return resolve({ data: rows, error: null });
            }
            return resolve({ data: Array.from(apps.values()), error: null });
          },
        };
        return api;
      }

      if (table === "application_followups") {
        let filterAppId: string | null = null;
        let filterId: string | null = null;
        let filterTokenHash: string | null = null;
        let requireNullToken = false;
        let requireNullCompleted = false;
        let filterResendCount: number | null = null;
        let insertPayload: Partial<ApplicationFollowupRow> | null = null;
        let updatePayload: Partial<ApplicationFollowupRow> | null = null;

        const matchRow = (f: ApplicationFollowupRow): boolean => {
          if (filterAppId && f.application_id !== filterAppId) return false;
          if (filterId && f.id !== filterId) return false;
          if (filterTokenHash && f.token_hash !== filterTokenHash) return false;
          if (requireNullToken && f.token_hash !== null) return false;
          if (requireNullCompleted && f.completed_at !== null) return false;
          if (
            filterResendCount !== null &&
            f.resend_count !== filterResendCount
          )
            return false;
          return true;
        };

        const exec = async (mode: "single" | "maybeSingle" | "many") => {
          if (insertPayload) {
            const appId = insertPayload.application_id!;
            if (followupsByAppId.has(appId)) {
              return {
                data: null,
                error: { code: "23505", message: "duplicate key value violates unique constraint" },
              };
            }
            const created: ApplicationFollowupRow = {
              id: `fu-${followupsByAppId.size + 1}`,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              application_id: appId,
              token_hash: insertPayload.token_hash ?? null,
              token_expires_at: insertPayload.token_expires_at!,
              sent_at: insertPayload.sent_at ?? new Date().toISOString(),
              sent_by: insertPayload.sent_by!,
              resend_count: insertPayload.resend_count ?? 0,
              opened_at: null,
              completed_at: null,
              answers: insertPayload.answers ?? {},
              withdrawn: false,
              previous_status: insertPayload.previous_status ?? "nouvelle",
            };
            followupsByAppId.set(appId, created);
            return { data: mode === "many" ? [created] : created, error: null };
          }

          if (updatePayload) {
            const updated: ApplicationFollowupRow[] = [];
            for (const [k, row] of followupsByAppId.entries()) {
              if (matchRow(row)) {
                const next = {
                  ...row,
                  ...updatePayload,
                  updated_at: new Date().toISOString(),
                };
                followupsByAppId.set(k, next);
                updated.push(next);
              }
            }
            if (mode === "maybeSingle") {
              return { data: updated[0] ?? null, error: null };
            }
            if (mode === "single") {
              return updated[0]
                ? { data: updated[0], error: null }
                : { data: null, error: { code: "PGRST116" } };
            }
            return { data: updated, error: null };
          }

          const matched = Array.from(followupsByAppId.values()).filter(matchRow);
          if (mode === "maybeSingle") {
            return { data: matched[0] ?? null, error: null };
          }
          if (mode === "single") {
            return matched[0]
              ? { data: matched[0], error: null }
              : { data: null, error: { code: "PGRST116" } };
          }
          return { data: matched, error: null };
        };

        const api = {
          select() {
            return api;
          },
          insert(payload: Partial<ApplicationFollowupRow>) {
            insertPayload = payload;
            return api;
          },
          update(payload: Partial<ApplicationFollowupRow>) {
            updatePayload = payload;
            return api;
          },
          eq(col: string, val: unknown) {
            if (col === "application_id") filterAppId = String(val);
            if (col === "id") filterId = String(val);
            if (col === "token_hash") filterTokenHash = String(val);
            if (col === "resend_count") filterResendCount = Number(val);
            return api;
          },
          is(col: string, val: unknown) {
            if (col === "token_hash" && val === null) requireNullToken = true;
            if (col === "completed_at" && val === null)
              requireNullCompleted = true;
            return api;
          },
          single: () => exec("single"),
          maybeSingle: () => exec("maybeSingle"),
          then(resolve: (res: unknown) => void) {
            void exec("many").then(resolve);
          },
        };
        return api;
      }

      if (table === "email_log") {
        let insertPayload: Partial<SelectionEmailLogRow> | null = null;
        const api = {
          insert(payload: Partial<SelectionEmailLogRow>) {
            insertPayload = payload;
            return api;
          },
          select() {
            return api;
          },
          async maybeSingle() {
            const created: SelectionEmailLogRow = {
              id: `eml-${emailLogs.length + 1}`,
              created_at: new Date().toISOString(),
              application_id: insertPayload?.application_id ?? "",
              type: "selection",
              sent_at: insertPayload?.sent_at ?? new Date().toISOString(),
              sent_by: insertPayload?.sent_by ?? "",
              provider_message_id: insertPayload?.provider_message_id ?? null,
              statut: insertPayload?.statut ?? "envoye",
              erreur: insertPayload?.erreur ?? "",
            };
            emailLogs.unshift(created);
            return { data: created, error: null };
          },
        };
        return api;
      }

      if (table === "admin_audit_logs") {
        return {
          insert: async (payload: Record<string, unknown>) => {
            auditLogs.push(payload);
            return { error: null };
          },
        };
      }

      throw new Error(`Unexpected table mock: ${table}`);
    },
  };

  return { apps, followupsByAppId, emailLogs, auditLogs, serviceClient };
}

function makeFictiveCandidate(
  overrides: Partial<ApplicationRow> = {}
): ApplicationRow {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    created_at: "2026-12-30T10:00:00.000Z",
    updated_at: "2026-12-30T10:00:00.000Z",
    wants_bootcamp: true,
    wants_fellow: false,
    full_name: "Koffi Fictif Tester",
    gender: "",
    email: "koffi.fictif@example.bj",
    phone: "+229 01 56 72 22 99",
    university: "ENEAM",
    faculty: "ENEAM",
    field_of_study: "Statistiques",
    study_level: "Licence 3",
    academic_year: "",
    available_all_three_days: true,
    participation_mode: "avec_idee",
    domains: ["Santé"],
    problem_statement: "Suivi des dossiers en clinique.",
    problem_evidence: "",
    solution_idea: "",
    skills: "Analyse de données & statistiques",
    skills_list: ["Analyse de données & statistiques"],
    skills_other: "",
    motivation: "Valider le prototype sur le terrain.",
    team_status: "seul",
    team_members_names: "",
    section2_experience: {},
    section3_diagnostic: {},
    section4_vision: {},
    section5_fellows: {},
    section6_ambition: {},
    skipped_sections: [],
    fellow_willingness: null,
    consent_privacy: true,
    consent_second_edition: false,
    consent_at: "2026-12-30T10:00:00.000Z",
    status: "nouvelle",
    admin_tags: [],
    internal_notes: "",
    ...overrides,
  };
}

describe("Étape B — Jetons, EMAIL_MODE=log, sécurité /admin et /suite/[token]", () => {
  it("génère des jetons 32 octets base64url, stocke uniquement le hash SHA-256 et compare en temps constant", () => {
    const { token, tokenHash } = generateFollowupToken();
    expect(token.length).toBeGreaterThanOrEqual(43);
    expect(tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(hashFollowupToken(token)).toBe(tokenHash);
    expect(verifyTokenHashConstantTime(tokenHash, hashFollowupToken(token))).toBe(true);
    expect(verifyTokenHashConstantTime(tokenHash, "0".repeat(64))).toBe(false);
    expect(maskSecretToken(token)).toMatch(/^.{4}…\[masqué\]$/);
    expect(maskSecretToken(token)).not.toContain(token.slice(5));
  });

  it("génère les e-mails de sélection (Bootcamp et Fellow seul) avec bonnes dates, sans pixel de suivi, argent ni fondateur", () => {
    delete process.env.EMAIL_MODE;
    expect(getEmailMode()).toBe("log");

    process.env.EMAIL_MODE = "live";
    // NODE_ENV=test donc même avec EMAIL_MODE=live, getEmailMode() reste "log" hors production
    expect(getEmailMode()).toBe("log");

    const bootcampEmail = renderSelectionEmailContent({
      fullName: "Koffi Fictif",
      wantsBootcamp: true,
      wantsFellow: false,
      suiteUrl: "https://campusinnovationgroup.org/suite/abc123",
    });
    expect(bootcampEmail.subject).toBe("Votre candidature est retenue · dernière étape");
    expect(bootcampEmail.text).toContain("Bonjour Koffi, bonne nouvelle : votre candidature est retenue.");
    expect(bootcampEmail.text).toContain("confirmez votre présence et complétez votre dossier");
    expect(bootcampEmail.text).toContain("lundi 22 février 2027, 23 h 59");
    expect(bootcampEmail.text).toContain("du jeudi 25 au samedi 27 février 2027");
    expect(bootcampEmail.html).not.toContain("<img");
    expect(bootcampEmail.html + bootcampEmail.text).not.toMatch(
      /\b(Mario|Mitchoagan|Dahlia|Adjibi|FCFA|XOF|argent|montant|bourse|dotation|PNIUD|PIIU|CIG Ventures)\b/i
    );

    const fellowOnlyEmail = renderSelectionEmailContent({
      fullName: "Nadège Fellow",
      wantsBootcamp: false,
      wantsFellow: true,
      suiteUrl: "https://campusinnovationgroup.org/suite/xyz789",
    });
    expect(fellowOnlyEmail.text).toContain("votre candidature Fellow est retenue.");
    expect(fellowOnlyEmail.text).not.toContain("confirmez votre présence");
    expect(fellowOnlyEmail.text).not.toContain("Bootcamp : du jeudi");
  });

  it("refuse « Retenir », « Renvoyer » et « Annuler » côté serveur sans MFA (aal2), hors liste blanche ou sans Origin", async () => {
    vi.resetModules();

    // Cas 1 : utilisateur authentifié SANS MFA (aal1)
    vi.doMock("next/headers", () => ({
      headers: async () =>
        new Headers({
          host: "127.0.0.1:3000",
          origin: "http://127.0.0.1:3000",
        }),
    }));
    vi.doMock("next/cache", () => ({ revalidatePath: vi.fn() }));
    vi.doMock("@/lib/supabase/server", () => ({
      getSupabaseServerAuthClient: async () => ({
        auth: {
          getUser: async () => ({
            data: {
              user: {
                id: "u1",
                email: "campusinnovationgroup@gmail.com",
                last_sign_in_at: new Date().toISOString(),
              },
            },
            error: null,
          }),
          mfa: {
            getAuthenticatorAssuranceLevel: async () => ({
              data: { currentLevel: "aal1" },
            }),
          },
        },
      }),
    }));

    process.env.ADMIN_EMAIL_ALLOWLIST = "campusinnovationgroup@gmail.com";
    const {
      retainApplicationAction,
      resendSelectionEmailAction,
      cancelSelectionAction,
      bulkRetainApplicationsAction,
    } = await import("@/app/admin/actions");

    const r1 = await retainApplicationAction({
      applicationId: "00000000-0000-4000-8000-000000000001",
    });
    expect(r1.ok).toBe(false);
    expect(r1.message).toMatch(/MFA/i);

    const r2 = await resendSelectionEmailAction({
      applicationId: "00000000-0000-4000-8000-000000000001",
    });
    expect(r2.ok).toBe(false);

    const r3 = await cancelSelectionAction({
      applicationId: "00000000-0000-4000-8000-000000000001",
    });
    expect(r3.ok).toBe(false);

    // Cas 2 : utilisateur HORS liste blanche (même avec aal2)
    vi.resetModules();
    vi.doMock("next/headers", () => ({
      headers: async () =>
        new Headers({
          host: "127.0.0.1:3000",
          origin: "http://127.0.0.1:3000",
        }),
    }));
    vi.doMock("next/cache", () => ({ revalidatePath: vi.fn() }));
    vi.doMock("@/lib/supabase/server", () => ({
      getSupabaseServerAuthClient: async () => ({
        auth: {
          getUser: async () => ({
            data: {
              user: {
                id: "u2",
                email: "intrus@example.com",
                last_sign_in_at: new Date().toISOString(),
              },
            },
            error: null,
          }),
          mfa: {
            getAuthenticatorAssuranceLevel: async () => ({
              data: { currentLevel: "aal2" },
            }),
          },
        },
      }),
    }));

    const actionsNonAllow = await import("@/app/admin/actions");
    const rNonAllow = await actionsNonAllow.retainApplicationAction({
      applicationId: "00000000-0000-4000-8000-000000000001",
    });
    expect(rNonAllow.ok).toBe(false);
    expect(rNonAllow.message).toMatch(/refusé/i);

    // Cas 3 : Origin cross-site / manquant sur bulk
    vi.resetModules();
    vi.doMock("next/headers", () => ({
      headers: async () =>
        new Headers({
          host: "campusinnovationgroup.org",
          origin: "https://evil.example",
        }),
    }));
    vi.doMock("next/cache", () => ({ revalidatePath: vi.fn() }));
    const actionsBadOrigin = await import("@/app/admin/actions");
    const rBadOrigin = await actionsBadOrigin.bulkRetainApplicationsAction({
      applicationIds: ["00000000-0000-4000-8000-000000000001"],
    });
    expect(rBadOrigin.ok).toBe(false);

    vi.doUnmock("next/headers");
    vi.doUnmock("next/cache");
    vi.doUnmock("@/lib/supabase/server");
    void bulkRetainApplicationsAction;
  });

  it("empêche tout double envoi (double clic / 2 admins simultanés), invalide l'ancien lien au renvoi (3 max), gère l'annulation et exécute le parcours complet", async () => {
    vi.resetModules();
    const candidateA = makeFictiveCandidate({
      id: "00000000-0000-4000-8000-000000000001",
      full_name: "Koffi Fictif",
      email: "koffi@example.bj",
      status: "preselectionnee",
      wants_bootcamp: true,
      wants_fellow: true,
    });
    const candidateB = makeFictiveCandidate({
      id: "00000000-0000-4000-8000-000000000002",
      full_name: "Amina Fictive",
      email: "amina@example.bj",
      wants_bootcamp: false,
      wants_fellow: true,
    });

    const db = createMockDb([candidateA, candidateB]);
    process.env.EMAIL_MODE = "log";
    delete process.env.TURNSTILE_SECRET_KEY;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    _clearMemoryRateLimitsForTest();

    const capturedConsole: string[] = [];
    const infoSpy = vi
      .spyOn(console, "info")
      .mockImplementation((...args: unknown[]) => {
        capturedConsole.push(args.map(String).join(" "));
      });

    vi.doMock("@/lib/supabase/service", () => ({
      getSupabaseServiceClient: () => db.serviceClient,
    }));

    const {
      retainApplicationServer,
      resendSelectionEmailServer,
      cancelSelectionServer,
      lookupValidFollowupByToken,
      bulkRetainApplicationsServer,
    } = await import("@/lib/followups-service");
    const { POST: postSuite } = await import("@/app/api/suite/[token]/route");

    // 1. Double clic / 2 admins simultanés -> 1 seul e-mail généré
    const [res1, res2] = await Promise.all([
      retainApplicationServer({
        applicationId: candidateA.id,
        adminUserId: "adm-1",
        adminEmail: "admin1@cig.org",
        ipAddress: "127.0.0.1",
      }),
      retainApplicationServer({
        applicationId: candidateA.id,
        adminUserId: "adm-2",
        adminEmail: "admin2@cig.org",
        ipAddress: "127.0.0.1",
      }),
    ]);

    const successes = [res1, res2].filter((r) => r.ok);
    const conflicts = [res1, res2].filter((r) => !r.ok);
    expect(successes).toHaveLength(1);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].outcome).toBe("already_retained");
    expect(db.emailLogs).toHaveLength(1);
    expect(db.apps.get(candidateA.id)?.status).toBe("retenue");

    const logEntry1 = capturedConsole.find((l) => l.includes("/suite/"));
    expect(logEntry1).toBeTruthy();
    const firstTokenMatch = /\/suite\/([A-Za-z0-9_-]+)/.exec(logEntry1!);
    expect(firstTokenMatch).not.toBeNull();
    const firstToken = firstTokenMatch![1];

    // 2. Renvoi (invalide immédiatement le 1er lien, plafond 3 renvois)
    const resend1 = await resendSelectionEmailServer({
      applicationId: candidateA.id,
      adminUserId: "adm-1",
      adminEmail: "admin1@cig.org",
      ipAddress: "127.0.0.1",
    });
    expect(resend1.ok).toBe(true);
    expect((await lookupValidFollowupByToken(firstToken)).valid).toBe(false);

    const latestLog = capturedConsole.filter((l) => l.includes("/suite/")).at(-1)!;
    const secondToken = /\/suite\/([A-Za-z0-9_-]+)/.exec(latestLog)![1];
    expect(secondToken).not.toBe(firstToken);
    expect((await lookupValidFollowupByToken(secondToken)).valid).toBe(true);

    // Renvois 2 et 3 autorisés, 4e bloqué
    expect(
      (
        await resendSelectionEmailServer({
          applicationId: candidateA.id,
          adminEmail: "admin1@cig.org",
          ipAddress: "127.0.0.1",
        })
      ).ok
    ).toBe(true);
    expect(
      (
        await resendSelectionEmailServer({
          applicationId: candidateA.id,
          adminEmail: "admin1@cig.org",
          ipAddress: "127.0.0.1",
        })
      ).ok
    ).toBe(true);
    const fourthResend = await resendSelectionEmailServer({
      applicationId: candidateA.id,
      adminEmail: "admin1@cig.org",
      ipAddress: "127.0.0.1",
    });
    expect(fourthResend.ok).toBe(false);
    expect(fourthResend.message).toMatch(/3 renvois/i);

    const validTokenAfter3Resends = /\/suite\/([A-Za-z0-9_-]+)/.exec(
      capturedConsole.filter((l) => l.includes("/suite/")).at(-1)!
    )![1];

    // 3. Annulation -> rétablit le statut précédent ("preselectionnee") et invalide le lien, puis re-retenue possible
    const cancelRes = await cancelSelectionServer({
      applicationId: candidateA.id,
      adminEmail: "admin1@cig.org",
      ipAddress: "127.0.0.1",
    });
    expect(cancelRes.ok).toBe(true);
    expect(db.apps.get(candidateA.id)?.status).toBe("preselectionnee");
    expect((await lookupValidFollowupByToken(validTokenAfter3Resends)).valid).toBe(false);

    const retainAfterCancel = await retainApplicationServer({
      applicationId: candidateA.id,
      adminEmail: "admin1@cig.org",
      ipAddress: "127.0.0.1",
    });
    expect(retainAfterCancel.ok).toBe(true);
    const activeToken = /\/suite\/([A-Za-z0-9_-]+)/.exec(
      capturedConsole.filter((l) => l.includes("/suite/")).at(-1)!
    )![1];

    // 4. Attaques sur POST /api/suite/[token]
    const postToSuite = (tok: string, body: unknown, ip = "198.51.100.71") =>
      postSuite(
        new Request(`http://127.0.0.1:3000/api/suite/${tok}`, {
          method: "POST",
          headers: {
            host: "127.0.0.1:3000",
            origin: "http://127.0.0.1:3000",
            "content-type": "application/json",
            "x-forwarded-for": ip,
          },
          body: JSON.stringify(body),
        }),
        { params: Promise.resolve({ token: tok }) }
      );

    // 4a. Jeton inventé -> 400 générique
    const resInvented = await postToSuite(
      "invented_token_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      {}
    );
    expect(resInvented.status).toBe(400);
    expect((await resInvented.json()).error).toBe(
      "Lien invalide ou expiré. Écrivez-nous."
    );

    // 4b. Champ inconnu (.strict()) ou écriture sur une autre candidature -> 400
    const resInjected = await postToSuite(
      activeToken,
      {
        presence: { confirm_attendance: "Oui", withdrawal_reason: "", special_needs: "" },
        application_id: candidateB.id,
        fellow: {
          q5_1: "Oui, pleinement",
          q5_2: ["Organisation d'activités et de bootcamps"],
          q5_5: "Entre 2 et 5 heures",
          q5_6: ["Membre de l'équipe d'organisation"],
          q6_3: "Tester l'injection cross-candidate.",
        },
        honeypot: "",
        turnstile_token: "",
      },
      "198.51.100.72"
    );
    expect(resInjected.status).toBe(400);
    expect(db.followupsByAppId.has(candidateB.id)).toBe(false);

    // 4c. 4 cases cochées au lieu de 3 sur q2_6 / q3_3 / q4_3 -> 400
    const resTooManyChecks = await postToSuite(
      activeToken,
      {
        presence: { confirm_attendance: "Oui", withdrawal_reason: "", special_needs: "" },
        parcours: {
          q2_1: "Oui",
          q2_2: "Projet",
          q2_5: "Simple idée",
          q2_6: [
            "Manque de financement",
            "Manque d'accompagnement technique",
            "Manque de mentors ou d'experts",
            "Autres",
          ],
          q2_6_other: "",
        },
        regard: { q3_3: [], q3_3_other: "", q4_3: [], q3_change: "" },
        fellow: {
          q5_1: "Oui, pleinement",
          q5_2: ["Organisation d'activités et de bootcamps"],
          q5_5: "Entre 2 et 5 heures",
          q5_6: ["Membre de l'équipe d'organisation"],
          q6_3: "Créer des ponts concrets avec les entreprises.",
        },
        honeypot: "",
        turnstile_token: "",
      },
      "198.51.100.73"
    );
    expect(resTooManyChecks.status).toBe(400);

    // 5. Soumission valide de la suite du dossier -> succès + invalidation immédiate du jeton
    const validSubmit = await postToSuite(
      activeToken,
      {
        presence: {
          confirm_attendance: "Oui",
          withdrawal_reason: "",
          special_needs: "Aucun besoin particulier",
        },
        parcours: {
          q2_1: "Oui",
          q2_2: "Prototype d'outil de tri médical à Abomey-Calavi.",
          q2_5: "Prototype réalisé",
          q2_6: ["Manque de mentors ou d'experts"],
          q2_6_other: "",
        },
        regard: {
          q3_3: ["Faible connexion entre les universités et les entreprises"],
          q3_3_other: "",
          q4_3: ["Accompagnement des étudiants dans le développement de leurs projets"],
          q3_change: "Plus d'ateliers pratiques en entreprise dès la Licence.",
        },
        fellow: {
          q5_1: "Oui, pleinement",
          q5_2: ["Organisation d'activités et de bootcamps"],
          q5_2_other: "",
          q5_5: "Entre 2 et 5 heures",
          q5_6: ["Membre de l'équipe d'organisation"],
          q5_6_other: "",
          q6_3: "Structurer des groupes de travail inter-filières à l'ENEAM.",
        },
        honeypot: "",
        turnstile_token: "",
      },
      "198.51.100.74"
    );
    expect(validSubmit.status).toBe(200);
    expect(validSubmit.headers.get("Referrer-Policy")).toBe("no-referrer");
    expect(validSubmit.headers.get("X-Robots-Tag")).toContain("noindex");

    // 5b. Réutilisation du jeton après envoi -> refusé !
    const reusedSubmit = await postToSuite(
      activeToken,
      {
        presence: { confirm_attendance: "Oui", withdrawal_reason: "", special_needs: "" },
        honeypot: "",
        turnstile_token: "",
      },
      "198.51.100.75"
    );
    expect(reusedSubmit.status).toBe(400);

    // 5c. Jeton expiré -> refusé !
    await bulkRetainApplicationsServer({
      applicationIds: [candidateB.id],
      adminEmail: "admin1@cig.org",
      ipAddress: "127.0.0.1",
    });
    const tokenB = /\/suite\/([A-Za-z0-9_-]+)/.exec(
      capturedConsole.filter((l) => l.includes("/suite/")).at(-1)!
    )![1];
    const fuB = db.followupsByAppId.get(candidateB.id)!;
    fuB.token_expires_at = "2025-01-01T00:00:00.000Z";
    const expiredRes = await postToSuite(
      tokenB,
      { parcours: {}, regard: {}, fellow: {} },
      "198.51.100.76"
    );
    expect(expiredRes.status).toBe(400);
    expect((await expiredRes.json()).error).toBe(
      "Lien invalide ou expiré. Écrivez-nous."
    );

    // 5d. Limitation de débit (6e tentative depuis la même IP -> 429 + Retry-After)
    for (let i = 0; i < 5; i++) {
      await postToSuite("invented_token_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx", {}, "198.51.100.88");
    }
    const rlBlocked = await postToSuite(
      "invented_token_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      {},
      "198.51.100.88"
    );
    expect(rlBlocked.status).toBe(429);
    expect(rlBlocked.headers.get("Retry-After")).toBeTruthy();

    // 6. Vérification affichage fiche /admin + export CSV complet
    const savedApp = db.apps.get(candidateA.id)!;
    const savedFu = db.followupsByAppId.get(candidateA.id)!;
    const detailHtml = renderToStaticMarkup(
      React.createElement(CandidateDetailClient, {
        application: savedApp,
        emailLogs: [],
        followup: savedFu,
        selectionEmailLogs: db.emailLogs.filter(
          (l) => l.application_id === candidateA.id
        ),
        applicationsClosed: true,
      })
    );
    expect(detailHtml).toContain("Suite du dossier");
    expect(detailHtml).toContain("Prototype réalisé");
    expect(detailHtml).toContain("Plus d&#x27;ateliers pratiques");

    const csvMap = new Map([[candidateA.id, savedFu]]);
    const csv = buildApplicationsCsv([savedApp], csvMap);
    expect(csv).toContain("Statut suite");
    expect(csv).toContain("Suite reçue");
    expect(csv).toContain("Prototype réalisé");
    expect(csv).toContain("Structurer des groupes de travail");

    infoSpy.mockRestore();
    vi.doUnmock("@/lib/supabase/service");
  });

  it("plafonne la sélection groupée à 50 candidats et impose des schémas distincts selon les drapeaux", () => {
    const fiftyOneIds = Array.from({ length: 51 }, (_, i) => {
      const n = String(i + 1).padStart(4, "0");
      return `00000000-0000-4000-8000-00000000${n}`;
    });
    expect(
      adminBulkRetainSchema.safeParse({ applicationIds: fiftyOneIds }).success
    ).toBe(false);
    expect(
      adminBulkRetainSchema.safeParse({ applicationIds: fiftyOneIds.slice(0, 50) })
        .success
    ).toBe(true);

    // Schéma Bootcamp seul : refuse un bloc "fellow" injecté
    const bootcampSchema = buildFollowupSubmissionSchema({
      requiresPresence: true,
      requiresFellow: false,
    });
    expect(
      bootcampSchema.safeParse({
        presence: { confirm_attendance: "Oui", withdrawal_reason: "", special_needs: "" },
        fellow: { q5_1: "Oui, pleinement" },
      }).success
    ).toBe(false);

    // Schéma Fellow seul : refuse un bloc "presence" injecté
    const fellowSchema = buildFollowupSubmissionSchema({
      requiresPresence: false,
      requiresFellow: true,
    });
    expect(
      fellowSchema.safeParse({
        presence: { confirm_attendance: "Oui" },
        fellow: {
          q5_1: "Oui, pleinement",
          q5_2: ["Organisation d'activités et de bootcamps"],
          q5_5: "Entre 2 et 5 heures",
          q5_6: ["Membre de l'équipe d'organisation"],
          q6_3: "Agir pour la relève universitaire.",
        },
      }).success
    ).toBe(false);
  });

  it("active RLS strict et révoque PUBLIC/anon/authenticated sur les nouvelles tables dans les migrations SQL", () => {
    const sql = fs.readFileSync(
      path.resolve("supabase/migrations/20261231_step_b_followups.sql"),
      "utf8"
    );
    expect(sql).toContain("ALTER TABLE public.application_followups ENABLE ROW LEVEL SECURITY;");
    expect(sql).toContain("ALTER TABLE public.email_log ENABLE ROW LEVEL SECURITY;");
    expect(sql).toContain("REVOKE ALL ON public.application_followups FROM PUBLIC, anon, authenticated;");
    expect(sql).toContain("REVOKE ALL ON public.email_log FROM PUBLIC, anon, authenticated;");
    expect(sql).not.toContain("USING (true)");
  });
});
