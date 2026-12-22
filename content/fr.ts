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
    summary: `Avec l'accord de la Direction de l'ENEAM · Gratuit · Candidatures jusqu'au ${siteConfig.dates.applicationDeadlineShortLabel}`,
    referentsButton: "Référents académiques",
    referentsDetail: `Référents académiques : ${siteConfig.governance.academicReferents.join(" · ")}`,
  },
  problem: {
    eyebrow: "Le constat",
    title: "Des talents d'un côté. Des problèmes de l'autre.",
    stories: [
      {
        id: "students",
        short: "Des étudiants brillants, rarement face à de vrais problèmes.",
        detail:
          "Les étudiants développent des compétences solides, sans cas concrets locaux.",
        icon: "arrowLR" as ContentIconKey,
      },
      {
        id: "orgs",
        short: "Des organisations cherchent des solutions, sans porte d'entrée.",
        detail:
          "Entreprises et institutions peinent à mobiliser les talents des campus.",
        icon: "building" as ContentIconKey,
      },
      {
        id: "projects",
        short: "Des projets qui s'arrêtent juste après la soutenance.",
        detail:
          "Faute de méthode et de suivi terrain, les initiatives restent théoriques.",
        icon: "rocket" as ContentIconKey,
      },
    ],
    closingLine: "Les idées ne manquent pas. Il manque le chemin pour les réaliser.",
  },
  approach: {
    eyebrow: "Notre réponse",
    title: "Un chemin de l'idée au projet.",
    subtitle: "Un pilote d'un semestre à l'ENEAM, puis d'autres écoles.",
    countValue: 6,
    countLabel: "étapes",
    closingLine: "Un problème réel d'abord. Pas un concours d'idées.",
    stages: [
      {
        id: "explorer",
        short: "Explorer",
        detail: "Comprendre le vrai problème.",
        longDetail:
          "Qualifier un besoin réel auprès des acteurs locaux et analyser ses causes avec les mentors.",
        icon: "compass" as ContentIconKey,
      },
      {
        id: "construire",
        short: "Construire",
        detail: "Former l'équipe, créer une solution.",
        longDetail:
          "Réunir des filières complémentaires et bâtir une première réponse concrète.",
        icon: "hammer" as ContentIconKey,
      },
      {
        id: "tester",
        short: "Tester",
        detail: "Confronter à de vrais utilisateurs.",
        longDetail:
          "Vérifier l'usage sur le terrain face aux contraintes réelles des bénéficiaires.",
        icon: "flask" as ContentIconKey,
      },
      {
        id: "valider",
        short: "Valider",
        detail: "Décider sur des preuves.",
        longDetail:
          "Mesurer l'utilité et ajuster le modèle avec les retours d'entrepreneurs et praticiens.",
        icon: "check" as ContentIconKey,
      },
      {
        id: "deployer",
        short: "Déployer",
        detail: "Passer sur le terrain.",
        longDetail:
          "Présenter un projet présentable devant les organisations et usagers visés.",
        icon: "rocket" as ContentIconKey,
      },
      {
        id: "lancer",
        short: "Lancer",
        detail: "Créer l'entreprise si potentiel confirmé.",
        longDetail:
          "Poursuivre vers l'incubation et la 2e édition inter-écoles.",
        icon: "trending" as ContentIconKey,
      },
    ],
  },
  bootcamp: {
    eyebrow: "Le bootcamp",
    countValue: 3,
    title: "3 jours pour passer à l'action.",
    subtitle: "Du 28 au 30 janvier 2027 à l'ENEAM · Gratuit.",
    drawerTrigger: "En savoir plus",
    drawerTitle: "Programme détaillé du bootcamp (28–30 janvier 2027)",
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
          "Cadrage des problématiques réelles avec les mentors, constitution d'équipes mixtes et analyse du problème.",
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
          "Conception rapide, maquettage et tests utilisateurs sous l'accompagnement de praticiens.",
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
          "Structuration d'un projet présentable, passage devant le jury et sélection des trois projets mis à l'honneur.",
      },
    ],
    rewardsCount: 3,
    rewardsTitle: "3 projets mis à l'honneur",
    rewards: [
      {
        id: "mentoring",
        short: "Mentorat",
        detail: "Mentorat personnalisé par des entrepreneurs béninois.",
        icon: "userCheck" as ContentIconKey,
      },
      {
        id: "edition2",
        short: "2e édition",
        detail: "Accès à la 2e édition ouverte à d'autres écoles.",
        icon: "rocket" as ContentIconKey,
      },
      {
        id: "visibility",
        short: "Partenaires",
        detail: "Visibilité directe auprès des entreprises partenaires.",
        icon: "building" as ContentIconKey,
      },
      {
        id: "upcoming",
        short: "À suivre",
        detail: "Autres récompenses : annoncées prochainement.",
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
        detail: "Gestion d'entreprise, gestion des risques et services financiers.",
        icon: "briefcase" as ContentIconKey,
      },
      {
        id: "sante",
        short: "Santé",
        detail: "Accès aux soins, prévention et organisation sanitaire.",
        icon: "heart" as ContentIconKey,
      },
      {
        id: "agriculture",
        short: "Agriculture",
        detail: "Production, transformation et logistique rurale locale.",
        icon: "sprout" as ContentIconKey,
      },
      {
        id: "admin",
        short: "Administration",
        detail: "Services aux usagers et gestion documentaire.",
        icon: "landmark" as ContentIconKey,
      },
      {
        id: "education",
        short: "Éducation",
        detail: "Insertion professionnelle, pédagogie et apprentissage.",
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
        detail: "Gestion des déchets et efficacité énergétique.",
        icon: "leaf" as ContentIconKey,
      },
      {
        id: "autres",
        short: "Autres",
        detail: "Commerce, transport, artisanat et services de proximité.",
        icon: "layers" as ContentIconKey,
      },
    ] satisfies CondenseItem[],
  },
  mentors: {
    eyebrow: "Mentors",
    title: "Des entrepreneurs qui ont vécu le terrain.",
    subtitle: "Témoignages sans filtre, conseils concrets et réseau.",
    emptyState: "Mentors annoncés prochainement.",
  },
  fellows: {
    eyebrow: "CIG Innovation Fellows",
    title: "Ne participez pas seulement. Construisez.",
    subtitle: "Bootcamp et Fellow : deux engagements distincts.",
    cta: "Devenir Fellow",
    items: [
      {
        id: "mobiliser",
        short: "Mobiliser",
        detail: "Mobiliser les talents sur les campus.",
        icon: "users" as ContentIconKey,
      },
      {
        id: "organiser",
        short: "Organiser",
        detail: "Organiser des activités pratiques et rencontres.",
        icon: "calendar" as ContentIconKey,
      },
      {
        id: "connecter",
        short: "Connecter",
        detail: "Chercher des partenaires. Choisissez l'un, l'autre, ou les deux.",
        icon: "sparkles" as ContentIconKey,
      },
    ] satisfies CondenseItem[],
  },
  partners: {
    eyebrow: "Entreprises",
    title: "Entreprises : investissez dans la relève.",
    subtitle: "Quatre façons concrètes de soutenir l'initiative.",
    cta: "Devenir partenaire",
    items: [
      {
        id: "soutenir",
        short: "Soutenir",
        detail: "Soutenir le bootcamp et les équipes étudiantes.",
        icon: "handshake" as ContentIconKey,
      },
      {
        id: "offrir",
        short: "Offrir",
        detail: "Offrir des lots ou des services utiles aux lauréats.",
        icon: "gift" as ContentIconKey,
      },
      {
        id: "accompagner",
        short: "Accompagner",
        detail: "Devenir mentor et partager votre expertise métier.",
        icon: "userCheck" as ContentIconKey,
      },
      {
        id: "proposer",
        short: "Proposer",
        detail: "Proposer un problème réel issu de votre organisation.",
        icon: "target" as ContentIconKey,
      },
    ] satisfies CondenseItem[],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Questions fréquentes.",
    subtitle: "Six réponses essentielles avant de postuler.",
    drawerTrigger: "Toutes les réponses",
    drawerTitle: "Foire aux questions complète",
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
