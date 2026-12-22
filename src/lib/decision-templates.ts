import { siteConfig } from "@/config/site";
import type { ApplicationStatus } from "@/lib/form-options";

export interface DecisionTemplate {
  key: string;
  label: string;
  subject: string;
  body: string;
}

export function getDecisionTemplate(
  status: ApplicationStatus | "custom",
  candidateName: string
): DecisionTemplate {
  const firstName = candidateName.trim().split(/\s+/)[0] || candidateName;

  switch (status) {
    case "retenue":
      return {
        key: "retenue",
        label: "Candidature retenue",
        subject: "Félicitations — Sélection au Bootcamp Campus Innovation Group",
        body: `Bonjour ${firstName},\n\nNous avons le plaisir de vous informer que votre candidature a été retenue pour participer au bootcamp de la phase pilote de Campus Innovation Group à l'ENEAM (Université d'Abomey-Calavi), qui se tiendra ${siteConfig.dates.bootcampDatesLabel}.\n\nMerci de bien vouloir confirmer votre présence effective avant le ${siteConfig.dates.participantConfirmationLabel} en répondant à ce message ou par WhatsApp au ${siteConfig.contact.phones[0]?.label ?? ""}.\n\nLes informations pratiques (horaires, salle, charte du participant) vous seront transmises dès confirmation.\n\nFélicitations et à très bientôt,\nL'équipe Campus Innovation Group`,
      };
    case "preselectionnee":
      return {
        key: "preselectionnee",
        label: "Candidature présélectionnée",
        subject: "Présélection — Candidature Campus Innovation Group",
        body: `Bonjour ${firstName},\n\nVotre candidature a retenu l'attention du comité d'évaluation de Campus Innovation Group.\n\nNous souhaitons échanger brièvement avec vous avant la décision finale prévue au plus tard le ${siteConfig.dates.selectionResultsLabel}. Merci de nous indiquer vos disponibilités dans les 48 heures en réponse à cet e-mail.\n\nCordialement,\nL'équipe Campus Innovation Group`,
      };
    case "liste_attente":
      return {
        key: "liste_attente",
        label: "Liste d'attente",
        subject: "Suite de votre candidature — Campus Innovation Group",
        body: `Bonjour ${firstName},\n\nNous vous remercions sincèrement pour l'intérêt porté à Campus Innovation Group et la qualité des éléments transmis dans votre dossier.\n\nCompte tenu du nombre limité de places pour cette phase pilote à l'ENEAM, votre candidature est actuellement placée sur liste d'attente. En cas de désistement avant le ${siteConfig.dates.participantConfirmationLabel}, nous vous contacterons en priorité.\n\nPar ailleurs, votre profil reste pris en compte pour nos activités communautaires et les prochaines éditions.\n\nBien cordialement,\nL'équipe Campus Innovation Group`,
      };
    case "refusee":
      return {
        key: "refusee",
        label: "Candidature non retenue",
        subject: "Réponse à votre candidature — Campus Innovation Group",
        body: `Bonjour ${firstName},\n\nNous vous remercions d'avoir pris le temps de candidater à la phase pilote de Campus Innovation Group.\n\nAprès étude attentive de l'ensemble des dossiers reçus, nous ne pouvons malheureusement pas retenir votre candidature pour cette session du bootcamp, le nombre de places étant strictement limité.\n\nNous vous encourageons vivement à continuer de développer vos initiatives et à rester attentif(ve) à la 2e édition ainsi qu'aux activités ouvertes de la communauté CIG.\n\nAvec tous nos encouragements,\nL'équipe Campus Innovation Group`,
      };
    default:
      return {
        key: "custom",
        label: "Message personnalisé",
        subject: "Campus Innovation Group — Suivi de votre candidature",
        body: `Bonjour ${firstName},\n\nNous revenons vers vous concernant votre candidature à Campus Innovation Group.\n\n[Rédigez votre message ici]\n\nCordialement,\nL'équipe Campus Innovation Group`,
      };
  }
}
