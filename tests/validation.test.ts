import { describe, expect, it } from "vitest";
import {
  fullApplicationSchema,
  partnerInquirySchema,
} from "@/lib/validation";
import { isApplicationClosed } from "@/config/site";
import { sanitizeCsvCell } from "@/lib/csv";

function buildValidApplicationPayload(overrides: Record<string, unknown> = {}) {
  return {
    full_name: "Ahouansou Kossi Jean-Marc",
    gender: "Homme",
    email: "Kossi.Ahouansou@example.bj",
    phone: "+229 01 56 72 22 57",
    university: "Université d'Abomey-Calavi (UAC)",
    faculty: "ENEAM",
    field_of_study: "Gestion financière",
    study_level: "Licence 3",
    academic_year: "2026-2027",
    available_all_three_days: "Oui",
    participation_mode: "avec_idee",
    domains: ["Gestion & Finance (gestion d'entreprise, gestion des risques, fintech)"],
    problem_statement:
      "Les micro-entreprises informelles peinent à suivre leur trésorerie quotidienne de manière fiable.",
    problem_evidence:
      "J'ai interrogé 15 commerçants du marché Dantokpa qui utilisent des cahiers papier souvent perdus.",
    solution_idea: "Un carnet de caisse simple accessible sur téléphone.",
    skills: "Analyse financière, enquête de terrain et structuration budgétaire.",
    motivation:
      "Je souhaite confronter cette piste à des entrepreneurs expérimentés durant les 3 jours.",
    team_status: "seul",
    team_members_names: "",
    section2: {},
    section3: {},
    section4: {},
    section5_6: {},
    consent_privacy: true,
    consent_second_edition: true,
    skipped_sections: ["section2", "section3", "section4", "section5_6"],
    honeypot: "",
    turnstile_token: "",
    ...overrides,
  };
}

describe("Validation formulaire étudiant (/postuler)", () => {
  it("accepte une candidature complète valide avec étapes facultatives passées", () => {
    const parsed = fullApplicationSchema.safeParse(buildValidApplicationPayload());
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.email).toBe("kossi.ahouansou@example.bj");
    }
  });

  it("refuse un problème dépassant 600 caractères", () => {
    const parsed = fullApplicationSchema.safeParse(
      buildValidApplicationPayload({
        problem_statement: "a".repeat(601),
      })
    );
    expect(parsed.success).toBe(false);
  });

  it("exige les noms des membres si candidature en équipe", () => {
    const missingNames = fullApplicationSchema.safeParse(
      buildValidApplicationPayload({
        team_status: "en_equipe",
        team_members_names: "",
      })
    );
    expect(missingNames.success).toBe(false);

    const withNames = fullApplicationSchema.safeParse(
      buildValidApplicationPayload({
        team_status: "en_equipe",
        team_members_names: "Dahlia A., Mario M.",
      })
    );
    expect(withNames.success).toBe(true);
  });

  it("refuse l'envoi sans case de consentement obligatoire", () => {
    const parsed = fullApplicationSchema.safeParse(
      buildValidApplicationPayload({ consent_privacy: false })
    );
    expect(parsed.success).toBe(false);
  });

  it("valide le plafond de 300 caractères sur les champs Autres", () => {
    const tooLongOther = fullApplicationSchema.safeParse(
      buildValidApplicationPayload({
        section3: {
          q3_3: ["Autres"],
          q3_3_other: "x".repeat(301),
        },
      })
    );
    expect(tooLongOther.success).toBe(false);
  });

  it("valide le format téléphone et e-mail", () => {
    const badPhone = fullApplicationSchema.safeParse(
      buildValidApplicationPayload({ phone: "1234" })
    );
    expect(badPhone.success).toBe(false);

    const badEmail = fullApplicationSchema.safeParse(
      buildValidApplicationPayload({ email: "email-invalide" })
    );
    expect(badEmail.success).toBe(false);
  });
});

describe("Validation formulaire partenaire (/partenaires)", () => {
  it("accepte une demande partenaire valide", () => {
    const parsed = partnerInquirySchema.safeParse({
      organization_name: "Bénin Conseil SA",
      sector: "Finance",
      contact_name: "Nadine Soglo",
      contact_role: "Directrice Innovation",
      email: "nadine@beninconseil.bj",
      phone: "+229 01 61 13 50 08",
      support_types: ["Mentors et experts", "Problème réel à résoudre"],
      message:
        "Nous souhaitons soumettre une problématique de gestion documentaire pour le bootcamp.",
      consent_privacy: true,
      honeypot: "",
      turnstile_token: "",
    });
    expect(parsed.success).toBe(true);
  });

  it("refuse si aucun type de soutien n'est sélectionné", () => {
    const parsed = partnerInquirySchema.safeParse({
      organization_name: "Bénin Conseil SA",
      sector: "Finance",
      contact_name: "Nadine Soglo",
      contact_role: "Directrice",
      email: "nadine@beninconseil.bj",
      phone: "+229 01 61 13 50 08",
      support_types: [],
      message: "Message suffisant de test.",
      consent_privacy: true,
    });
    expect(parsed.success).toBe(false);
  });
});

describe("Date limite & sécurité CSV", () => {
  it("détecte la clôture des candidatures selon la date limite", () => {
    expect(isApplicationClosed(new Date("2027-01-20T12:00:00+01:00"))).toBe(false);
    expect(isApplicationClosed(new Date("2027-01-21T00:05:00+01:00"))).toBe(true);
  });

  it("neutralise les formules CSV potentiellement dangereuses", () => {
    expect(sanitizeCsvCell("=CMD('calc')")).toBe(`"'=CMD('calc')"`);
    expect(sanitizeCsvCell("+1234")).toBe(`"'+1234"`);
    expect(sanitizeCsvCell("Texte normal")).toBe(`"Texte normal"`);
  });
});
