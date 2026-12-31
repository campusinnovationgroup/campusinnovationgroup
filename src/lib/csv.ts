import type { ApplicationFollowupRow, ApplicationRow } from "@/lib/types";
import { resolveApplicationFlags } from "@/lib/utils";

/**
 * Échappe une valeur CSV en prévenant l'injection de formules Excel/LibreOffice (=, +, -, @, tab, CR).
 */
export function sanitizeCsvCell(value: unknown): string {
  if (value === null || value === undefined) {
    return '""';
  }
  let text = Array.isArray(value)
    ? value.filter(Boolean).join(" | ")
    : String(value);

  text = text.replace(/\r?\n/g, " ").trim();

  // Prévention CSV formula injection (OWASP)
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

export function buildApplicationsCsv(
  rows: ApplicationRow[],
  followupsByAppId?: Map<string, ApplicationFollowupRow>
): string {
  const headers = [
    "ID",
    "Date de candidature",
    "Statut",
    "Statut suite",
    "E-mail sélection envoyé le",
    "Renvois sélection",
    "Suite ouverte le",
    "Suite complétée le",
    "Désistement",
    "Présence 3 jours confirmée",
    "Motif désistement",
    "Besoins particuliers",
    "Souhaite bootcamp",
    "Souhaite Fellow",
    "Étiquettes",
    "Nom et prénoms",
    "Sexe",
    "E-mail",
    "Téléphone / WhatsApp",
    "Université",
    "Établissement / Faculté",
    "Filière",
    "Niveau d'études",
    "Année académique",
    "Disponible 3 jours",
    "Mode de participation",
    "Domaines d'intérêt",
    "Problème à résoudre",
    "Qui rencontre ce problème et preuve",
    "Idée de solution",
    "Compétences apportées",
    "Motivation",
    "Candidature en équipe",
    "Membres de l'équipe",
    "Q2.1 Projet antérieur",
    "Q2.2 Présentation projets",
    "Q2.3 Problème adressé",
    "Q2.4 Rôle",
    "Q2.5 Niveau d'évolution",
    "Q2.6 Difficultés",
    "Q2.6 Autres (précision)",
    "Q2.7 Ce qui aurait aidé",
    "Q2.8 Sollicité accompagnement",
    "Q2.9 Expérience accompagnement",
    "Q3.1 Place innovation universités",
    "Q3.2 Université offre assez d'opportunités",
    "Q3.3 Principaux obstacles",
    "Q3.3 Autres (précision)",
    "Q3.4 Trois changements prioritaires",
    "Suite : Un changement université",
    "Q3.5 Dispositif manquant",
    "Q3.6 Pourquoi projets restent mémoires",
    "Q3.7 Actions universités/entreprises/État",
    "Q4.1 Réflexion préalable",
    "Q4.2 Rôle de CIG",
    "Q4.3 Missions prioritaires",
    "Q4.4 Émergence startups",
    "Q4.5 Changements à 5 ans",
    "Q5.1 Prêt à s'engager (Fellows)",
    "Q5.2 Domaines de contribution",
    "Q5.2 Autres (précision)",
    "Q5.3 Recherche financements/partenariats",
    "Q5.4 Animation communauté",
    "Q5.5 Temps hebdomadaire",
    "Q5.6 Rôle souhaité",
    "Q5.6 Autre (précision)",
    "Q6.1 Problème universitaire majeur",
    "Q6.2 Initiative idéale",
    "Q6.3 Accomplissement personnel",
    "Q6.4 Pourquoi retenir sa candidature",
    "Consentement 2e édition",
    "Étapes passées",
    "Notes internes",
  ];

  const lines = [headers.map(sanitizeCsvCell).join(";")];

  for (const row of rows) {
    const f = followupsByAppId?.get(row.id);
    const ans = f?.answers ?? {};
    const fpPresence = ans.presence ?? {};
    const fpParcours = ans.parcours ?? {};
    const fpRegard = ans.regard ?? {};
    const fpFellow = ans.fellow ?? {};

    const s2 = row.section2_experience ?? {};
    const s3 = row.section3_diagnostic ?? {};
    const s4 = row.section4_vision ?? {};
    const s5 = row.section5_fellows ?? {};
    const s6 = row.section6_ambition ?? {};
    const flags = resolveApplicationFlags(row);

    const followupStatusLabel = !f
      ? ""
      : f.withdrawn
        ? "Désistement"
        : f.completed_at
          ? "Suite reçue"
          : "En attente";

    const cells = [
      row.id,
      row.created_at,
      row.status,
      followupStatusLabel,
      f?.sent_at ?? "",
      f?.resend_count ?? "",
      f?.opened_at ?? "",
      f?.completed_at ?? "",
      f ? (f.withdrawn ? "Oui" : "Non") : "",
      fpPresence.confirm_attendance ?? "",
      fpPresence.withdrawal_reason ?? "",
      fpPresence.special_needs ?? "",
      flags.wantsBootcamp ? "Oui" : "Non",
      flags.wantsFellow ? "Oui" : "Non",
      row.admin_tags,
      row.full_name,
      row.gender ?? "",
      row.email,
      row.phone,
      row.university,
      row.faculty,
      row.field_of_study,
      row.study_level,
      row.academic_year ?? "",
      row.available_all_three_days === null ||
      row.available_all_three_days === undefined
        ? ""
        : row.available_all_three_days
          ? "Oui"
          : "Non",
      row.participation_mode === "avec_idee"
        ? "Avec idée"
        : row.participation_mode === "sans_idee"
          ? "Sans idée précise"
          : "",
      row.domains ?? [],
      row.problem_statement ?? "",
      row.problem_evidence ?? "",
      row.solution_idea ?? "",
      row.skills ?? "",
      row.motivation ?? "",
      row.team_status === "en_equipe"
        ? "En équipe"
        : row.team_status === "seul"
          ? "Seul(e)"
          : "",
      row.team_members_names,
      s2.q2_1 || fpParcours.q2_1 || "",
      s2.q2_2 || fpParcours.q2_2 || "",
      s2.q2_3,
      s2.q2_4,
      s2.q2_5 || fpParcours.q2_5 || "",
      (s2.q2_6 && s2.q2_6.length > 0 ? s2.q2_6 : fpParcours.q2_6) ?? [],
      s2.q2_6_other || fpParcours.q2_6_other || "",
      s2.q2_7,
      s2.q2_8,
      s2.q2_9,
      s3.q3_1,
      s3.q3_2,
      (s3.q3_3 && s3.q3_3.length > 0 ? s3.q3_3 : fpRegard.q3_3) ?? [],
      s3.q3_3_other || fpRegard.q3_3_other || "",
      s3.q3_4,
      fpRegard.q3_change ?? "",
      s3.q3_5,
      s3.q3_6,
      s3.q3_7,
      s4.q4_1,
      s4.q4_2,
      (s4.q4_3 && s4.q4_3.length > 0 ? s4.q4_3 : fpRegard.q4_3) ?? [],
      s4.q4_4,
      s4.q4_5,
      s5.q5_1 || fpFellow.q5_1 || "",
      (s5.q5_2 && s5.q5_2.length > 0 ? s5.q5_2 : fpFellow.q5_2) ?? [],
      s5.q5_2_other || fpFellow.q5_2_other || "",
      s5.q5_3,
      s5.q5_4,
      s5.q5_5 || fpFellow.q5_5 || "",
      (s5.q5_6 && s5.q5_6.length > 0 ? s5.q5_6 : fpFellow.q5_6) ?? [],
      s5.q5_6_other || fpFellow.q5_6_other || "",
      s6.q6_1,
      s6.q6_2,
      s6.q6_3 || fpFellow.q6_3 || "",
      s6.q6_4,
      row.consent_second_edition ? "Oui" : "Non",
      row.skipped_sections,
      row.internal_notes,
    ];

    lines.push(cells.map(sanitizeCsvCell).join(";"));
  }

  // BOM UTF-8 pour une ouverture sans erreur d'accents dans Microsoft Excel
  return `\uFEFF${lines.join("\r\n")}`;
}
