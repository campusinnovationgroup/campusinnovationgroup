import { NextResponse } from "next/server";
import { logAdminAudit } from "@/lib/admin-auth";
import { lookupValidFollowupByToken } from "@/lib/followups-service";
import { checkSubmissionRateLimit } from "@/lib/rate-limit";
import {
  DEFAULT_MAX_JSON_BODY_BYTES,
  handleStrictCorsPreflight,
  readJsonBodyWithLimit,
  validateCsrfOrigin,
} from "@/lib/request-security";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { maskSecretToken } from "@/lib/tokens";
import { verifyTurnstileToken } from "@/lib/turnstile";
import type { FollowupAnswers } from "@/lib/types";
import { getClientIp } from "@/lib/utils";
import { buildFollowupSubmissionSchema } from "@/lib/validation";

const GENERIC_TOKEN_ERROR = "Lien invalide ou expiré. Écrivez-nous.";

function suiteJson(
  body: unknown,
  init: ResponseInit = {}
): NextResponse {
  const res = NextResponse.json(body, init);
  res.headers.set("Referrer-Policy", "no-referrer");
  res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export function OPTIONS(request: Request) {
  return handleStrictCorsPreflight(request);
}

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const csrf = validateCsrfOrigin(request);
  if (!csrf.ok) {
    return suiteJson({ ok: false, error: csrf.error }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rateLimit = await checkSubmissionRateLimit("suite_submit", ip, ip);
  if (!rateLimit.allowed) {
    return suiteJson(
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

  const { token } = await context.params;
  const bodyResult = await readJsonBodyWithLimit(
    request,
    DEFAULT_MAX_JSON_BODY_BYTES
  );
  if (!bodyResult.ok) {
    return suiteJson(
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
    return suiteJson(
      { ok: false, error: "La soumission n'a pas pu être validée." },
      { status: 400 }
    );
  }

  const lookup = await lookupValidFollowupByToken(token);
  if (!lookup.valid) {
    console.warn("[Suite POST] Jeton refusé :", maskSecretToken(token));
    return suiteJson({ ok: false, error: GENERIC_TOKEN_ERROR }, { status: 400 });
  }

  const strictSchema = buildFollowupSubmissionSchema({
    requiresPresence: lookup.flags.requiresPresence,
    requiresFellow: lookup.flags.requiresFellow,
  });

  const parsed = strictSchema.safeParse(rawBody);
  if (!parsed.success) {
    return suiteJson(
      {
        ok: false,
        error: "Certains champs sont invalides ou incomplets.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const validData = parsed.data as {
    presence?: {
      confirm_attendance: "Oui" | "Non";
      withdrawal_reason: string;
      special_needs: string;
    };
    parcours?: {
      q2_1: "Oui" | "Non" | "";
      q2_2: string;
      q2_5: string;
      q2_6: string[];
      q2_6_other: string;
    };
    regard?: {
      q3_3: string[];
      q3_3_other: string;
      q4_3: string[];
      q3_change: string;
    };
    fellow?: {
      q5_1: string;
      q5_2: string[];
      q5_2_other: string;
      q5_5: string;
      q5_6: string[];
      q5_6_other: string;
      q6_3: string;
    };
    turnstile_token: string;
  };

  const turnstile = await verifyTurnstileToken(validData.turnstile_token, ip);
  if (!turnstile.success) {
    return suiteJson(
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

  const cleanAnswers: FollowupAnswers = {};
  let withdrawn = false;

  if (lookup.flags.requiresPresence && validData.presence) {
    withdrawn = validData.presence.confirm_attendance === "Non";
    cleanAnswers.presence = {
      confirm_attendance: validData.presence.confirm_attendance,
      withdrawal_reason: withdrawn ? validData.presence.withdrawal_reason : "",
      special_needs: validData.presence.special_needs,
    };
  }

  if (validData.parcours) {
    const isYes = validData.parcours.q2_1 === "Oui";
    const diffs = isYes ? validData.parcours.q2_6 : [];
    cleanAnswers.parcours = {
      q2_1: validData.parcours.q2_1,
      q2_2: isYes ? validData.parcours.q2_2 : "",
      q2_5: isYes ? validData.parcours.q2_5 : "",
      q2_6: diffs,
      q2_6_other:
        isYes && diffs.includes("Autres") ? validData.parcours.q2_6_other : "",
    };
  }

  if (validData.regard) {
    cleanAnswers.regard = {
      q3_3: validData.regard.q3_3,
      q3_3_other: validData.regard.q3_3.includes("Autres")
        ? validData.regard.q3_3_other
        : "",
      q4_3: validData.regard.q4_3,
      q3_change: validData.regard.q3_change,
    };
  }

  if (lookup.flags.requiresFellow && validData.fellow) {
    cleanAnswers.fellow = {
      q5_1: validData.fellow.q5_1,
      q5_2: validData.fellow.q5_2,
      q5_2_other: validData.fellow.q5_2.includes("Autres")
        ? validData.fellow.q5_2_other
        : "",
      q5_5: validData.fellow.q5_5,
      q5_6: validData.fellow.q5_6,
      q5_6_other: validData.fellow.q5_6.includes("Autre")
        ? validData.fellow.q5_6_other
        : "",
      q6_3: validData.fellow.q6_3,
    };
  }

  try {
    const supabase = getSupabaseServiceClient();
    const nowIso = new Date().toISOString();

    // Verrou atomique sur jeton actif : invalide immédiatement le lien après soumission
    const { data: lockedRows, error: updateErr } = await supabase
      .from("application_followups")
      .update({
        completed_at: nowIso,
        withdrawn,
        answers: cleanAnswers,
        token_hash: null,
      })
      .eq("id", lookup.followup.id)
      .eq("token_hash", lookup.followup.token_hash ?? "")
      .is("completed_at", null)
      .select("id");

    if (updateErr || !lockedRows || lockedRows.length === 0) {
      return suiteJson(
        { ok: false, error: GENERIC_TOKEN_ERROR },
        { status: 400 }
      );
    }

    await logAdminAudit({
      adminEmail: "candidat",
      action: "followup_received",
      targetType: "followup",
      targetId: lookup.followup.id,
      metadata: {
        application_id: lookup.application.id,
        withdrawn,
      },
      ipAddress: ip,
    });

    return suiteJson({ ok: true, withdrawn }, { status: 200 });
  } catch {
    console.error("[Suite POST] Erreur serveur lors de l'enregistrement.");
    return suiteJson(
      {
        ok: false,
        error:
          "Service momentanément indisponible. Veuillez réessayer dans quelques instants.",
      },
      { status: 500 }
    );
  }
}
