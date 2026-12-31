import { describe, expect, it } from "vitest";
import {
  partnerInquirySchema,
  shortApplicationSchema,
} from "@/lib/validation";
import { isApplicationClosed } from "@/config/site";
import { sanitizeCsvCell } from "@/lib/csv";

function buildBootcampPayload(overrides: Record<string, unknown> = {}) {
  return {
    full_name: "Ahouansou Kossi Jean-Marc",
    email: "Kossi.Ahouansou@example.bj",
    phone: "+229 01 56 72 22 57",
    faculty: "ENEAM",
    field_of_study: "Gestion financière",
    study_level: "Licence 3",
    gender: "",
    entry_profile: "bootcamp",
    wants_bootcamp: true,
    wants_fellow: false,
    available_all_three_days: "Oui",
    participation_mode: "sans_idee",
    domains: [
      "Gestion & Finance (gestion d'entreprise, gestion des risques, fintech)",
    ],
    problem_statement: "",
    skills_list: ["Gestion & comptabilité"],
    skills_other: "",
    team_status: "seul",
    team_members_names: "",
    motivation:
      "Je souhaite contribuer à un projet concret pendant le bootcamp.",
    fellow: {
      q5_1: "",
      q5_2: [],
      q5_2_other: "",
      q5_5: "",
      q5_6: [],
      q5_6_other: "",
      q6_3: "",
    },
    consent_privacy: true,
    consent_second_edition: false,
    honeypot: "",
    turnstile_token: "",
    ...overrides,
  };
}

function buildFellowPayload(overrides: Record<string, unknown> = {}) {
  return {
    full_name: "Adjo Nadège Sègbè",
    email: "Nadege.Segbe@example.bj",
    phone: "+229 01 56 72 22 58",
    faculty: "ENEAM",
    field_of_study: "Statistiques",
    study_level: "Master 1",
    gender: "Femme",
    entry_profile: "fellow",
    wants_bootcamp: false,
    wants_fellow: true,
    available_all_three_days: "",
    participation_mode: "",
    domains: [],
    problem_statement: "",
    skills_list: [],
    skills_other: "",
    team_status: "",
    team_members_names: "",
    motivation: "",
    fellow: {
      q5_1: "Oui, pleinement",
      q5_2: [
        "Organisation d'activités et de bootcamps",
        "Communication et mobilisation des étudiants",
      ],
      q5_2_other: "",
      q5_5: "Entre 2 et 5 heures",
      q5_6: ["Membre de l'équipe d'organisation"],
      q5_6_other: "",
      q6_3: "Déployer des ateliers pratiques pour relier les étudiants à de vrais besoins terrain.",
    },
    consent_privacy: true,
    consent_second_edition: true,
    honeypot: "",
    turnstile_token: "",
    ...overrides,
  };
}

describe("Validation formulaire court étudiant (/postuler)", () => {
  it("accepte une candidature minimale bootcamp sans idée et sans sexe précisé", () => {
    const parsed = shortApplicationSchema.safeParse(buildBootcampPayload());
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.email).toBe("kossi.ahouansou@example.bj");
      expect(parsed.data.wants_bootcamp).toBe(true);
      expect(parsed.data.wants_fellow).toBe(false);
    }
  });

  it("accepte une candidature Fellow seule (?profil=fellow)", () => {
    const parsed = shortApplicationSchema.safeParse(buildFellowPayload());
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.wants_bootcamp).toBe(false);
      expect(parsed.data.wants_fellow).toBe(true);
    }
  });

  it("accepte une candidature mixte Bootcamp + Fellow", () => {
    const parsed = shortApplicationSchema.safeParse(
      buildBootcampPayload({ wants_fellow: true })
    );
    expect(parsed.success).toBe(true);

    const mixedFromFellow = shortApplicationSchema.safeParse({
      ...buildFellowPayload(),
      wants_bootcamp: true,
      available_all_three_days: "Oui",
      participation_mode: "avec_idee",
      domains: ["Santé", "Agriculture"],
      problem_statement:
        "Les coopératives agricoles perdent des données de collecte manuscrites.",
      skills_list: ["Analyse de données & statistiques"],
      team_status: "seul",
      motivation: "Tester la solution durant les 3 jours.",
    });
    expect(mixedFromFellow.success).toBe(true);
  });

  it("exige le problème (<= 400 car.) uniquement si avec_idee et refuse > 400", () => {
    const missingProblem = shortApplicationSchema.safeParse(
      buildBootcampPayload({
        participation_mode: "avec_idee",
        problem_statement: "",
      })
    );
    expect(missingProblem.success).toBe(false);

    const tooLongProblem = shortApplicationSchema.safeParse(
      buildBootcampPayload({
        participation_mode: "avec_idee",
        problem_statement: "a".repeat(401),
      })
    );
    expect(tooLongProblem.success).toBe(false);
  });

  it("refuse > 300 caractères sur motivation et sur q6_3 Fellow", () => {
    const tooLongMotivation = shortApplicationSchema.safeParse(
      buildBootcampPayload({ motivation: "b".repeat(301) })
    );
    expect(tooLongMotivation.success).toBe(false);

    const tooLongQ63 = shortApplicationSchema.safeParse(
      buildFellowPayload({
        fellow: {
          ...buildFellowPayload().fellow,
          q6_3: "c".repeat(301),
        },
      })
    );
    expect(tooLongQ63.success).toBe(false);
  });

  it("refuse > 3 domaines bootcamp, > 3 domaines Fellow et > 2 rôles Fellow", () => {
    const tooManyDomains = shortApplicationSchema.safeParse(
      buildBootcampPayload({
        domains: ["Santé", "Agriculture", "Droit", "Éducation"],
      })
    );
    expect(tooManyDomains.success).toBe(false);

    const tooManyFellowAreas = shortApplicationSchema.safeParse(
      buildFellowPayload({
        fellow: {
          ...buildFellowPayload().fellow,
          q5_2: [
            "Organisation d'activités et de bootcamps",
            "Accompagnement des étudiants",
            "Gestion et coordination de projets",
            "Communication et mobilisation des étudiants",
          ],
        },
      })
    );
    expect(tooManyFellowAreas.success).toBe(false);

    const tooManyFellowRoles = shortApplicationSchema.safeParse(
      buildFellowPayload({
        fellow: {
          ...buildFellowPayload().fellow,
          q5_6: [
            "Ambassadeur de l'innovation dans mon université",
            "Responsable des partenariats",
            "Accompagnateur de projets",
          ],
        },
      })
    );
    expect(tooManyFellowRoles.success).toBe(false);
  });

  it("exige les noms des membres si candidature en équipe", () => {
    const missingNames = shortApplicationSchema.safeParse(
      buildBootcampPayload({
        team_status: "en_equipe",
        team_members_names: "",
      })
    );
    expect(missingNames.success).toBe(false);

    const withNames = shortApplicationSchema.safeParse(
      buildBootcampPayload({
        team_status: "en_equipe",
        team_members_names: "Sègla K., Nadège B.",
      })
    );
    expect(withNames.success).toBe(true);
  });

  it("refuse l'envoi sans consentement obligatoire et valide téléphone / e-mail", () => {
    const noConsent = shortApplicationSchema.safeParse(
      buildBootcampPayload({ consent_privacy: false })
    );
    expect(noConsent.success).toBe(false);

    const badPhone = shortApplicationSchema.safeParse(
      buildBootcampPayload({ phone: "1234" })
    );
    expect(badPhone.success).toBe(false);

    const badEmail = shortApplicationSchema.safeParse(
      buildBootcampPayload({ email: "email-invalide" })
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
    expect(isApplicationClosed(new Date("2027-02-17T12:00:00+01:00"))).toBe(
      false
    );
    expect(isApplicationClosed(new Date("2027-02-18T00:05:00+01:00"))).toBe(
      true
    );
  });

  it("neutralise les formules CSV potentiellement dangereuses", () => {
    expect(sanitizeCsvCell("=CMD('calc')")).toBe(`"'=CMD('calc')"`);
    expect(sanitizeCsvCell("+1234")).toBe(`"'+1234"`);
    expect(sanitizeCsvCell("Texte normal")).toBe(`"Texte normal"`);
  });
});
