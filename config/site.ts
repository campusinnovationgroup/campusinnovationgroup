export interface MentorConfig {
  id: string;
  name: string;
  role: string;
  organization?: string;
  photoUrl: string;
}

export interface PartnerConfig {
  id: string;
  name: string;
  logoUrl?: string;
  websiteUrl?: string;
}

function resolveSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    "https://campusinnovationgroup.org";
  const trimmed = raw.trim().replace(/\/+$/, "");
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    return new URL(withProtocol).toString().replace(/\/+$/, "");
  } catch {
    return "https://campusinnovationgroup.org";
  }
}

export const siteConfig = {
  name: "Campus Innovation Group",
  shortName: "CIG",
  initiativeOrigin: "Une initiative d'étudiants béninois",
  footerDescription:
    "Initiative d'étudiants béninois pour l'innovation universitaire.",
  legalStatusNote:
    "Projet d'innovation universitaire en phase pilote (constitution juridique en cours).",
  url: resolveSiteUrl(),
  locale: "fr_BJ",
  language: "fr",
  hero: {
    eyebrow: "ENEAM · PHASE PILOTE",
    title: "Vos idées méritent de devenir des projets.",
    subtitle: "3 jours. De vrais problèmes. Du 25 au 27 février 2027.",
  },
  trustBanner:
    "Avec l'accord de la Direction de l'ENEAM · Référents académiques : Dr Mebounou Crescent · Dr Chabi Taba Wahabou Kassim",
  governance: {
    pilotSchool: "ENEAM (Université d'Abomey-Calavi)",
    academicReferents: ["Dr Mebounou Crescent", "Dr Chabi Taba Wahabou Kassim"],
    fellowsCommunityName: "CIG Innovation Fellows",
  },
  dates: {
    /** Fuseau horaire du Bénin (WAT, UTC+01:00) */
    bootcampStart: "jeudi 25 février 2027",
    bootcampEnd: "samedi 27 février 2027",
    applicationDeadline: "mercredi 17 février 2027, 23 h 59",
    selectionNotice: "vendredi 19 février 2027",
    presenceConfirmation: "lundi 22 février 2027",
    followupDeadline: "lundi 22 février 2027, 23 h 59",
    followupDeadlineISO: "2027-02-22T23:59:59+01:00",
    followupGraceDays: 2,
    followupGraceDeadlineISO: "2027-02-24T23:59:59+01:00",
    countdownTarget: "2027-02-25T08:00:00+01:00",
    applicationDeadlineISO: "2027-02-17T23:59:59+01:00",
    applicationDeadlineLabel: "17 février 2027",
    applicationDeadlineShortLabel: "17 février",
    selectionResultsLabel: "19 février 2027",
    selectionResultsShortLabel: "19 février",
    participantConfirmationLabel: "22 février 2027",
    participantConfirmationShortLabel: "22 février",
    bootcampStartISO: "2027-02-25T08:00:00+01:00",
    bootcampEndISO: "2027-02-27T18:00:00+01:00",
    bootcampDatesLabel: "du jeudi 25 au samedi 27 février 2027",
    bootcampDatesShortLabel: "du 25 au 27 février 2027",
    bootcampDatesCompactLabel: "25–27 février 2027",
    bootcampDaysRangeShortLabel: "25 au 27 février",
    bootcampDatesAbbrLabel: "25–27 févr. 2027",
    academicYearDefault: "2026-2027",
  },
  contact: {
    email: "campusinnovationgroup@gmail.com",
    phones: [
      {
        audienceLabel: "WhatsApp étudiants",
        label: "+229 01 56 72 22 57",
        href: "tel:+2290156722257",
        whatsappUrl: "https://wa.me/2290156722257",
      },
      {
        audienceLabel: "WhatsApp entreprises et partenaires",
        label: "+229 01 61 13 50 08",
        href: "tel:+2290161135008",
        whatsappUrl: "https://wa.me/2290161135008",
      },
    ],
    location: "Cotonou / Abomey-Calavi, Bénin",
    githubUrl: "https://github.com/campusinnovationgroup/campusinnovationgroup",
  },
  /** Récompenses non financières (aucune valeur financière affichée) */
  rewards: [
    {
      id: "mentoring",
      title: "Mentorat personnalisé",
      description: "Suivi concret par des entrepreneurs et praticiens.",
    },
    {
      id: "edition2",
      title: "Accès à la 2e édition",
      description: "Passage vers l'ouverture aux autres écoles.",
    },
    {
      id: "visibility",
      title: "Visibilité auprès des partenaires",
      description: "Mise en avant des lauréats devant les organisations.",
    },
    {
      id: "upcoming",
      title: "Autres récompenses : annoncées prochainement",
      description: "Détails annoncés prochainement.",
    },
  ],
  /**
   * Liste des mentors confirmés.
   * Tant qu'elle est vide, le site affiche une annonce sobre sans inventer de noms.
   */
  mentors: [] as MentorConfig[],
  /**
   * Liste des partenaires officiels confirmés.
   * Tant qu'elle est vide, aucun logo partenaire n'est inventé.
   */
  partners: [] as PartnerConfig[],
} as const;

export function isApplicationClosed(now: Date = new Date()): boolean {
  const deadline = new Date(siteConfig.dates.applicationDeadlineISO);
  if (Number.isNaN(deadline.getTime())) {
    return false;
  }
  return now.getTime() > deadline.getTime();
}
