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
  legalStatusNote:
    "Projet d'innovation universitaire en phase pilote (constitution juridique en cours).",
  url: resolveSiteUrl(),
  locale: "fr_BJ",
  language: "fr",
  hero: {
    eyebrow: "ENEAM · UNIVERSITÉ D'ABOMEY-CALAVI · PHASE PILOTE",
    title:
      "Transformer le potentiel universitaire en solutions, en talents et en entreprises.",
    subtitleTemplate:
      "Un bootcamp de 3 jours, {dates}, pour transformer de vrais problèmes en projets concrets, avec des mentors entrepreneurs et des entreprises partenaires.",
  },
  trustBanner:
    "Mené avec l'accord de la Direction de l'ENEAM · Référents académiques : Dr Mebounou Crescent, Dr Chabi Taba Wahabou Kassim",
  governance: {
    pilotSchool: "ENEAM (Université d'Abomey-Calavi)",
    coInitiators: ["Mario Mitchoagan", "Dahlia Adjibi"],
    academicReferents: ["Dr Mebounou Crescent", "Dr Chabi Taba Wahabou Kassim"],
    fellowsCommunityName: "CIG Innovation Fellows",
  },
  dates: {
    /** Fuseau horaire du Bénin (WAT, UTC+01:00) */
    applicationDeadlineISO: "2027-01-20T23:59:59+01:00",
    applicationDeadlineLabel: "20 janvier 2027",
    selectionResultsLabel: "22 janvier 2027",
    participantConfirmationLabel: "25 janvier 2027",
    bootcampStartISO: "2027-01-28T08:30:00+01:00",
    bootcampDatesLabel: "du jeudi 28 au samedi 30 janvier 2027",
    bootcampDatesShortLabel: "du 28 au 30 janvier 2027",
    academicYearDefault: "2026-2027",
  },
  contact: {
    email: "campusinnovationgroup@gmail.com",
    phones: [
      {
        label: "+229 01 56 72 22 57",
        href: "tel:+2290156722257",
        whatsappUrl: "https://wa.me/2290156722257",
      },
      {
        label: "+229 01 61 13 50 08",
        href: "tel:+2290161135008",
        whatsappUrl: "https://wa.me/2290161135008",
      },
    ],
    location: "Cotonou / Abomey-Calavi, Bénin",
    githubUrl: "https://github.com/campusinnovationgroup/campusinnovationgroup",
  },
  prizes: {
    /**
     * Renseigner un montant confirmé (ex: "500 000 FCFA") lorsque validé.
     * Tant que cette valeur est null ou vide, l'interface affiche « à confirmer ».
     */
    cashPrizeAmount: null as string | null,
    items: [
      {
        id: "cash",
        title: "Prix en argent",
        description: "Dotation financière attribuée aux trois meilleurs projets du bootcamp.",
      },
      {
        id: "mentoring",
        title: "Accompagnement et mentorat",
        description:
          "Suivi personnalisé par des entrepreneurs et experts de l'écosystème béninois.",
      },
      {
        id: "incubation",
        title: "Accès à l'incubation et à la 2e édition",
        description:
          "Passerelle vers l'incubation, le développement de MVP et la 2e édition inter-écoles.",
      },
      {
        id: "partner-rewards",
        title: "Lots des entreprises partenaires",
        description:
          "Ressources, appuis techniques ou dotations offerts par les organisations partenaires.",
      },
    ],
  },
  /**
   * Liste des mentors confirmés.
   * Tant qu'elle est vide, le site affiche « Annonce prochaine des mentors » sans inventer de noms.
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
