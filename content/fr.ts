import { siteConfig } from "@/config/site";

export type ContentIconKey =
  | "compass"
  | "hammer"
  | "flask"
  | "check"
  | "rocket"
  | "trending"
  | "briefcase"
  | "heart"
  | "sprout"
  | "landmark"
  | "graduation"
  | "scale"
  | "leaf"
  | "layers"
  | "users"
  | "calendar"
  | "sparkles"
  | "handshake"
  | "gift"
  | "userCheck"
  | "target"
  | "award"
  | "arrowLR"
  | "building";

export interface CondenseItem {
  id: string;
  short: string;
  detail: string;
  icon: ContentIconKey;
}

export const homeContent = {
  hero: {
    eyebrow: "ENEAM · PHASE PILOTE",
    title: "Vos idées méritent de devenir des projets.",
    subtitle: "3 jours. Vrais problèmes. Mentors. 28–30 janvier 2027.",
    primaryCta: "Postuler",
    secondaryCta: "Découvrir le programme",
  },
  trust: {
    summary: `Accord Direction ENEAM · Gratuit · Jusqu'au ${siteConfig.dates.applicationDeadlineShortLabel}`,
    referentsLine: `Référents académiques : ${siteConfig.governance.academicReferents.join(" · ")}`,
  },
  problemApproach: {
    eyebrow: "Constats & programme",
    strongPhrase:
      "Des talents d'un côté, des problèmes réels de l'autre : il manque le chemin pour les réaliser.",
    summaryLine:
      "Pilote d'un semestre à l'ENEAM, puis ouvert aux autres écoles : du terrain jusqu'au lancement.",
    countValue: 6,
    countLabel: "étapes",
    closingLine: "Un problème réel d'abord. Pas un concours d'idées.",
    stages: [
      {
        id: "explorer",
        short: "Explorer",
        detail: "Comprendre le vrai problème.",
        icon: "compass" as ContentIconKey,
      },
      {
        id: "construire",
        short: "Construire",
        detail: "Former l'équipe, créer une solution.",
        icon: "hammer" as ContentIconKey,
      },
      {
        id: "tester",
        short: "Tester",
        detail: "Confronter à de vrais utilisateurs.",
        icon: "flask" as ContentIconKey,
      },
      {
        id: "valider",
        short: "Valider",
        detail: "Décider sur des preuves.",
        icon: "check" as ContentIconKey,
      },
      {
        id: "deployer",
        short: "Déployer",
        detail: "Passer sur le terrain.",
        icon: "rocket" as ContentIconKey,
      },
      {
        id: "lancer",
        short: "Lancer",
        detail: "Créer l'entreprise si potentiel confirmé.",
        icon: "trending" as ContentIconKey,
      },
    ],
  },
  bootcamp: {
    eyebrow: "Le bootcamp",
    countValue: 3,
    title: "3 jours pour passer à l'action.",
    subtitle: "28–30 janvier 2027 · ENEAM · Gratuit.",
    drawerTrigger: "En savoir plus",
    drawerTitle: "Programme du bootcamp (28–30 janvier 2027)",
    drawerIntro:
      "Phase pilote menée à l'ENEAM (Université d'Abomey-Calavi), une initiative d'étudiants béninois avec l'accord de la Direction.",
    days: [
      {
        id: "jeudi",
        tabLabel: "Jeudi",
        title: "Comprendre",
        icon: "compass" as ContentIconKey,
        bullets: [
          "Choisir un vrai problème",
          "Former l'équipe",
          "Écouter des entrepreneurs",
        ],
        drawerDetail:
          "Cadrage des problématiques réelles avec les mentors, équipes mixtes et analyse du problème.",
      },
      {
        id: "vendredi",
        tabLabel: "Vendredi",
        title: "Construire",
        icon: "hammer" as ContentIconKey,
        bullets: [
          "Concevoir la solution",
          "Tester auprès d'utilisateurs",
          "Être coaché par des mentors",
        ],
        drawerDetail:
          "Conception rapide, maquettage et tests utilisateurs accompagnés par des praticiens.",
      },
      {
        id: "samedi",
        tabLabel: "Samedi",
        title: "Convaincre",
        icon: "trending" as ContentIconKey,
        bullets: [
          "Préparer le pitch",
          "Passer devant le jury",
          "Découvrir les projets lauréats",
        ],
        drawerDetail:
          "Présentation d'un projet présentable devant le jury et sélection des trois lauréats.",
      },
    ],
    rewardsCount: 3,
    rewardsTitle: "3 projets mis à l'honneur",
    rewardsNote: "Autres récompenses annoncées prochainement.",
    rewards: [
      {
        id: "mentoring",
        short: "Mentorat",
        detail: "Suivi concret par des entrepreneurs béninois.",
        icon: "userCheck" as ContentIconKey,
      },
      {
        id: "edition2",
        short: "2e édition",
        detail: "Accès direct à l'ouverture inter-écoles.",
        icon: "rocket" as ContentIconKey,
      },
      {
        id: "visibility",
        short: "Partenaires",
        detail: "Visibilité directe auprès des organisations.",
        icon: "building" as ContentIconKey,
      },
      {
        id: "network",
        short: "Accompagnement",
        detail: "Mise en réseau et suivi terrain post-bootcamp.",
        icon: "award" as ContentIconKey,
      },
    ] satisfies CondenseItem[],
  },
  domains: {
    eyebrow: "Domaines",
    title: "Tous les domaines. Un critère : un vrai problème.",
    subtitle: "Pas besoin de coder.",
    items: [
      {
        id: "finance",
        short: "Gestion et finance",
        detail: "Gestion d'entreprise et risques financiers.",
        icon: "briefcase" as ContentIconKey,
      },
      {
        id: "sante",
        short: "Santé",
        detail: "Accès aux soins et prévention.",
        icon: "heart" as ContentIconKey,
      },
      {
        id: "agriculture",
        short: "Agriculture",
        detail: "Production et transformation rurale locale.",
        icon: "sprout" as ContentIconKey,
      },
      {
        id: "admin",
        short: "Administration",
        detail: "Services aux usagers et gestion.",
        icon: "landmark" as ContentIconKey,
      },
      {
        id: "education",
        short: "Éducation",
        detail: "Insertion, pédagogie et apprentissage.",
        icon: "graduation" as ContentIconKey,
      },
      {
        id: "droit",
        short: "Droit",
        detail: "Conformité et accès à l'information juridique.",
        icon: "scale" as ContentIconKey,
      },
      {
        id: "energie",
        short: "Énergie et environnement",
        detail: "Déchets et énergie propre.",
        icon: "leaf" as ContentIconKey,
      },
      {
        id: "autres",
        short: "Autres",
        detail: "Commerce, transport et services locaux.",
        icon: "layers" as ContentIconKey,
      },
    ] satisfies CondenseItem[],
  },
  joinAdventure: {
    eyebrow: "Ensemble sur le terrain",
    title: "Rejoindre l'aventure.",
    subtitle: "Mentors, étudiants bâtisseurs et entreprises partenaires.",
    cards: [
      {
        id: "mentors",
        anchorId: "mentors",
        badge: "Mentors",
        title: "Des entrepreneurs de terrain.",
        icon: "userCheck" as ContentIconKey,
        points: [
          "Témoignages sans filtre",
          "Conseils concrets & réseau",
        ],
        note: "Mentors annoncés prochainement.",
        ctaLabel: "Proposer votre expertise",
        ctaHref: "/partenaires",
      },
      {
        id: "fellows",
        anchorId: "fellows",
        badge: "CIG Innovation Fellows",
        title: "Ne participez pas seulement. Construisez.",
        icon: "users" as ContentIconKey,
        points: [
          "Mobiliser les talents sur les campus",
          "Organiser des activités & chercher des partenaires",
        ],
        note: "Bootcamp et Fellow : deux engagements distincts.",
        ctaLabel: "Devenir Fellow",
        ctaHref: "/postuler?profil=fellow",
      },
      {
        id: "partenaires",
        anchorId: "partenaires",
        badge: "Entreprises",
        title: "Investissez dans la relève.",
        icon: "handshake" as ContentIconKey,
        points: [
          "Soutenir le bootcamp ou offrir des lots/services",
          "Devenir mentor ou proposer un problème réel",
        ],
        note: "Modalités adaptées à chaque organisation.",
        ctaLabel: "Devenir partenaire",
        ctaHref: "/partenaires",
      },
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Questions fréquentes.",
    items: [
      {
        id: "code",
        question: "Faut-il savoir coder ?",
        answer:
          "Non. Gestion, finance, santé, droit, agriculture : chaque filière a sa place.",
      },
      {
        id: "startup",
        question: "Faut-il avoir une startup ?",
        answer: "Non. Une idée, ou simplement vos compétences, suffit.",
      },
      {
        id: "gratuit",
        question: "Est-ce payant ?",
        answer: "Non. La participation est gratuite.",
      },
      {
        id: "eligibilite",
        question: "Qui peut candidater ?",
        answer: "Tout étudiant de l'ENEAM, toutes filières.",
      },
      {
        id: "propriete",
        question: "Que devient mon projet ?",
        answer:
          "Il reste le vôtre. CIG n'a aucune part automatique. Une charte est signée avant le bootcamp.",
      },
      {
        id: "resultats",
        question: "Quand sont les résultats ?",
        answer:
          "Sélection au plus tard le 22 janvier. Confirmation avant le 25 janvier.",
      },
    ],
  },
  finalCta: {
    title: "Prêt à lancer votre projet ?",
    button: "Postuler",
  },
} as const;
