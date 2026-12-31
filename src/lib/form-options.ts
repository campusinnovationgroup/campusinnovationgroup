/**
 * Référentiel unique des questions et options exactes du formulaire CIG
 * (Étapes 1 à 6, statuts admin et étiquettes manuelles).
 */

export const GENDER_OPTIONS = [
  "Femme",
  "Homme",
  "Préfère ne pas préciser",
] as const;

export const STUDY_LEVEL_OPTIONS = [
  "Licence 1",
  "Licence 2",
  "Licence 3",
  "Master 1",
  "Master 2",
  "Doctorat",
  "Autre",
] as const;

export const APPLICATION_DOMAINS = [
  "Gestion & Finance (gestion d'entreprise, gestion des risques, fintech)",
  "Santé",
  "Agriculture",
  "Administration",
  "Éducation",
  "Droit",
  "Énergie & Environnement",
  "Autres domaines",
] as const;

export const PARTICIPATION_MODES = [
  { value: "avec_idee", label: "Je participe avec une idée" },
  { value: "sans_idee", label: "Je participe sans idée précise" },
] as const;

export const TEAM_STATUS_OPTIONS = [
  { value: "seul", label: "Je candidate seul(e)" },
  { value: "en_equipe", label: "Je candidate en équipe" },
] as const;

export const BOOTCAMP_SKILLS_OPTIONS = [
  "Gestion & comptabilité",
  "Analyse de données & statistiques",
  "Développement numérique & informatique",
  "Communication & marketing",
  "Enquête terrain & relation client",
  "Design & prototypage",
  "Droit & conformité",
  "Coordination & gestion de projet",
  "Autres",
] as const;

// --- SECTION 2 : Expérience entrepreneuriale et réalisation de projets ---
export const Q2_5_PROJECT_STAGE_OPTIONS = [
  "Simple idée",
  "Projet en cours de développement",
  "Prototype réalisé",
  "Solution déjà expérimentée",
  "Solution actuellement utilisée par des personnes",
  "Projet abandonné ou suspendu",
  "Entreprise déjà créée",
] as const;

export const Q2_6_DIFFICULTIES_OPTIONS = [
  "Manque de financement",
  "Manque d'accompagnement technique",
  "Manque de mentors ou d'experts",
  "Absence d'un espace de travail ou d'expérimentation",
  "Difficulté à constituer une équipe compétente",
  "Manque de connaissances entrepreneuriales",
  "Difficulté à accéder aux utilisateurs ou aux clients",
  "Absence de partenaires stratégiques",
  "Difficulté à transformer le prototype en produit utilisable",
  "Manque d'encadrement institutionnel",
  "Difficulté à accéder aux programmes d'incubation",
  "Autres",
] as const;

// --- SECTION 3 : Diagnostic de l'écosystème entrepreneurial universitaire ---
export const Q3_2_OPPORTUNITIES_OPTIONS = [
  "Oui",
  "Non",
  "Partiellement",
  "Je ne sais pas",
] as const;

export const Q3_3_OBSTACLES_OPTIONS = [
  "Absence de structures d'accompagnement adaptées",
  "Manque de financement pour les projets étudiants",
  "Insuffisance de formations pratiques en entrepreneuriat",
  "Manque de collaboration entre les différentes filières",
  "Faible connexion entre les universités et les entreprises",
  "Manque d'accès aux experts et aux professionnels",
  "Absence de laboratoires ou d'espaces d'innovation",
  "Manque de mécanismes de valorisation des projets étudiants",
  "Difficulté à accéder aux investisseurs",
  "Manque de culture entrepreneuriale",
  "Autres",
] as const;

// --- SECTION 4 : Vision et compréhension de Campus Innovation Group ---
export const Q4_3_MISSIONS_OPTIONS = [
  "Détection et identification des talents universitaires",
  "Organisation de programmes de formation et de bootcamps",
  "Accompagnement des étudiants dans le développement de leurs projets",
  "Mise en relation avec des entrepreneurs et des experts",
  "Recherche de financements pour les projets prometteurs",
  "Organisation de challenges autour de problèmes réels",
  "Création d'espaces d'innovation dans les universités",
  "Mise en relation avec les entreprises et les institutions",
  "Accompagnement à la création de startups",
  "Développement de partenariats avec des incubateurs et des investisseurs",
] as const;

// --- SECTION 5 : Engagement « CIG Innovation Fellows » ---
export const Q5_1_WILLINGNESS_OPTIONS = [
  "Oui, pleinement",
  "Oui, selon mes disponibilités",
  "Je souhaite d'abord mieux comprendre les responsabilités",
  "Non",
] as const;

export const Q5_2_CONTRIBUTION_AREAS_OPTIONS = [
  "Identification des talents et des porteurs de projets",
  "Organisation d'activités et de bootcamps",
  "Accompagnement des étudiants",
  "Recherche de partenaires et de sponsors",
  "Recherche de financements pour les projets universitaires",
  "Communication et mobilisation des étudiants",
  "Organisation de challenges d'innovation",
  "Gestion et coordination de projets",
  "Développement technique et prototypage",
  "Mise en relation avec les entreprises et les institutions",
  "Recherche et analyse des problématiques universitaires",
  "Autres",
] as const;

export const Q5_3_FUNDRAISING_OPTIONS = [
  "Oui",
  "Non",
  "Je souhaiterais être formé pour y contribuer",
] as const;

export const Q5_5_WEEKLY_TIME_OPTIONS = [
  "Moins de 2 heures",
  "Entre 2 et 5 heures",
  "Entre 5 et 10 heures",
  "Plus de 10 heures",
] as const;

export const Q5_6_ROLES_OPTIONS = [
  "Ambassadeur de l'innovation dans mon université",
  "Responsable de mobilisation des étudiants",
  "Membre de l'équipe d'organisation",
  "Responsable des partenariats",
  "Chargé de recherche de financements",
  "Accompagnateur de projets",
  "Responsable technique",
  "Membre d'une équipe de projet",
  "Autre",
] as const;

// --- Partenaires ---
export const PARTNER_SUPPORT_OPTIONS = [
  "Financement",
  "Prix et lots",
  "Mentors et experts",
  "Problème réel à résoudre",
] as const;

// --- Administration : statuts & étiquettes ---
export const APPLICATION_STATUS_OPTIONS = [
  { value: "nouvelle", label: "Nouvelle" },
  { value: "preselectionnee", label: "Présélectionnée" },
  { value: "retenue", label: "Retenue" },
  { value: "liste_attente", label: "Liste d'attente" },
  { value: "refusee", label: "Refusée" },
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUS_OPTIONS)[number]["value"];

export const PARTNER_STATUS_OPTIONS = [
  { value: "nouvelle", label: "Nouvelle" },
  { value: "en_cours", label: "En cours" },
  { value: "confirmee", label: "Confirmée" },
  { value: "archivee", label: "Archivée" },
] as const;

export type PartnerStatus = (typeof PARTNER_STATUS_OPTIONS)[number]["value"];

export const ADMIN_TAGS = [
  {
    value: "Porteur de projet",
    description: "Étudiant ayant déjà une idée ou un projet",
  },
  {
    value: "Talent opérationnel",
    description: "Étudiant avec des compétences spécifiques",
  },
  {
    value: "Bâtisseur d'écosystème",
    description: "Étudiant souhaitant contribuer à l'organisation et au développement de CIG",
  },
  {
    value: "Futur entrepreneur",
    description: "Étudiant motivé par la création d'entreprise",
  },
  {
    value: "CIG Innovation Fellow",
    description: "Membre de la communauté CIG Innovation Fellows",
  },
] as const;

export type AdminTag = (typeof ADMIN_TAGS)[number]["value"];

export const QUESTION_LABELS = {
  q2_1: "As-tu déjà développé, initié ou participé à la réalisation d'un projet personnel, académique, entrepreneurial ou innovant ?",
  q2_2: "Présente brièvement le ou les projets auxquels tu as participé.",
  q2_3: "Quel problème ton projet cherchait-il à résoudre ?",
  q2_4: "Quel était ton rôle dans la réalisation de ce projet ?",
  q2_5: "Quel est actuellement le niveau d'évolution de ton projet ?",
  q2_6: "Si ton projet n'a pas atteint le niveau de développement ou d'utilisation souhaité, quelles sont les principales difficultés rencontrées ?",
  q2_6_other: "Précision (« Autres » difficultés)",
  q2_7: "Selon toi, qu'est-ce qui aurait permis à ton projet d'aller plus loin ?",
  q2_8: "As-tu déjà sollicité un accompagnement auprès d'une structure universitaire, d'un incubateur ou d'un programme entrepreneurial ?",
  q2_9: "Quelle a été ton expérience ? Qu'est-ce qui a bien fonctionné et qu'est-ce qui a manqué ?",

  q3_1: "Selon toi, quelle place l'innovation et l'entrepreneuriat occupent-ils actuellement dans les universités publiques du Bénin ?",
  q3_2: "Penses-tu que les universités publiques béninoises offrent suffisamment de possibilités aux étudiants pour transformer leurs idées en projets concrets ?",
  q3_3: "Selon toi, quels sont les principaux obstacles qui empêchent les étudiants des universités publiques de développer leurs talents entrepreneuriaux ?",
  q3_3_other: "Précision (« Autres » obstacles)",
  q3_4: "Si tu avais la possibilité de changer trois choses dans le fonctionnement de nos universités publiques pour favoriser l'innovation et l'entrepreneuriat, lesquelles choisirais-tu ?",
  q3_5: "Selon toi, quel type de structure ou de dispositif manque aujourd'hui dans nos universités pour permettre aux étudiants de passer de l'idée à la création d'une entreprise viable ?",
  q3_6: "Pourquoi penses-tu que de nombreux projets développés par les étudiants restent au stade de mémoire, de soutenance ou de prototype sans devenir des solutions réellement utilisées ?",
  q3_7: "Que devraient faire les universités, les entreprises et les institutions publiques pour améliorer cette situation ?",

  q4_1: "Avant de découvrir Campus Innovation Group, avais-tu déjà réfléchi aux difficultés rencontrées par les étudiants pour développer leurs projets entrepreneuriaux dans les universités publiques ?",
  q4_2: "Selon toi, quel rôle une structure comme Campus Innovation Group pourrait-elle jouer dans la transformation de l'écosystème universitaire béninois ?",
  q4_3: "Parmi les missions suivantes, lesquelles te semblent prioritaires ?",
  q4_4: "Selon toi, comment Campus Innovation Group pourrait-il contribuer à faire émerger davantage de startups issues des universités publiques béninoises ?",
  q4_5: "Si Campus Innovation Group réussit sa mission dans les cinq prochaines années, quels changements aimerais-tu observer dans nos universités ?",

  q5_1: "Serais-tu prêt à t'engager activement aux côtés de Campus Innovation Group pour contribuer à la mise en place d'un écosystème favorable à l'innovation et à l'entrepreneuriat dans les universités publiques du Bénin ?",
  q5_2: "Dans quels domaines souhaiterais-tu apporter ta contribution ?",
  q5_2_other: "Précision (« Autres » domaines de contribution)",
  q5_3: "Serais-tu prêt à participer aux démarches de recherche de financements et de partenariats auprès des entreprises, institutions, fondations et programmes d'accompagnement afin de soutenir les projets issus de nos universités ?",
  q5_4: "Serais-tu prêt à participer à la création et à l'animation d'une communauté d'étudiants engagés dans l'innovation et l'entrepreneuriat au sein de ton université ?",
  q5_5: "Combien de temps pourrais-tu consacrer à cette initiative chaque semaine ?",
  q5_6: "Quel rôle aimerais-tu occuper dans le développement de Campus Innovation Group ?",
  q5_6_other: "Précision (« Autre » rôle souhaité)",

  q6_1: "Quel problème majeur du système universitaire béninois aimerais-tu contribuer à résoudre ?",
  q6_2: "Si tu disposais des ressources financières, techniques et humaines nécessaires, quelle initiative mettrais-tu en place pour favoriser l'entrepreneuriat dans les universités publiques ?",
  q6_3: "Qu'aimerais-tu personnellement accomplir à travers ton engagement avec Campus Innovation Group ?",
  q6_4: "Pourquoi devrions-nous retenir ta candidature plutôt que celle d'un autre étudiant ?",
} as const;
