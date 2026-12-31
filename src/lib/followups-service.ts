import { siteConfig } from "@/config/site";
import { logAdminAudit } from "@/lib/admin-auth";
import { getEmailMode, sendSelectionEmail } from "@/lib/email";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import {
  generateFollowupToken,
  hashFollowupToken,
  isValidFollowupTokenSyntax,
  verifyTokenHashConstantTime,
} from "@/lib/tokens";
import type {
  ApplicationFollowupRow,
  ApplicationRow,
  SelectionEmailLogRow,
} from "@/lib/types";
import { resolveApplicationFlags } from "@/lib/utils";

export function hasCompletedFellowQuestions(
  app: Pick<ApplicationRow, "section5_fellows" | "section6_ambition">
): boolean {
  const s5 = app.section5_fellows ?? {};
  const s6 = app.section6_ambition ?? {};
  return Boolean(
    s5.q5_1 &&
      Array.isArray(s5.q5_2) &&
      s5.q5_2.length > 0 &&
      s5.q5_5 &&
      Array.isArray(s5.q5_6) &&
      s5.q5_6.length > 0 &&
      (s6.q6_3 ?? "").trim().length >= 10
  );
}

export function getFollowupFlags(
  app: Pick<
    ApplicationRow,
    | "wants_bootcamp"
    | "wants_fellow"
    | "fellow_willingness"
    | "section5_fellows"
    | "section6_ambition"
  >
): {
  wantsBootcamp: boolean;
  wantsFellow: boolean;
  requiresPresence: boolean;
  requiresFellow: boolean;
} {
  const { wantsBootcamp, wantsFellow } = resolveApplicationFlags(app);
  const fellowCompleted = hasCompletedFellowQuestions(app);
  return {
    wantsBootcamp,
    wantsFellow,
    requiresPresence: wantsBootcamp,
    requiresFellow: wantsFellow && !fellowCompleted,
  };
}

export function getFollowupExpiresAtIso(): string {
  const configured = new Date(siteConfig.dates.followupGraceDeadlineISO);
  if (Number.isNaN(configured.getTime())) {
    return new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
  }
  return configured.toISOString();
}

export function isFollowupExpired(
  expiresAtIso: string,
  now: Date = new Date()
): boolean {
  const expiry = new Date(expiresAtIso);
  if (Number.isNaN(expiry.getTime())) return true;
  return now.getTime() > expiry.getTime();
}

function buildSuiteUrl(token: string): string {
  const base = siteConfig.url.replace(/\/+$/, "");
  return `${base}/suite/${encodeURIComponent(token)}`;
}

export type RetainOutcome = {
  ok: boolean;
  applicationId: string;
  outcome: "sent" | "failed" | "already_retained" | "not_found" | "error";
  message: string;
  emailMode?: "log" | "live";
  followup?: ApplicationFollowupRow;
  emailLog?: SelectionEmailLogRow;
};

export async function retainApplicationServer(params: {
  applicationId: string;
  adminUserId?: string | null;
  adminEmail: string;
  ipAddress: string;
}): Promise<RetainOutcome> {
  const supabase = getSupabaseServiceClient();

  const { data: appData, error: appErr } = await supabase
    .from("applications")
    .select(
      "id, full_name, email, status, wants_bootcamp, wants_fellow, fellow_willingness"
    )
    .eq("id", params.applicationId)
    .single();

  if (appErr || !appData) {
    return {
      ok: false,
      applicationId: params.applicationId,
      outcome: "not_found",
      message: "Candidature introuvable.",
    };
  }

  const app = appData as Pick<
    ApplicationRow,
    | "id"
    | "full_name"
    | "email"
    | "status"
    | "wants_bootcamp"
    | "wants_fellow"
    | "fellow_willingness"
  >;

  const { data: existingFollowup } = await supabase
    .from("application_followups")
    .select("*")
    .eq("application_id", app.id)
    .maybeSingle();

  const existing = existingFollowup as ApplicationFollowupRow | null;
  if (app.status === "retenue" && existing && existing.token_hash) {
    return {
      ok: false,
      applicationId: app.id,
      outcome: "already_retained",
      message: "Ce candidat est déjà retenu et dispose déjà d'un lien actif.",
      followup: existing,
    };
  }
  if (existing?.completed_at) {
    return {
      ok: false,
      applicationId: app.id,
      outcome: "already_retained",
      message: "La suite du dossier de ce candidat est déjà complétée.",
      followup: existing,
    };
  }

  const { token, tokenHash } = generateFollowupToken();
  const expiresAtIso = getFollowupExpiresAtIso();
  const sentAtIso = new Date().toISOString();
  const previousStatus =
    app.status && app.status !== "retenue" ? app.status : "nouvelle";

  let createdFollowup: ApplicationFollowupRow | null = null;

  if (!existing) {
    const { data: inserted, error: insertErr } = await supabase
      .from("application_followups")
      .insert({
        application_id: app.id,
        token_hash: tokenHash,
        token_expires_at: expiresAtIso,
        sent_at: sentAtIso,
        sent_by: params.adminEmail,
        resend_count: 0,
        previous_status: previousStatus,
      })
      .select("*")
      .single();

    if (insertErr) {
      // Concurrence (double clic ou deux administrateurs simultanés) -> contrainte UNIQUE 23505
      if (insertErr.code === "23505") {
        return {
          ok: false,
          applicationId: app.id,
          outcome: "already_retained",
          message:
            "Sélection déjà enregistrée simultanément par un autre clic ou administrateur.",
        };
      }
      console.error("[Retain] Échec création followup:", insertErr.code ?? "err");
      return {
        ok: false,
        applicationId: app.id,
        outcome: "error",
        message: "Impossible de créer le jeton de suivi.",
      };
    }
    createdFollowup = inserted as ApplicationFollowupRow;
  } else {
    // Re-sélection après une annulation (token_hash IS NULL garantit le verrou atomique)
    const { data: lockedRows, error: lockErr } = await supabase
      .from("application_followups")
      .update({
        token_hash: tokenHash,
        token_expires_at: expiresAtIso,
        sent_at: sentAtIso,
        sent_by: params.adminEmail,
        previous_status: previousStatus,
      })
      .eq("application_id", app.id)
      .is("token_hash", null)
      .is("completed_at", null)
      .select("*");

    if (lockErr || !lockedRows || lockedRows.length === 0) {
      return {
        ok: false,
        applicationId: app.id,
        outcome: "already_retained",
        message:
          "Sélection déjà activée simultanément. Aucun doublon d'e-mail envoyé.",
      };
    }
    createdFollowup = lockedRows[0] as ApplicationFollowupRow;
  }

  const { error: statusErr } = await supabase
    .from("applications")
    .update({ status: "retenue" })
    .eq("id", app.id);

  if (statusErr) {
    console.error("[Retain] Échec mise à jour statut:", statusErr.code ?? "err");
  }

  await logAdminAudit({
    adminUserId: params.adminUserId,
    adminEmail: params.adminEmail,
    action: "retain_application",
    targetType: "application",
    targetId: app.id,
    metadata: { previous_status: previousStatus },
    ipAddress: params.ipAddress,
  });

  const flags = resolveApplicationFlags(app);
  const suiteUrl = buildSuiteUrl(token);
  const sendRes = await sendSelectionEmail({
    to: app.email,
    fullName: app.full_name,
    wantsBootcamp: flags.wantsBootcamp,
    wantsFellow: flags.wantsFellow,
    suiteUrl,
  });

  const { data: logRow } = await supabase
    .from("email_log")
    .insert({
      application_id: app.id,
      type: "selection",
      sent_at: sentAtIso,
      sent_by: params.adminEmail,
      provider_message_id: sendRes.ok ? sendRes.providerMessageId : null,
      statut: sendRes.ok ? "envoye" : "echec",
      erreur: sendRes.ok ? "" : sendRes.errorSafe,
    })
    .select("*")
    .maybeSingle();

  await logAdminAudit({
    adminUserId: params.adminUserId,
    adminEmail: params.adminEmail,
    action: sendRes.ok ? "selection_email_sent" : "selection_email_failed",
    targetType: "followup",
    targetId: createdFollowup.id,
    metadata: {
      application_id: app.id,
      mode: sendRes.ok ? sendRes.mode : getEmailMode(),
      ...(sendRes.ok ? {} : { error: sendRes.errorSafe }),
    },
    ipAddress: params.ipAddress,
  });

  if (!sendRes.ok) {
    // Le statut « retenue » est conservé ; l'administrateur peut cliquer sur « Renvoyer »
    return {
      ok: false,
      applicationId: app.id,
      outcome: "failed",
      message: `Statut « retenue » enregistré, mais l'envoi d'e-mail a échoué (${sendRes.errorSafe}). Utilisez « Renvoyer l'e-mail ».`,
      followup: createdFollowup,
      emailLog: (logRow as SelectionEmailLogRow | null) ?? undefined,
    };
  }

  return {
    ok: true,
    applicationId: app.id,
    outcome: "sent",
    emailMode: sendRes.mode,
    message:
      sendRes.mode === "log"
        ? "Candidat retenu. E-mail tracé en mode log (console serveur)."
        : "Candidat retenu et e-mail envoyé avec succès.",
    followup: createdFollowup,
    emailLog: (logRow as SelectionEmailLogRow | null) ?? undefined,
  };
}

export async function resendSelectionEmailServer(params: {
  applicationId: string;
  adminUserId?: string | null;
  adminEmail: string;
  ipAddress: string;
}): Promise<RetainOutcome> {
  const supabase = getSupabaseServiceClient();

  const [appRes, followupRes] = await Promise.all([
    supabase
      .from("applications")
      .select(
        "id, full_name, email, status, wants_bootcamp, wants_fellow, fellow_willingness"
      )
      .eq("id", params.applicationId)
      .single(),
    supabase
      .from("application_followups")
      .select("*")
      .eq("application_id", params.applicationId)
      .maybeSingle(),
  ]);

  if (appRes.error || !appRes.data) {
    return {
      ok: false,
      applicationId: params.applicationId,
      outcome: "not_found",
      message: "Candidature introuvable.",
    };
  }

  const app = appRes.data as Pick<
    ApplicationRow,
    | "id"
    | "full_name"
    | "email"
    | "status"
    | "wants_bootcamp"
    | "wants_fellow"
    | "fellow_willingness"
  >;
  const existing = followupRes.data as ApplicationFollowupRow | null;

  if (!existing || app.status !== "retenue") {
    return {
      ok: false,
      applicationId: app.id,
      outcome: "error",
      message: "Ce candidat n'est pas en attente de suite.",
    };
  }
  if (existing.completed_at) {
    return {
      ok: false,
      applicationId: app.id,
      outcome: "error",
      message: "La suite du dossier est déjà complétée.",
      followup: existing,
    };
  }
  if (existing.resend_count >= 3) {
    return {
      ok: false,
      applicationId: app.id,
      outcome: "error",
      message: "Limite maximale de 3 renvois atteinte.",
      followup: existing,
    };
  }

  const { token, tokenHash } = generateFollowupToken();
  const expiresAtIso = getFollowupExpiresAtIso();
  const sentAtIso = new Date().toISOString();
  const nextCount = existing.resend_count + 1;

  // Mise à jour atomique : vérifie resend_count actuel et completed_at IS NULL, invalide l'ancien jeton
  const { data: updatedRows, error: updateErr } = await supabase
    .from("application_followups")
    .update({
      token_hash: tokenHash,
      token_expires_at: expiresAtIso,
      sent_at: sentAtIso,
      sent_by: params.adminEmail,
      resend_count: nextCount,
    })
    .eq("application_id", app.id)
    .eq("resend_count", existing.resend_count)
    .is("completed_at", null)
    .select("*");

  if (updateErr || !updatedRows || updatedRows.length === 0) {
    return {
      ok: false,
      applicationId: app.id,
      outcome: "error",
      message: "Renvoi concurrent détecté ou dossier déjà complété.",
    };
  }

  const updatedFollowup = updatedRows[0] as ApplicationFollowupRow;
  const flags = resolveApplicationFlags(app);
  const suiteUrl = buildSuiteUrl(token);

  const sendRes = await sendSelectionEmail({
    to: app.email,
    fullName: app.full_name,
    wantsBootcamp: flags.wantsBootcamp,
    wantsFellow: flags.wantsFellow,
    suiteUrl,
  });

  const { data: logRow } = await supabase
    .from("email_log")
    .insert({
      application_id: app.id,
      type: "selection",
      sent_at: sentAtIso,
      sent_by: params.adminEmail,
      provider_message_id: sendRes.ok ? sendRes.providerMessageId : null,
      statut: sendRes.ok ? "envoye" : "echec",
      erreur: sendRes.ok ? "" : sendRes.errorSafe,
    })
    .select("*")
    .maybeSingle();

  await logAdminAudit({
    adminUserId: params.adminUserId,
    adminEmail: params.adminEmail,
    action: sendRes.ok ? "selection_email_resent" : "selection_email_failed",
    targetType: "followup",
    targetId: updatedFollowup.id,
    metadata: {
      application_id: app.id,
      resend_count: nextCount,
      mode: sendRes.ok ? sendRes.mode : getEmailMode(),
      ...(sendRes.ok ? {} : { error: sendRes.errorSafe }),
    },
    ipAddress: params.ipAddress,
  });

  if (!sendRes.ok) {
    return {
      ok: false,
      applicationId: app.id,
      outcome: "failed",
      message: `Nouveau lien généré, mais l'envoi a échoué (${sendRes.errorSafe}).`,
      followup: updatedFollowup,
      emailLog: (logRow as SelectionEmailLogRow | null) ?? undefined,
    };
  }

  return {
    ok: true,
    applicationId: app.id,
    outcome: "sent",
    emailMode: sendRes.mode,
    message:
      sendRes.mode === "log"
        ? `Renvoi ${nextCount}/3 tracé en mode log. L'ancien lien est invalidé.`
        : `E-mail renvoyé (${nextCount}/3). L'ancien lien est invalidé.`,
    followup: updatedFollowup,
    emailLog: (logRow as SelectionEmailLogRow | null) ?? undefined,
  };
}

export async function cancelSelectionServer(params: {
  applicationId: string;
  adminUserId?: string | null;
  adminEmail: string;
  ipAddress: string;
}): Promise<{
  ok: boolean;
  restoredStatus?: string;
  message: string;
  followup?: ApplicationFollowupRow;
}> {
  const supabase = getSupabaseServiceClient();

  const { data: existingFollowup } = await supabase
    .from("application_followups")
    .select("*")
    .eq("application_id", params.applicationId)
    .maybeSingle();

  const existing = existingFollowup as ApplicationFollowupRow | null;
  const restoredStatus =
    existing?.previous_status && existing.previous_status !== "retenue"
      ? existing.previous_status
      : "nouvelle";

  const { error: appErr } = await supabase
    .from("applications")
    .update({ status: restoredStatus })
    .eq("id", params.applicationId);

  if (appErr) {
    return {
      ok: false,
      message: "Impossible d'annuler la sélection de ce dossier.",
    };
  }

  let updatedFollowup: ApplicationFollowupRow | undefined;
  if (existing) {
    const { data: cleared } = await supabase
      .from("application_followups")
      .update({ token_hash: null })
      .eq("application_id", params.applicationId)
      .select("*")
      .maybeSingle();
    updatedFollowup = (cleared as ApplicationFollowupRow | null) ?? undefined;
  }

  await logAdminAudit({
    adminUserId: params.adminUserId,
    adminEmail: params.adminEmail,
    action: "cancel_selection",
    targetType: "application",
    targetId: params.applicationId,
    metadata: {
      restored_status: restoredStatus,
      followup_id: existing?.id ?? null,
    },
    ipAddress: params.ipAddress,
  });

  return {
    ok: true,
    restoredStatus,
    message:
      "Sélection annulée et lien personnel invalidé. Un e-mail déjà parti ne peut pas être rappelé.",
    followup: updatedFollowup,
  };
}

export async function bulkRetainApplicationsServer(params: {
  applicationIds: string[];
  adminUserId?: string | null;
  adminEmail: string;
  ipAddress: string;
}): Promise<{
  ok: boolean;
  results: Array<{
    applicationId: string;
    fullName: string;
    email: string;
    outcome: RetainOutcome["outcome"];
    message: string;
  }>;
}> {
  const uniqueIds = Array.from(new Set(params.applicationIds)).slice(0, 50);
  const supabase = getSupabaseServiceClient();

  const { data: apps } = await supabase
    .from("applications")
    .select("id, full_name, email")
    .in("id", uniqueIds);

  const metaById = new Map<string, { full_name: string; email: string }>();
  for (const row of apps ?? []) {
    metaById.set(row.id, { full_name: row.full_name, email: row.email });
  }

  const results: Array<{
    applicationId: string;
    fullName: string;
    email: string;
    outcome: RetainOutcome["outcome"];
    message: string;
  }> = [];

  const liveSpacingMs = getEmailMode() === "live" ? 550 : 0;

  for (let i = 0; i < uniqueIds.length; i++) {
    const id = uniqueIds[i];
    const meta = metaById.get(id);
    const res = await retainApplicationServer({
      applicationId: id,
      adminUserId: params.adminUserId,
      adminEmail: params.adminEmail,
      ipAddress: params.ipAddress,
    });

    results.push({
      applicationId: id,
      fullName: meta?.full_name ?? "Inconnu",
      email: meta?.email ?? "",
      outcome: res.outcome,
      message: res.message,
    });

    if (liveSpacingMs > 0 && res.outcome === "sent" && i < uniqueIds.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, liveSpacingMs));
    }
  }

  return { ok: true, results };
}

export async function lookupValidFollowupByToken(token: string): Promise<
  | {
      valid: true;
      application: Pick<
        ApplicationRow,
        | "id"
        | "full_name"
        | "status"
        | "wants_bootcamp"
        | "wants_fellow"
        | "fellow_willingness"
        | "section5_fellows"
        | "section6_ambition"
      >;
      followup: ApplicationFollowupRow;
      flags: ReturnType<typeof getFollowupFlags>;
    }
  | { valid: false }
> {
  if (!isValidFollowupTokenSyntax(token)) {
    return { valid: false };
  }

  const candidateHash = hashFollowupToken(token.trim());
  const supabase = getSupabaseServiceClient();

  const { data: followupData, error: followupErr } = await supabase
    .from("application_followups")
    .select("*")
    .eq("token_hash", candidateHash)
    .maybeSingle();

  if (followupErr || !followupData) {
    return { valid: false };
  }

  const followup = followupData as ApplicationFollowupRow;

  if (
    !verifyTokenHashConstantTime(followup.token_hash, candidateHash) ||
    followup.completed_at !== null ||
    isFollowupExpired(followup.token_expires_at)
  ) {
    return { valid: false };
  }

  const { data: appData, error: appErr } = await supabase
    .from("applications")
    .select(
      "id, full_name, status, wants_bootcamp, wants_fellow, fellow_willingness, section5_fellows, section6_ambition"
    )
    .eq("id", followup.application_id)
    .single();

  if (appErr || !appData || appData.status !== "retenue") {
    return { valid: false };
  }

  const application = appData as Pick<
    ApplicationRow,
    | "id"
    | "full_name"
    | "status"
    | "wants_bootcamp"
    | "wants_fellow"
    | "fellow_willingness"
    | "section5_fellows"
    | "section6_ambition"
  >;

  return {
    valid: true,
    application,
    followup,
    flags: getFollowupFlags(application),
  };
}
