import { NextResponse } from "next/server";
import { isApplicationClosed, siteConfig } from "@/config/site";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { fullApplicationSchema } from "@/lib/validation";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { checkSubmissionRateLimit } from "@/lib/rate-limit";
import {
  sendAdminNotificationEmail,
  sendApplicationConfirmationEmail,
} from "@/lib/email";
import { getClientIp } from "@/lib/utils";

export async function POST(request: Request) {
  if (isApplicationClosed()) {
    return NextResponse.json(
      {
        ok: false,
        error: "Les candidatures sont closes pour cette session.",
      },
      { status: 403 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Format de requête invalide." },
      { status: 400 }
    );
  }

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

  const parsed = fullApplicationSchema.safeParse(rawBody);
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
      },
      { status: 400 }
    );
  }

  const section2Payload = {
    q2_1: data.section2.q2_1 || "",
    q2_2: data.section2.q2_1 === "Oui" ? data.section2.q2_2 : "",
    q2_3: data.section2.q2_1 === "Oui" ? data.section2.q2_3 : "",
    q2_4: data.section2.q2_1 === "Oui" ? data.section2.q2_4 : "",
    q2_5: data.section2.q2_1 === "Oui" ? data.section2.q2_5 : "",
    q2_6: data.section2.q2_1 === "Oui" ? data.section2.q2_6 : [],
    q2_6_other:
      data.section2.q2_1 === "Oui" && data.section2.q2_6.includes("Autres")
        ? data.section2.q2_6_other
        : "",
    q2_7: data.section2.q2_1 === "Oui" ? data.section2.q2_7 : "",
    q2_8: data.section2.q2_8 || "",
    q2_9: data.section2.q2_8 === "Oui" ? data.section2.q2_9 : "",
  };

  const section3Payload = {
    q3_1: data.section3.q3_1,
    q3_2: data.section3.q3_2,
    q3_3: data.section3.q3_3,
    q3_3_other: data.section3.q3_3.includes("Autres")
      ? data.section3.q3_3_other
      : "",
    q3_4: data.section3.q3_4,
    q3_5: data.section3.q3_5,
    q3_6: data.section3.q3_6,
    q3_7: data.section3.q3_7,
  };

  const section4Payload = {
    q4_1: data.section4.q4_1,
    q4_2: data.section4.q4_2,
    q4_3: data.section4.q4_3,
    q4_4: data.section4.q4_4,
    q4_5: data.section4.q4_5,
  };

  const section5Payload = {
    q5_1: data.section5_6.q5_1,
    q5_2: data.section5_6.q5_2,
    q5_2_other: data.section5_6.q5_2.includes("Autres")
      ? data.section5_6.q5_2_other
      : "",
    q5_3: data.section5_6.q5_3,
    q5_4: data.section5_6.q5_4,
    q5_5: data.section5_6.q5_5,
    q5_6: data.section5_6.q5_6,
    q5_6_other: data.section5_6.q5_6.includes("Autre")
      ? data.section5_6.q5_6_other
      : "",
  };

  const section6Payload = {
    q6_1: data.section5_6.q6_1,
    q6_2: data.section5_6.q6_2,
    q6_3: data.section5_6.q6_3,
    q6_4: data.section5_6.q6_4,
  };

  try {
    const supabase = getSupabaseServiceClient();

    const { error } = await supabase.from("applications").insert({
      full_name: data.full_name,
      gender: data.gender,
      email: data.email,
      phone: data.phone,
      university: data.university,
      faculty: data.faculty,
      field_of_study: data.field_of_study,
      study_level: data.study_level,
      academic_year: data.academic_year,
      available_all_three_days: data.available_all_three_days === "Oui",
      participation_mode: data.participation_mode,
      domains: data.domains,
      problem_statement: data.problem_statement,
      problem_evidence: data.problem_evidence,
      solution_idea: data.solution_idea,
      skills: data.skills,
      motivation: data.motivation,
      team_status: data.team_status,
      team_members_names:
        data.team_status === "en_equipe" ? data.team_members_names : "",
      section2_experience: section2Payload,
      section3_diagnostic: section3Payload,
      section4_vision: section4Payload,
      section5_fellows: section5Payload,
      section6_ambition: section6Payload,
      skipped_sections: data.skipped_sections,
      fellow_willingness: data.section5_6.q5_1 || null,
      consent_privacy: data.consent_privacy,
      consent_second_edition: data.consent_second_edition,
      consent_at: new Date().toISOString(),
    });

    if (error) {
      // Contrainte UNIQUE sur email_normalized : message neutre sans révéler les données existantes
      if (error.code === "23505") {
        return NextResponse.json(
          {
            ok: false,
            error: `Cette candidature ne peut pas être enregistrée à nouveau. Si vous avez déjà soumis votre dossier, il est bien pris en compte. En cas de besoin, contactez ${siteConfig.contact.email}.`,
          },
          { status: 409 }
        );
      }

      console.error("[Applications] Erreur Supabase insert:", error);
      return NextResponse.json(
        {
          ok: false,
          error:
            "Une erreur est survenue lors de l'enregistrement de votre candidature. Veuillez réessayer.",
        },
        { status: 500 }
      );
    }

    await Promise.allSettled([
      sendApplicationConfirmationEmail({
        to: data.email,
        fullName: data.full_name,
      }),
      sendAdminNotificationEmail({
        subject: `Nouvelle candidature CIG — ${data.full_name}`,
        summaryLines: [
          `Nom : ${data.full_name}`,
          `Établissement : ${data.faculty} (${data.university})`,
          `Filière & niveau : ${data.field_of_study} — ${data.study_level}`,
          `Domaines : ${data.domains.join(", ")}`,
        ],
      }),
    ]);

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("[Applications] Exception serveur:", err);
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
