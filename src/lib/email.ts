import { Resend } from "resend";
import { siteConfig } from "@/config/site";

const STRICT_SINGLE_EMAIL_REGEX =
  /^[^\s@<>(),;:"\\[\]\r\n]+@[^\s@<>(),;:"\\[\]\r\n]+\.[^\s@<>(),;:"\\[\]\r\n]{2,}$/;

export class EmailDeliveryConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EmailDeliveryConfigError";
  }
}

export function sanitizeEmailHeaderValue(input: string): string {
  return input
    .replace(/[\r\n\0]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function normalizeSingleRecipientEmail(input: string): string | null {
  const cleaned = sanitizeEmailHeaderValue(input).toLowerCase();
  if (!STRICT_SINGLE_EMAIL_REGEX.test(cleaned)) {
    return null;
  }
  return cleaned;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getSafePublicSiteUrl(): string {
  const url = siteConfig.url;
  if (/localhost|127\.0\.0\.1/i.test(url)) {
    return "https://campusinnovationgroup.org";
  }
  return url;
}

function resolveSenderEmail(rawFrom: string): string {
  const clean = sanitizeEmailHeaderValue(rawFrom);
  if (!clean || clean.includes("votre-domaine.org")) {
    return `${siteConfig.name} <onboarding@resend.dev>`;
  }
  return clean;
}

function parseFromNameAndEmail(formattedFrom: string): {
  name: string;
  email: string;
} {
  const match = /^(.+?)\s*<([^>]+)>$/.exec(formattedFrom.trim());
  if (match) {
    return {
      name: sanitizeEmailHeaderValue(match[1]) || siteConfig.name,
      email: match[2].trim().toLowerCase(),
    };
  }
  return {
    name: siteConfig.name,
    email: formattedFrom.trim().toLowerCase(),
  };
}

function getResendConfig(): { resend: Resend; from: string; isSandbox: boolean } | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  const from = resolveSenderEmail(
    process.env.EMAIL_FROM ?? process.env.RESEND_FROM_EMAIL ?? ""
  );
  const parsed = parseFromNameAndEmail(from);
  const isSandbox = parsed.email === "onboarding@resend.dev";
  return {
    resend: new Resend(apiKey),
    from: `${siteConfig.name} <${parsed.email}>`,
    isSandbox,
  };
}

export function getEmailMode(): "log" | "live" {
  const raw = (process.env.EMAIL_MODE ?? "log").trim().toLowerCase();
  if (raw === "live" && process.env.NODE_ENV === "production") {
    return "live";
  }
  return "log";
}

export function extractFirstName(fullName: string): string {
  const clean = sanitizeEmailHeaderValue(fullName);
  if (!clean) return "Candidat(e)";
  return clean.split(/\s+/)[0] || clean;
}

function getBrevoConfig(): {
  apiKey: string;
  senderName: string;
  senderEmail: string;
} | null {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  if (!apiKey) return null;
  const senderEmail =
    normalizeSingleRecipientEmail(process.env.BREVO_SENDER_EMAIL ?? "") ||
    normalizeSingleRecipientEmail(siteConfig.contact.email) ||
    "campusinnovationgroup@gmail.com";
  return {
    apiKey,
    senderName: siteConfig.name,
    senderEmail,
  };
}

function getResendSandboxMessage(): string {
  return (
    "Envoi vers ce destinataire bloqué par Resend : l'expéditeur actuel (onboarding@resend.dev) est en mode test et limite les envois à votre propre adresse e-mail. Vérifiez un domaine dans Resend et configurez RESEND_FROM_EMAIL (ou ajoutez BREVO_API_KEY)."
  );
}

function isResendDomainRestrictionError(err: {
  message?: string;
  name?: string;
  statusCode?: number | null;
}): boolean {
  const msg = `${err.name ?? ""} ${err.message ?? ""}`.toLowerCase();
  return (
    err.statusCode === 403 ||
    msg.includes("testing emails") ||
    msg.includes("verify a domain") ||
    msg.includes("own email address") ||
    msg.includes("domain is not verified") ||
    msg.includes("validation_error")
  );
}

export function renderEmailShell(params: {
  badge?: string;
  title: string;
  subtitle?: string;
  bodyHtml: string;
}): string {
  const publicUrl = getSafePublicSiteUrl();
  const contactEmail = siteConfig.contact.email;
  const studentWaUrl = siteConfig.contact.phones[0]?.whatsappUrl ?? "";
  const safeTitle = escapeHtml(params.title);
  const safeSubtitle = params.subtitle
    ? escapeHtml(params.subtitle)
    : "ENEAM (Université d'Abomey-Calavi) · Phase pilote";
  const safeBadge = params.badge ? escapeHtml(params.badge) : "";

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>${safeTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#F6F4FA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#2A1650;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F6F4FA;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#FFFFFF;border-radius:16px;border:1px solid #E5DFF0;overflow:hidden;">
          <!-- Filet supérieur violet & or -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#6F42B8 0%,#8257C5 62%,#B8862D 100%);background-color:#6F42B8;font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- En-tête identitaire CIG -->
          <tr>
            <td style="background-color:#2A1650;padding:24px 28px;color:#FFFFFF;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td valign="middle">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="width:34px;height:34px;border-radius:9px;background-color:#6F42B8;border:1px solid #B8862D;text-align:center;vertical-align:middle;font-family:Georgia,'Times New Roman',serif;font-weight:700;font-size:13px;letter-spacing:0.5px;color:#FFFFFF;">
                          CIG
                        </td>
                        <td style="padding-left:11px;vertical-align:middle;">
                          <div style="font-size:13px;font-weight:700;letter-spacing:0.02em;color:#FFFFFF;">Campus Innovation Group</div>
                          <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#E5C178;margin-top:2px;">${safeSubtitle}</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                ${
                  safeBadge
                    ? `<tr><td style="padding-top:16px;"><span style="display:inline-block;padding:4px 11px;border-radius:999px;background-color:rgba(229,193,120,0.16);border:1px solid rgba(229,193,120,0.45);font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#E5C178;">${safeBadge}</span></td></tr>`
                    : ""
                }
                <tr>
                  <td style="padding-top:10px;">
                    <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.28;font-weight:600;color:#FFFFFF;">${safeTitle}</h1>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Corps du message -->
          <tr>
            <td style="padding:28px 28px 22px;font-size:15px;line-height:1.68;color:#2A1650;background-color:#FFFFFF;">
              ${params.bodyHtml}
            </td>
          </tr>

          <!-- Bloc d'assistance sobre -->
          <tr>
            <td style="padding:0 28px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FBF9FE;border:1px solid #E6DDF5;border-radius:12px;">
                <tr>
                  <td style="padding:14px 18px;font-size:13px;line-height:1.55;color:#4F485F;">
                    <strong style="color:#2A1650;">Besoin d'une précision ?</strong><br>
                    Écrivez-nous à <a href="mailto:${escapeHtml(contactEmail)}" style="color:#6F42B8;font-weight:600;text-decoration:underline;">${escapeHtml(contactEmail)}</a>${
                      studentWaUrl
                        ? ` ou via <a href="${escapeHtml(studentWaUrl)}" style="color:#6F42B8;font-weight:600;text-decoration:underline;">WhatsApp étudiants</a>`
                        : ""
                    }.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Pied de message -->
          <tr>
            <td style="background-color:#F6F4FA;padding:18px 28px;border-top:1px solid #E5DFF0;font-size:12px;line-height:1.55;color:#6B6577;">
              <p style="margin:0;font-weight:600;color:#2A1650;">Campus Innovation Group</p>
              <p style="margin:3px 0 0;">${escapeHtml(siteConfig.legalStatusNote)}</p>
              <p style="margin:6px 0 0;">
                <a href="${escapeHtml(publicUrl)}/programme" style="color:#6F42B8;text-decoration:underline;">Programme</a>
                &nbsp;·&nbsp;
                <a href="${escapeHtml(publicUrl)}/faq" style="color:#6F42B8;text-decoration:underline;">FAQ</a>
                &nbsp;·&nbsp;
                <a href="mailto:${escapeHtml(contactEmail)}" style="color:#6F42B8;text-decoration:underline;">Contact</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderApplicationConfirmationEmailHtml(fullName: string): string {
  const safeName = escapeHtml(sanitizeEmailHeaderValue(fullName));
  const publicUrl = getSafePublicSiteUrl();

  const bodyHtml = `
    <p style="margin:0 0 14px;">Bonjour <strong>${safeName}</strong>,</p>
    <p style="margin:0 0 18px;color:#4F485F;">
      Candidature reçue. Si vous êtes retenu(e), vous recevrez un e-mail avec la suite du dossier. Réponse au plus tard le <strong>${escapeHtml(siteConfig.dates.selectionNotice)}</strong>.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px;background-color:#F6F4FA;border:1px solid #E5DFF0;border-left:4px solid #6F42B8;border-radius:12px;">
      <tr>
        <td style="padding:16px 18px;">
          <p style="margin:0 0 10px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#78520E;">
            Calendrier des prochaines étapes
          </p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:14px;line-height:1.5;color:#2A1650;">
            <tr>
              <td style="padding:5px 0;vertical-align:top;width:155px;font-weight:600;color:#6F42B8;">Résultats de sélection</td>
              <td style="padding:5px 0;vertical-align:top;">Au plus tard le <strong>${escapeHtml(siteConfig.dates.selectionNotice)}</strong></td>
            </tr>
            <tr>
              <td style="padding:5px 0;vertical-align:top;border-top:1px solid #E6DDF5;font-weight:600;color:#6F42B8;">Confirmation attendue</td>
              <td style="padding:5px 0;vertical-align:top;border-top:1px solid #E6DDF5;">Avant le <strong>${escapeHtml(siteConfig.dates.presenceConfirmation)}</strong></td>
            </tr>
            <tr>
              <td style="padding:5px 0;vertical-align:top;border-top:1px solid #E6DDF5;font-weight:600;color:#6F42B8;">Bootcamp (gratuit)</td>
              <td style="padding:5px 0;vertical-align:top;border-top:1px solid #E6DDF5;"><strong>${escapeHtml(siteConfig.dates.bootcampDatesLabel)}</strong> à l'ENEAM</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px;">
      <tr>
        <td style="border-radius:10px;background-color:#6F42B8;">
          <a href="${escapeHtml(publicUrl)}/programme" style="display:inline-block;padding:12px 22px;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:10px;">
            Découvrir le programme détaillé
          </a>
        </td>
      </tr>
    </table>

    <p style="margin:0;color:#2A1650;">
      À très bientôt,<br>
      <strong style="color:#6F42B8;">L'équipe Campus Innovation Group</strong>
    </p>
  `;

  return renderEmailShell({
    badge: "Confirmation de candidature",
    title: "Candidature bien enregistrée",
    bodyHtml,
  });
}

export function renderDecisionEmailHtml(params: {
  subject: string;
  bodyText: string;
  decisionStatus?: string | null;
}): string {
  const statusBadges: Record<string, string> = {
    retenue: "Décision · Candidature retenue",
    preselectionnee: "Étape suivante · Présélection",
    liste_attente: "Suivi · Liste d'attente",
    refusee: "Réponse · Phase pilote",
    custom: "Suivi de candidature",
  };
  const badge =
    (params.decisionStatus && statusBadges[params.decisionStatus]) ||
    "Communication officielle";

  const paragraphs = params.bodyText
    .split(/\n{2,}/)
    .map(
      (p) =>
        `<p style="margin:0 0 14px;color:#2A1650;">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`
    )
    .join("");

  return renderEmailShell({
    badge,
    title: sanitizeEmailHeaderValue(params.subject),
    bodyHtml: paragraphs,
  });
}

async function dispatchTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<{ id: string | null; provider: "brevo" | "resend" }> {
  const brevo = getBrevoConfig();
  if (brevo) {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": brevo.apiKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: brevo.senderName, email: brevo.senderEmail },
        to: [{ email: params.to }],
        replyTo: { email: siteConfig.contact.email, name: siteConfig.name },
        subject: params.subject,
        htmlContent: params.html,
        textContent: params.text,
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      console.error("[Email Brevo] Refus HTTP:", response.status, errText.slice(0, 200));
      throw new EmailDeliveryConfigError(
        "L'envoi via Brevo a échoué. Vérifiez BREVO_API_KEY et BREVO_SENDER_EMAIL."
      );
    }

    const json = (await response.json().catch(() => ({}))) as {
      messageId?: string;
    };
    return { id: json.messageId ?? null, provider: "brevo" };
  }

  const resendCfg = getResendConfig();
  if (!resendCfg) {
    throw new EmailDeliveryConfigError(
      "Aucun fournisseur d'e-mails configuré (RESEND_API_KEY ou BREVO_API_KEY)."
    );
  }

  const parsedFrom = parseFromNameAndEmail(resendCfg.from);
  const { data, error } = await resendCfg.resend.emails.send({
    from: `${parsedFrom.name} <${parsedFrom.email}>`,
    to: params.to,
    replyTo: siteConfig.contact.email,
    subject: params.subject,
    html: params.html,
    text: params.text,
  });

  if (error) {
    const errInfo = error as {
      message?: string;
      name?: string;
      statusCode?: number | null;
    };
    console.error(
      "[Email Resend] Échec d'envoi:",
      errInfo.statusCode ?? "unknown",
      errInfo.name ?? "",
      (errInfo.message ?? "").slice(0, 180)
    );
    if (resendCfg.isSandbox || isResendDomainRestrictionError(errInfo)) {
      throw new EmailDeliveryConfigError(getResendSandboxMessage());
    }
    throw new Error("Échec d'envoi via Resend.");
  }

  return { id: data?.id ?? null, provider: "resend" };
}

export async function sendApplicationConfirmationEmail(params: {
  to: string;
  fullName: string;
}): Promise<{ sent: boolean; warning?: string }> {
  if (!getBrevoConfig() && !getResendConfig()) {
    console.info("[Email] Aucune clé d'envoi configurée : confirmation ignorée.");
    return { sent: false };
  }

  const recipient = normalizeSingleRecipientEmail(params.to);
  if (!recipient) {
    console.warn("[Email] Destinataire invalide ignoré.");
    return { sent: false };
  }

  const subject = sanitizeEmailHeaderValue(
    "Candidature reçue — Campus Innovation Group (ENEAM)"
  );
  const html = renderApplicationConfirmationEmailHtml(params.fullName);
  const text = [
    `Bonjour ${sanitizeEmailHeaderValue(params.fullName)},`,
    "",
    `Candidature reçue. Si vous êtes retenu(e), vous recevrez un e-mail avec la suite du dossier. Réponse au plus tard le ${siteConfig.dates.selectionNotice}.`,
    `Confirmation attendue avant le ${siteConfig.dates.presenceConfirmation}.`,
    `Bootcamp (gratuit) : ${siteConfig.dates.bootcampDatesLabel}.`,
    "",
    "L'équipe Campus Innovation Group",
  ].join("\n");

  try {
    await dispatchTransactionalEmail({
      to: recipient,
      subject,
      html,
      text,
    });
    return { sent: true };
  } catch (err) {
    if (err instanceof EmailDeliveryConfigError) {
      console.error("[Email Confirmation]", err.message);
      return { sent: false, warning: err.message };
    }
    console.error("[Email Confirmation] Échec inattendu lors de l'envoi.");
    return { sent: false };
  }
}

export async function sendAdminNotificationEmail(params: {
  subject: string;
  summaryLines: string[];
}): Promise<void> {
  if (!getBrevoConfig() && !getResendConfig()) return;

  const adminEmail = normalizeSingleRecipientEmail(
    process.env.ADMIN_NOTIFICATION_EMAIL ?? ""
  );
  if (!adminEmail) return;

  const safeSubject = sanitizeEmailHeaderValue(params.subject).slice(0, 180);
  const publicUrl = getSafePublicSiteUrl();
  const rows = params.summaryLines
    .map((line) => {
      const idx = line.indexOf(":");
      if (idx > 0) {
        const key = escapeHtml(line.slice(0, idx).trim());
        const val = escapeHtml(line.slice(idx + 1).trim());
        return `<tr>
          <td style="padding:7px 10px 7px 0;vertical-align:top;width:150px;font-weight:600;color:#6F42B8;border-bottom:1px solid #EFEAF7;">${key}</td>
          <td style="padding:7px 0;vertical-align:top;color:#2A1650;border-bottom:1px solid #EFEAF7;">${val}</td>
        </tr>`;
      }
      return `<tr><td colspan="2" style="padding:7px 0;color:#2A1650;border-bottom:1px solid #EFEAF7;">${escapeHtml(line)}</td></tr>`;
    })
    .join("");

  const html = renderEmailShell({
    badge: "Notification interne",
    title: safeSubject,
    bodyHtml: `
      <p style="margin:0 0 14px;color:#4F485F;">Un nouveau dossier vient d'être enregistré dans la base Supabase CIG :</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 18px;background-color:#FBF9FE;border:1px solid #E6DDF5;border-radius:12px;">
        <tr>
          <td style="padding:12px 16px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:14px;line-height:1.5;">
              ${rows}
            </table>
          </td>
        </tr>
      </table>
      <table role="presentation" cellspacing="0" cellpadding="0" border="0">
        <tr>
          <td style="border-radius:10px;background-color:#6F42B8;">
            <a href="${escapeHtml(publicUrl)}/admin" style="display:inline-block;padding:11px 20px;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:10px;">
              Ouvrir l'espace administration
            </a>
          </td>
        </tr>
      </table>
    `,
  });

  try {
    await dispatchTransactionalEmail({
      to: adminEmail,
      subject: safeSubject,
      html,
      text: params.summaryLines.join("\n"),
    });
  } catch (err) {
    console.error(
      "[Email Admin Notification]",
      err instanceof Error ? err.message : "Échec notification."
    );
  }
}

export async function sendDecisionEmail(params: {
  to: string;
  subject: string;
  bodyText: string;
  decisionStatus?: string | null;
}): Promise<{ id: string | null; simulated: boolean }> {
  const recipient = normalizeSingleRecipientEmail(params.to);
  if (!recipient) {
    throw new Error("Adresse e-mail du destinataire invalide.");
  }

  const safeSubject = sanitizeEmailHeaderValue(params.subject);
  if (safeSubject.length < 3) {
    throw new Error("Objet du message invalide.");
  }

  if (!getBrevoConfig() && !getResendConfig()) {
    if (process.env.NODE_ENV === "production") {
      throw new EmailDeliveryConfigError(
        "Aucun fournisseur d'e-mails configuré (RESEND_API_KEY ou BREVO_API_KEY)."
      );
    }
    console.info("[Email DEV] Simulation d'envoi de décision exécutée.");
    return { id: "dev-simulated", simulated: true };
  }

  const html = renderDecisionEmailHtml({
    subject: safeSubject,
    bodyText: params.bodyText,
    decisionStatus: params.decisionStatus,
  });

  const result = await dispatchTransactionalEmail({
    to: recipient,
    subject: safeSubject,
    html,
    text: params.bodyText,
  });

  return { id: result.id, simulated: false };
}

export async function sendPrivacyRequestAdminEmail(params: {
  fullName: string;
  requesterEmail: string;
  requestTypeLabel: string;
  details: string;
}): Promise<void> {
  await sendAdminNotificationEmail({
    subject: `Demande APDP (${params.requestTypeLabel}) — CIG`,
    summaryLines: [
      `Type : ${params.requestTypeLabel}`,
      `Demandeur : ${params.fullName} (${params.requesterEmail})`,
      `Précisions : ${params.details.slice(0, 600)}`,
    ],
  });
}

export function renderSelectionEmailContent(params: {
  fullName: string;
  wantsBootcamp: boolean;
  wantsFellow: boolean;
  suiteUrl: string;
}): { subject: string; html: string; text: string } {
  const firstName = extractFirstName(params.fullName);
  const safeFirstName = escapeHtml(firstName);
  const fellowOnly = !params.wantsBootcamp && params.wantsFellow;
  const safeSuiteUrl = escapeHtml(params.suiteUrl);

  const subject = sanitizeEmailHeaderValue(
    "Votre candidature est retenue · dernière étape"
  );

  const introSentence = fellowOnly
    ? `Bonjour ${firstName}, bonne nouvelle : votre candidature Fellow est retenue.`
    : `Bonjour ${firstName}, bonne nouvelle : votre candidature est retenue.`;

  const stepSentence = fellowOnly
    ? "Dernière étape : complétez votre dossier (environ 6 minutes)."
    : "Dernière étape : confirmez votre présence et complétez votre dossier (environ 6 minutes).";

  const deadlineLine = `À faire avant le ${siteConfig.dates.followupDeadline}.`;
  const bootcampLine = fellowOnly
    ? ""
    : `Bootcamp : ${siteConfig.dates.bootcampDatesLabel}, à l'ENEAM (lieu et horaires communiqués ultérieurement).`;
  const securityLine = `Ce lien est personnel : ne le partagez pas. Une question ? ${siteConfig.contact.email}.`;

  const bodyHtml = `
    <p style="margin:0 0 14px;">Bonjour <strong>${safeFirstName}</strong>,</p>
    <p style="margin:0 0 14px;color:#2A1650;">
      Bonne nouvelle : votre ${fellowOnly ? "candidature Fellow" : "candidature"} est <strong>retenue</strong>.
    </p>
    <p style="margin:0 0 20px;color:#4F485F;">
      ${escapeHtml(stepSentence)}
    </p>

    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px;">
      <tr>
        <td style="border-radius:10px;background-color:#6F42B8;">
          <a href="${safeSuiteUrl}" style="display:inline-block;padding:13px 24px;font-size:15px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:10px;">
            Compléter mon dossier
          </a>
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 18px;background-color:#F6F4FA;border:1px solid #E5DFF0;border-left:4px solid #6F42B8;border-radius:12px;">
      <tr>
        <td style="padding:14px 18px;font-size:14px;line-height:1.55;color:#2A1650;">
          <p style="margin:0 0 6px;"><strong>À faire avant le ${escapeHtml(siteConfig.dates.followupDeadline)}.</strong></p>
          ${
            fellowOnly
              ? ""
              : `<p style="margin:0;color:#4F485F;">Bootcamp : <strong>${escapeHtml(siteConfig.dates.bootcampDatesLabel)}</strong>, à l&apos;ENEAM (lieu et horaires communiqués ultérieurement).</p>`
          }
        </td>
      </tr>
    </table>

    <p style="margin:0 0 14px;font-size:13px;color:#6B6577;">
      Ce lien est personnel : ne le partagez pas. Une question ? <a href="mailto:${escapeHtml(siteConfig.contact.email)}" style="color:#6F42B8;text-decoration:underline;">${escapeHtml(siteConfig.contact.email)}</a>.
    </p>
    <p style="margin:0;color:#2A1650;">
      <strong style="color:#6F42B8;">L&apos;équipe Campus Innovation Group.</strong>
    </p>
  `;

  // Aucun pixel de suivi (<img>) n'est injecté dans l'e-mail HTML
  const html = renderEmailShell({
    badge: "Candidature retenue · suite du dossier",
    title: "Dernière étape avant validation",
    bodyHtml,
  });

  const textLines = [
    introSentence,
    stepSentence,
    "",
    `Compléter mon dossier : ${params.suiteUrl}`,
    deadlineLine,
    ...(bootcampLine ? [bootcampLine] : []),
    "",
    securityLine,
    "L'équipe Campus Innovation Group.",
  ];

  return {
    subject,
    html,
    text: textLines.join("\n"),
  };
}

export async function sendSelectionEmail(params: {
  to: string;
  fullName: string;
  wantsBootcamp: boolean;
  wantsFellow: boolean;
  suiteUrl: string;
}): Promise<
  | {
      ok: true;
      mode: "log" | "live";
      providerMessageId: string | null;
      logPreview: string;
    }
  | {
      ok: false;
      errorSafe: string;
    }
> {
  const recipient = normalizeSingleRecipientEmail(params.to);
  if (!recipient) {
    return {
      ok: false,
      errorSafe: "Adresse destinataire invalide.",
    };
  }

  const content = renderSelectionEmailContent({
    fullName: params.fullName,
    wantsBootcamp: params.wantsBootcamp,
    wantsFellow: params.wantsFellow,
    suiteUrl: params.suiteUrl,
  });

  const emailMode = getEmailMode();
  const configuredFrom =
    sanitizeEmailHeaderValue(
      process.env.EMAIL_FROM ?? process.env.RESEND_FROM_EMAIL ?? ""
    ) || `${siteConfig.name} <noreply@campusinnovationgroup.org>`;

  const logPreview = [
    "=== [EMAIL_MODE=log] E-mail de sélection (aucun envoi réel) ===",
    `Expéditeur : Campus Innovation Group <${parseFromNameAndEmail(configuredFrom).email}>`,
    `Reply-To : ${siteConfig.contact.email}`,
    `Objet : ${content.subject}`,
    `Lien : ${params.suiteUrl}`,
    "--- CORPS TEXTE ---",
    content.text,
    "================================================================",
  ].join("\n");

  if (emailMode === "log") {
    console.info(logPreview);
    return {
      ok: true,
      mode: "log",
      providerMessageId: "email-mode-log",
      logPreview,
    };
  }

  try {
    const resendCfg = getResendConfig();
    if (!resendCfg) {
      return {
        ok: false,
        errorSafe:
          "Fournisseur Resend non configuré (RESEND_API_KEY / EMAIL_FROM manquant).",
      };
    }

    const { data, error } = await resendCfg.resend.emails.send({
      from: resendCfg.from,
      to: recipient,
      replyTo: siteConfig.contact.email,
      subject: content.subject,
      html: content.html,
      text: content.text,
    });

    if (error) {
      const errInfo = error as { statusCode?: number | null; name?: string };
      console.error(
        "[Email Selection Resend] Échec d'envoi:",
        errInfo.statusCode ?? "unknown",
        errInfo.name ?? ""
      );
      if (resendCfg.isSandbox || isResendDomainRestrictionError(errInfo)) {
        return {
          ok: false,
          errorSafe:
            "Domaine d'expédition non vérifié dans Resend (vérifiez EMAIL_FROM et SPF/DKIM).",
        };
      }
      return {
        ok: false,
        errorSafe: "Refus temporaire du service d'expédition d'e-mails.",
      };
    }

    return {
      ok: true,
      mode: "live",
      providerMessageId: data?.id ?? null,
      logPreview: "",
    };
  } catch {
    console.error("[Email Selection] Exception lors de l'envoi.");
    return {
      ok: false,
      errorSafe: "Erreur technique lors de l'envoi de l'e-mail.",
    };
  }
}
