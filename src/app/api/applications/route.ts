import { NextResponse } from "next/server";
import { isApplicationClosed } from "@/config/site";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { shortApplicationSchema } from "@/lib/validation";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { checkSubmissionRateLimit } from "@/lib/rate-limit";
import {
  sendAdminNotificationEmail,
  sendApplicationConfirmationEmail,
} from "@/lib/email";
import {
  DEFAULT_MAX_JSON_BODY_BYTES,
  handleStrictCorsPreflight,
  readJsonBodyWithLimit,
  validateCsrfOrigin,
} from "@/lib/request-security";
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

  if (isApplicationClosed()) {
    return NextResponse.json(
      {
        ok: false,
        error: "Les candidatures sont closes pour cette session.",
      },
      { status: 403 }
    );
  }

  const bodyResult = await readJsonBodyWithLimit(
    request,
    DEFAULT_MAX_JSON_BODY_BYTES
  );
  if (!bodyResult.ok) {
    return NextResponse.json(
      { ok: false, error: bodyResult.error },
      { status: bodyResult.status }
    );
  }
  const rawBody = bodyResult.data;

  if (
    typeof rawBody === "object" &&
    rawBody !== null &&
    "honeypot" in rawBody &&
    typeof (rawBody as { honeypot?: unknown }).honeypot === "string" &&
    (rawBody as { honeypot: string }).honeypot.trim().length > 0
  ) {
    console.warn("[Applications] Soumission bloquée par honeypot.");
    return NextResponse.json(
      { ok: false, error: "La soumission n'a pas pu être validée." },
      { status: 400 }
    );
  }

  const parsed = shortApplicationSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Certains champs sont invalides ou incomplets.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const ip = getClientIp(request);

  const rateLimit = await checkSubmissionRateLimit("application", ip, data.email);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Trop de tentatives ont été détectées. Veuillez patienter avant de réessayer.",
      },
      {
        status: 429,
        headers: rateLimit.retryAfterSeconds
          ? { "Retry-After": String(rateLimit.retryAfterSeconds) }
          : undefined,
      }
    );
  }

  const turnstile = await verifyTurnstileToken(data.turnstile_token, ip);
  if (!turnstile.success) {
    return NextResponse.json(
      {
        ok: false,
        error:
          turnstile.errorMessage ??
          "La vérification de sécurité n'a pas abouti.",
        turnstileReset: Boolean(turnstile.shouldReset),
      },
      { status: 400 }
    );
  }

  const formattedSkills = data.wants_bootcamp
    ? [
        ...data.skills_list.filter((s) => s !== "Autres"),
        ...(data.skills_list.includes("Autres") && data.skills_other.trim()
          ? [`Autres (${data.skills_other.trim()})`]
          : []),
      ].join(", ")
    : "";

  const hasFellowResponses = Boolean(
    data.fellow.q5_1 ||
      data.fellow.q5_2.length > 0 ||
      data.fellow.q5_5 ||
      data.fellow.q5_6.length > 0 ||
      data.fellow.q6_3.trim()
  );

  const section5Payload =
    data.wants_fellow && hasFellowResponses
      ? {
          q5_1: data.fellow.q5_1,
          q5_2: data.fellow.q5_2,
          q5_2_other: data.fellow.q5_2.includes("Autres")
            ? data.fellow.q5_2_other
            : "",
          q5_3: "",
          q5_4: "",
          q5_5: data.fellow.q5_5,
          q5_6: data.fellow.q5_6,
          q5_6_other: data.fellow.q5_6.includes("Autre")
            ? data.fellow.q5_6_other
            : "",
        }
      : {};

  const section6Payload =
    data.wants_fellow && data.fellow.q6_3.trim()
      ? {
          q6_1: "",
          q6_2: "",
          q6_3: data.fellow.q6_3,
          q6_4: "",
        }
      : {};

  try {
    const supabase = getSupabaseServiceClient();

    const { error } = await supabase.from("applications").insert({
      wants_bootcamp: data.wants_bootcamp,
      wants_fellow: data.wants_fellow,
      full_name: data.full_name,
      gender: data.gender || "",
      email: data.email,
      phone: data.phone,
      university: "ENEAM",
      faculty: data.faculty,
      field_of_study: data.field_of_study,
      study_level: data.study_level,
      academic_year: "",
      available_all_three_days: data.wants_bootcamp
        ? data.available_all_three_days === "Oui"
        : null,
      participation_mode: data.wants_bootcamp ? data.participation_mode : null,
      domains: data.wants_bootcamp ? data.domains : [],
      problem_statement: data.wants_bootcamp ? data.problem_statement : "",
      problem_evidence: "",
      solution_idea: "",
      skills: formattedSkills,
      skills_list: data.wants_bootcamp ? data.skills_list : [],
      skills_other:
        data.wants_bootcamp && data.skills_list.includes("Autres")
          ? data.skills_other
          : "",
      motivation: data.wants_bootcamp ? data.motivation : "",
      team_status: data.wants_bootcamp ? data.team_status : "",
      team_members_names:
        data.wants_bootcamp && data.team_status === "en_equipe"
          ? data.team_members_names
          : "",
      section2_experience: {},
      section3_diagnostic: {},
      section4_vision: {},
      section5_fellows: section5Payload,
      section6_ambition: section6Payload,
      skipped_sections: [],
      fellow_willingness: data.wants_fellow
        ? data.fellow.q5_1 || "Souhait exprimé (suite à compléter)"
        : null,
      consent_privacy: data.consent_privacy,
      consent_second_edition: data.consent_second_edition,
      consent_at: new Date().toISOString(),
      consent_version: "2026-12-v2",
    });

    if (error) {
      // Prévention stricte de l'énumération d'e-mails
      if (error.code === "23505") {
        console.info(
          "[Applications] Doublon e-mail ignoré sans divulgation d'existence."
        );
        return NextResponse.json({ ok: true }, { status: 201 });
      }

      const errMsg = typeof error.message === "string" ? error.message : "";
      const constraintMatch = errMsg.match(/constraint\s+"([a-zA-Z0-9_]+)"/);
      const columnMatch =
        errMsg.match(/'([a-zA-Z0-9_]+)'\s+column/) ??
        errMsg.match(/column\s+"([a-zA-Z0-9_]+)"/);
      const safeTarget = constraintMatch?.[1] ?? columnMatch?.[1] ?? null;

      console.error("[Applications] Échec insertion Supabase:", {
        code: error.code ?? "unknown",
        target: safeTarget,
        migrationHint:
          error.code === "PGRST204" ||
          error.code === "42703" ||
          error.code === "23514" ||
          error.code === "23502"
            ? "Vérifier l'exécution de supabase/migrations/20261231_short_form_flags.sql sur le projet Supabase actif."
            : undefined,
      });
      return NextResponse.json(
        {
          ok: false,
          error:
            "Une erreur est survenue lors de l'enregistrement de votre candidature. Veuillez réessayer.",
        },
        { status: 500 }
      );
    }

    const parcoursLabels = [
      data.wants_bootcamp ? "Bootcamp" : null,
      data.wants_fellow ? "CIG Innovation Fellows" : null,
    ]
      .filter(Boolean)
      .join(" + ");

    await Promise.allSettled([
      sendApplicationConfirmationEmail({
        to: data.email,
        fullName: data.full_name,
      }),
      sendAdminNotificationEmail({
        subject: `Nouvelle candidature CIG — ${data.full_name}`,
        summaryLines: [
          `Nom : ${data.full_name}`,
          `Parcours : ${parcoursLabels}`,
          `Établissement : ${data.faculty} (ENEAM)`,
          `Filière & niveau : ${data.field_of_study} — ${data.study_level}`,
          ...(data.wants_bootcamp
            ? [`Domaines : ${data.domains.join(", ")}`]
            : []),
        ],
      }),
    ]);

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    console.error("[Applications] Exception serveur lors de l'enregistrement.");
    return NextResponse.json(
      {
        ok: false,
        error:
          "Service momentanément indisponible. Veuillez réessayer dans quelques instants.",
      },
      { status: 500 }
    );
  }
}
