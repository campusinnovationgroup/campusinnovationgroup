import { Resend } from "resend";
import { siteConfig } from "@/config/site";

const STRICT_SINGLE_EMAIL_REGEX =
  /^[^\s@<>(),;:"\\[\]\r\n]+@[^\s@<>(),;:"\\[\]\r\n]+\.[^\s@<>(),;:"\\[\]\r\n]{2,}$/;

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

function getResendClient(): { resend: Resend; from: string } | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  const rawFrom = sanitizeEmailHeaderValue(process.env.RESEND_FROM_EMAIL ?? "");
  const isPlaceholder = rawFrom.includes("votre-domaine.org");
  if (isPlaceholder) {
    console.warn(
      "[Email] RESEND_FROM_EMAIL utilise encore le domaine d'exemple : bascule sur onboarding@resend.dev."
    );
  }
  const from =
    rawFrom && !isPlaceholder
      ? rawFrom
      : `${siteConfig.name} <onboarding@resend.dev>`;
  return { resend: new Resend(apiKey), from };
}

function renderEmailShell(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F6F4FA;font-family:Inter,Arial,sans-serif;color:#2A1650;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#FFFFFF;border-radius:14px;border:1px solid #E5DFF0;overflow:hidden;">
          <tr>
            <td style="background:#2A1650;padding:24px 28px;color:#FFFFFF;">
              <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#D9B368;font-weight:600;">Campus Innovation Group</p>
              <h1 style="margin:8px 0 0;font-size:20px;line-height:1.3;font-family:Georgia,serif;color:#FFFFFF;">${escapeHtml(title)}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;font-size:15px;line-height:1.65;color:#2A1650;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background:#F6F4FA;padding:18px 28px;font-size:12px;line-height:1.5;color:#6B6577;border-top:1px solid #E5DFF0;">
              <p style="margin:0;">${escapeHtml(siteConfig.name)} — ${escapeHtml(siteConfig.governance.pilotSchool)}</p>
              <p style="margin:4px 0 0;">Contact : ${escapeHtml(siteConfig.contact.email)} · ${escapeHtml(siteConfig.url)}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendApplicationConfirmationEmail(params: {
  to: string;
  fullName: string;
}): Promise<void> {
  const client = getResendClient();
  if (!client) {
    console.info("[Email] RESEND_API_KEY non configurée : e-mail de confirmation ignoré.");
    return;
  }

  const recipient = normalizeSingleRecipientEmail(params.to);
  if (!recipient) {
    console.warn("[Email] Destinataire invalide ignoré.");
    return;
  }

  const safeName = escapeHtml(sanitizeEmailHeaderValue(params.fullName));
  const subject = sanitizeEmailHeaderValue(
    "Confirmation de réception — Candidature Campus Innovation Group"
  );
  const bodyHtml = `
    <p>Bonjour ${safeName},</p>
    <p>Nous confirmons la bonne réception de votre candidature pour la phase pilote de <strong>Campus Innovation Group</strong> à l'ENEAM (Université d'Abomey-Calavi).</p>
    <p><strong>Prochaines étapes :</strong></p>
    <ul style="padding-left:20px;margin:12px 0;">
      <li>Réponse de sélection au plus tard le <strong>${escapeHtml(siteConfig.dates.selectionResultsLabel)}</strong>.</li>
      <li>Confirmation de participation avant le <strong>${escapeHtml(siteConfig.dates.participantConfirmationLabel)}</strong>.</li>
      <li>Bootcamp de 3 jours : <strong>${escapeHtml(siteConfig.dates.bootcampDatesLabel)}</strong>.</li>
    </ul>
    <p>Pour toute question, vous pouvez répondre à ce message ou nous écrire à <a href="mailto:${escapeHtml(siteConfig.contact.email)}" style="color:#6F42B8;">${escapeHtml(siteConfig.contact.email)}</a>.</p>
    <p style="margin-top:20px;">À très bientôt,<br><strong>L'équipe Campus Innovation Group</strong></p>
  `;

  try {
    const { error } = await client.resend.emails.send({
      from: client.from,
      to: recipient,
      subject,
      html: renderEmailShell("Candidature enregistrée", bodyHtml),
    });
    if (error) {
      console.error("[Email] Refus Resend confirmation candidature.");
    }
  } catch {
    console.error("[Email] Échec envoi confirmation candidature.");
  }
}

export async function sendPartnerConfirmationEmail(params: {
  to: string;
  contactName: string;
  organizationName: string;
}): Promise<void> {
  const client = getResendClient();
  if (!client) {
    console.info("[Email] RESEND_API_KEY non configurée : e-mail partenaire ignoré.");
    return;
  }

  const recipient = normalizeSingleRecipientEmail(params.to);
  if (!recipient) {
    console.warn("[Email] Destinataire partenaire invalide ignoré.");
    return;
  }

  const subject = sanitizeEmailHeaderValue(
    "Demande de partenariat reçue — Campus Innovation Group"
  );
  const bodyHtml = `
    <p>Bonjour ${escapeHtml(sanitizeEmailHeaderValue(params.contactName))},</p>
    <p>Nous vous remercions pour l'intérêt porté par <strong>${escapeHtml(sanitizeEmailHeaderValue(params.organizationName))}</strong> à l'initiative <strong>Campus Innovation Group</strong>.</p>
    <p>Votre proposition de partenariat a bien été transmise à notre équipe coordinatrice. Nous vous recontacterons prochainement afin d'échanger sur les modalités de collaboration.</p>
    <p style="margin-top:20px;">Cordialement,<br><strong>L'équipe Campus Innovation Group</strong></p>
  `;

  try {
    const { error } = await client.resend.emails.send({
      from: client.from,
      to: recipient,
      subject,
      html: renderEmailShell("Proposition de partenariat reçue", bodyHtml),
    });
    if (error) {
      console.error("[Email] Refus Resend confirmation partenaire.");
    }
  } catch {
    console.error("[Email] Échec envoi confirmation partenaire.");
  }
}

export async function sendAdminNotificationEmail(params: {
  subject: string;
  summaryLines: string[];
}): Promise<void> {
  const client = getResendClient();
  const adminEmail = normalizeSingleRecipientEmail(
    process.env.ADMIN_NOTIFICATION_EMAIL ?? ""
  );
  if (!client || !adminEmail) return;

  const safeSubject = sanitizeEmailHeaderValue(params.subject).slice(0, 180);
  const listItems = params.summaryLines
    .map((line) => `<li>${escapeHtml(line)}</li>`)
    .join("");

  try {
    const { error } = await client.resend.emails.send({
      from: client.from,
      to: adminEmail,
      subject: safeSubject,
      html: renderEmailShell(
        safeSubject,
        `<p>Une nouvelle soumission vient d'être enregistrée sur la plateforme CIG :</p><ul style="padding-left:20px;">${listItems}</ul><p>Consultez l'espace <a href="${escapeHtml(siteConfig.url)}/admin" style="color:#6F42B8;">/admin</a> pour voir le dossier complet.</p>`
      ),
    });
    if (error) {
      console.error("[Email] Refus Resend notification interne.");
    }
  } catch {
    console.error("[Email] Échec notification interne.");
  }
}

export async function sendDecisionEmail(params: {
  to: string;
  subject: string;
  bodyText: string;
}): Promise<{ id: string | null; simulated: boolean }> {
  const recipient = normalizeSingleRecipientEmail(params.to);
  if (!recipient) {
    throw new Error("Adresse e-mail du destinataire invalide.");
  }

  const safeSubject = sanitizeEmailHeaderValue(params.subject);
  if (safeSubject.length < 3) {
    throw new Error("Objet du message invalide.");
  }

  const client = getResendClient();
  if (!client) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "RESEND_API_KEY manquante pour envoyer un e-mail de décision."
      );
    }
    console.info("[Email DEV] Simulation d'envoi de décision exécutée.");
    return { id: "dev-simulated", simulated: true };
  }

  const paragraphs = params.bodyText
    .split(/\n{2,}/)
    .map(
      (p) =>
        `<p style="margin:0 0 14px;">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`
    )
    .join("");

  const { data, error } = await client.resend.emails.send({
    from: client.from,
    to: recipient,
    subject: safeSubject,
    html: renderEmailShell(safeSubject, paragraphs),
  });

  if (error) {
    throw new Error("Échec d'envoi via Resend.");
  }

  return { id: data?.id ?? null, simulated: false };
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
