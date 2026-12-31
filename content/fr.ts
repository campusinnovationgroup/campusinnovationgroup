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

export const bannerItems = [
  "Accord Direction ENEAM",
  `Référents académiques : ${siteConfig.governance.academicReferents.join(" · ")}`,
  `Phase pilote ${siteConfig.governance.pilotSchool}`,
] as const;

export const homeContent = {
  hero: {
    eyebrow: "ENEAM · PHASE PILOTE",
    title: "Vos idées méritent de devenir des projets.",
    subtitle: siteConfig.hero.subtitle,
    primaryCta: "Postuler",
    secondaryCta: "Découvrir le programme",
  },
  bannerItems,
  problemApproach: {
    eyebrow: "Le programme",
    title: "De l'idée au projet, un chemin clair.",
    strongPhrase: "Un problème réel d'abord. Pas un concours d'idées.",
    countValue: 6,
    countLabel: "étapes",
    storyLinkLabel: "Lire notre histoire",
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
        detail: "Créer l'entreprise si possible.",
        icon: "trending" as ContentIconKey,
      },
    ],
  },
  bootcamp: {
    eyebrow: "Le bootcamp",
    countValue: 3,
    title: "3 jours pour passer à l'action.",
    subtitle: "Ouvert à toute l'ENEAM · Gratuit.",
    drawerTrigger: "Voir le programme complet",
    drawerTitle: `Programme du bootcamp (${siteConfig.dates.bootcampDatesCompactLabel})`,
    drawerIntro:
      "Phase pilote menée à l'ENEAM (Université d'Abomey-Calavi), une initiative d'étudiants béninois avec l'accord de la Direction.",
    days: [
      {
        id: "jeudi",
        tabLabel: "Jeudi",
        title: "Comprendre",
        icon: "compass" as ContentIconKey,
        bullets: [
          "Choisir un problème",
          "Former l'équipe",
          "Écouter des praticiens",
        ],
        drawerDetail:
          "Cadrage des problématiques réelles, équipes mixtes et analyse du problème.",
      },
      {
        id: "vendredi",
        tabLabel: "Vendredi",
        title: "Construire",
        icon: "hammer" as ContentIconKey,
        bullets: [
          "Concevoir la solution",
          "Tester sur le terrain",
          "Être accompagné",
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
          "Projets mis à l'honneur",
        ],
        drawerDetail:
          "Présentation d'un projet présentable devant le jury et sélection des trois lauréats.",
      },
    ],
    rewardsCount: 3,
    rewardsTitle: "3 projets mis à l'honneur",
    rewardsNote: "Autres distinctions à suivre.",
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
        short: "Visibilité",
        detail: "Mise en avant des projets lauréats.",
        icon: "award" as ContentIconKey,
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
    title: "Tous les domaines.",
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
  showcase: {
    mentorsEyebrow: "Mentors & Experts",
    mentorsTitle: "Des entrepreneurs et praticiens sur le terrain.",
    mentorsEmpty: "Mentors annoncés prochainement.",
    partnersEyebrow: "Entreprises & Institutions",
    partnersTitle: "Organisations partenaires.",
    partnersEmpty: "Entreprises partenaires annoncées prochainement.",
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
        answer: `Réponse au plus tard le ${siteConfig.dates.selectionResultsShortLabel}. Confirmation de présence avant le ${siteConfig.dates.participantConfirmationShortLabel}.`,
      },
    ],
  },
  join: {
    title: "Prêt à lancer votre projet ?",
    cards: [
      {
        id: "bootcamp",
        title: "Participer au bootcamp",
        description: "Résoudre un vrai problème en 3 jours.",
        ctaLabel: "Postuler",
        href: "/postuler",
      },
      {
        id: "fellow",
        title: "Devenir Fellow",
        description: "Animer la communauté sur le campus.",
        ctaLabel: "Devenir Fellow",
        href: "/postuler?profil=fellow",
      },
    ],
  },
  finalCta: {
    title: "Prêt à lancer votre projet ?",
    button: "Postuler",
  },
} as const;
