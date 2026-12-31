import { z } from "zod";
import {
  ADMIN_TAGS,
  APPLICATION_DOMAINS,
  APPLICATION_STATUS_OPTIONS,
  BOOTCAMP_SKILLS_OPTIONS,
  GENDER_OPTIONS,
  PARTNER_STATUS_OPTIONS,
  PARTNER_SUPPORT_OPTIONS,
  Q2_5_PROJECT_STAGE_OPTIONS,
  Q2_6_DIFFICULTIES_OPTIONS,
  Q3_2_OPPORTUNITIES_OPTIONS,
  Q3_3_OBSTACLES_OPTIONS,
  Q4_3_MISSIONS_OPTIONS,
  Q5_1_WILLINGNESS_OPTIONS,
  Q5_2_CONTRIBUTION_AREAS_OPTIONS,
  Q5_3_FUNDRAISING_OPTIONS,
  Q5_5_WEEKLY_TIME_OPTIONS,
  Q5_6_ROLES_OPTIONS,
  STUDY_LEVEL_OPTIONS,
} from "@/lib/form-options";

// Désactive le mode JIT (new Function) de Zod v4 afin d'éviter toute violation CSP eval côté navigateur
z.config({ jitless: true });

const noHeaderBreaks = (val: string) => !/[\r\n\0]/.test(val);
const headerSafeMessage = "Les retours à la ligne ne sont pas autorisés dans ce champ.";

const singleLineText = (min: number, max: number, minMsg: string, maxMsg: string) =>
  z
    .string()
    .trim()
    .min(min, minMsg)
    .max(max, maxMsg)
    .refine(noHeaderBreaks, { message: headerSafeMessage });

const phoneSchema = z
  .string()
  .trim()
  .min(8, "Veuillez saisir un numéro de téléphone valide (au moins 8 chiffres).")
  .max(30, "Le numéro de téléphone ne doit pas dépasser 30 caractères.")
  .refine(noHeaderBreaks, { message: headerSafeMessage })
  .refine(
    (val) => {
      const digits = val.replace(/\D/g, "");
      return (
        digits.length >= 8 &&
        digits.length <= 15 &&
        /^[+\d\s().-]+$/.test(val)
      );
    },
    { message: "Format de téléphone invalide (ex. +229 01 56 72 22 57)." }
  );

const emailSchema = z
  .string()
  .trim()
  .min(5, "Veuillez saisir une adresse e-mail valide.")
  .max(254, "L'adresse e-mail est trop longue.")
  .refine(noHeaderBreaks, { message: headerSafeMessage })
  .email("Veuillez saisir une adresse e-mail valide.")
  .transform((val) => val.toLowerCase());

const optionalText1000 = z
  .string()
  .trim()
  .max(1000, "Ce champ ne doit pas dépasser 1 000 caractères.")
  .default("");

const optionalOther300 = z
  .string()
  .trim()
  .max(300, "Ce champ de précision ne doit pas dépasser 300 caractères.")
  .refine(noHeaderBreaks, { message: headerSafeMessage })
  .default("");

const SKIPPABLE_SECTION_IDS = [
  "section2",
  "section3",
  "section4",
  "section5_6",
] as const;

// --- ÉTAPE 1 (Formulaire court) : « Vous » (6 obligatoires + sexe facultatif) ---
export const step1ShortIdentitySchema = z
  .object({
    full_name: singleLineText(
      2,
      150,
      "Veuillez renseigner votre nom et vos prénoms.",
      "Le nom ne doit pas dépasser 150 caractères."
    ),
    email: emailSchema,
    phone: phoneSchema,
    faculty: singleLineText(
      2,
      150,
      "Veuillez indiquer votre établissement, école ou faculté.",
      "Ce champ ne doit pas dépasser 150 caractères."
    ),
    field_of_study: singleLineText(
      2,
      150,
      "Veuillez indiquer votre filière de formation.",
      "Ce champ ne doit pas dépasser 150 caractères."
    ),
    study_level: z
      .string()
      .refine(
        (val) => (STUDY_LEVEL_OPTIONS as readonly string[]).includes(val),
        {
          message: "Veuillez sélectionner votre niveau d'études.",
        }
      ),
    gender: z
      .union([z.enum(GENDER_OPTIONS), z.literal("")])
      .default(""),
  })
  .strict();

// --- ÉTAPE 2 (Bootcamp court) : « Votre candidature » ---
export const step2ShortBootcampBaseSchema = z
  .object({
    available_all_three_days: z
      .string()
      .refine((v) => v === "Oui" || v === "Non", {
        message: "Veuillez indiquer votre disponibilité pour les trois jours.",
      }),
    participation_mode: z
      .string()
      .refine((v) => v === "avec_idee" || v === "sans_idee", {
        message: "Veuillez choisir votre mode de participation.",
      }),
    domains: z
      .array(z.enum(APPLICATION_DOMAINS))
      .min(1, "Veuillez sélectionner au moins un domaine d'intérêt.")
      .max(3, "Vous pouvez sélectionner 3 domaines maximum."),
    problem_statement: z
      .string()
      .trim()
      .max(400, "La description du problème ne doit pas dépasser 400 caractères.")
      .default(""),
    skills_list: z
      .array(z.enum(BOOTCAMP_SKILLS_OPTIONS))
      .min(1, "Veuillez sélectionner au moins une compétence.")
      .max(
        BOOTCAMP_SKILLS_OPTIONS.length,
        "Trop de compétences sélectionnées."
      ),
    skills_other: z
      .string()
      .trim()
      .max(200, "Ce champ de précision ne doit pas dépasser 200 caractères.")
      .refine(noHeaderBreaks, { message: headerSafeMessage })
      .default(""),
    team_status: z
      .string()
      .refine((v) => v === "seul" || v === "en_equipe", {
        message: "Veuillez préciser si vous candidatez seul(e) ou en équipe.",
      }),
    team_members_names: z
      .string()
      .trim()
      .max(500, "La liste des membres ne doit pas dépasser 500 caractères.")
      .refine(noHeaderBreaks, { message: headerSafeMessage })
      .default(""),
    motivation: z
      .string()
      .trim()
      .min(10, "Expliquez votre motivation en au moins 10 caractères.")
      .max(300, "Ce champ ne doit pas dépasser 300 caractères."),
  })
  .strict();

function validateShortBootcampDetails(
  data: {
    participation_mode: string;
    domains: string[];
    problem_statement: string;
    skills_list: string[];
    skills_other: string;
    team_status: string;
    team_members_names: string;
    available_all_three_days: string;
    motivation: string;
  },
  ctx: z.RefinementCtx,
  pathPrefix: string[] = []
) {
  if (
    data.available_all_three_days !== "Oui" &&
    data.available_all_three_days !== "Non"
  ) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "available_all_three_days"],
      message: "Veuillez indiquer votre disponibilité pour les trois jours.",
    });
  }
  if (
    data.participation_mode !== "avec_idee" &&
    data.participation_mode !== "sans_idee"
  ) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "participation_mode"],
      message: "Veuillez choisir votre mode de participation.",
    });
  }
  if (data.domains.length < 1) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "domains"],
      message: "Veuillez sélectionner au moins un domaine d'intérêt.",
    });
  }
  if (
    data.participation_mode === "avec_idee" &&
    data.problem_statement.trim().length < 10
  ) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "problem_statement"],
      message: "Décrivez le problème en au moins 10 caractères.",
    });
  }
  if (data.skills_list.length < 1) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "skills_list"],
      message: "Veuillez sélectionner au moins une compétence.",
    });
  }
  if (
    data.skills_list.includes("Autres") &&
    data.skills_other.trim().length < 2
  ) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "skills_other"],
      message: "Veuillez préciser vos autres compétences.",
    });
  }
  if (data.team_status !== "seul" && data.team_status !== "en_equipe") {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "team_status"],
      message: "Veuillez préciser si vous candidatez seul(e) ou en équipe.",
    });
  }
  if (
    data.team_status === "en_equipe" &&
    data.team_members_names.trim().length < 2
  ) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "team_members_names"],
      message: "Veuillez indiquer les noms des membres de votre équipe.",
    });
  }
  if (data.motivation.trim().length < 10) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "motivation"],
      message: "Expliquez votre motivation en au moins 10 caractères.",
    });
  }
}

export const step2ShortBootcampSchema =
  step2ShortBootcampBaseSchema.superRefine((data, ctx) => {
    validateShortBootcampDetails(data, ctx);
  });

// --- MODULE FELLOWS (5 questions exactes sur /postuler?profil=fellow) ---
export const fellowModuleBaseSchema = z
  .object({
    q5_1: z
      .union([z.enum(Q5_1_WILLINGNESS_OPTIONS), z.literal("")])
      .default(""),
    q5_2: z
      .array(z.enum(Q5_2_CONTRIBUTION_AREAS_OPTIONS))
      .max(3, "Vous pouvez sélectionner 3 domaines de contribution maximum.")
      .default([]),
    q5_2_other: optionalOther300,
    q5_5: z
      .union([z.enum(Q5_5_WEEKLY_TIME_OPTIONS), z.literal("")])
      .default(""),
    q5_6: z
      .array(z.enum(Q5_6_ROLES_OPTIONS))
      .max(2, "Vous pouvez sélectionner 2 rôles maximum.")
      .default([]),
    q5_6_other: optionalOther300,
    q6_3: z
      .string()
      .trim()
      .max(300, "Ce champ ne doit pas dépasser 300 caractères.")
      .default(""),
  })
  .strict();

function validateFellowModuleDetails(
  data: {
    q5_1: string;
    q5_2: string[];
    q5_2_other: string;
    q5_5: string;
    q5_6: string[];
    q5_6_other: string;
    q6_3: string;
  },
  ctx: z.RefinementCtx,
  pathPrefix: string[] = []
) {
  if (!data.q5_1) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "q5_1"],
      message: "Veuillez préciser votre engagement.",
    });
  }
  if (data.q5_2.length < 1) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "q5_2"],
      message: "Veuillez sélectionner au moins un domaine de contribution.",
    });
  }
  if (data.q5_2.includes("Autres") && data.q5_2_other.trim().length < 2) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "q5_2_other"],
      message: "Veuillez préciser vos autres domaines de contribution.",
    });
  }
  if (!data.q5_5) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "q5_5"],
      message: "Veuillez indiquer votre temps disponible par semaine.",
    });
  }
  if (data.q5_6.length < 1) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "q5_6"],
      message: "Veuillez sélectionner au moins un rôle souhaité.",
    });
  }
  if (data.q5_6.includes("Autre") && data.q5_6_other.trim().length < 2) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "q5_6_other"],
      message: "Veuillez préciser le rôle souhaité.",
    });
  }
  if (data.q6_3.trim().length < 10) {
    ctx.addIssue({
      code: "custom",
      path: [...pathPrefix, "q6_3"],
      message:
        "Décrivez ce que vous aimeriez accomplir avec CIG (min. 10 caractères).",
    });
  }
}

export const step2FellowModuleSchema = fellowModuleBaseSchema.superRefine(
  (data, ctx) => {
    validateFellowModuleDetails(data, ctx);
  }
);

// --- Schéma global strict du formulaire court (client & serveur) ---
export const shortApplicationSchema = z
  .object({
    ...step1ShortIdentitySchema.shape,
    entry_profile: z.enum(["bootcamp", "fellow"]).default("bootcamp"),
    wants_bootcamp: z.boolean(),
    wants_fellow: z.boolean(),
    available_all_three_days: z
      .union([z.enum(["Oui", "Non"]), z.literal("")])
      .default(""),
    participation_mode: z
      .union([z.enum(["avec_idee", "sans_idee"]), z.literal("")])
      .default(""),
    domains: z
      .array(z.enum(APPLICATION_DOMAINS))
      .max(3, "Vous pouvez sélectionner 3 domaines maximum.")
      .default([]),
    problem_statement: z
      .string()
      .trim()
      .max(400, "La description du problème ne doit pas dépasser 400 caractères.")
      .default(""),
    skills_list: z
      .array(z.enum(BOOTCAMP_SKILLS_OPTIONS))
      .max(
        BOOTCAMP_SKILLS_OPTIONS.length,
        "Trop de compétences sélectionnées."
      )
      .default([]),
    skills_other: z
      .string()
      .trim()
      .max(200, "Ce champ de précision ne doit pas dépasser 200 caractères.")
      .refine(noHeaderBreaks, { message: headerSafeMessage })
      .default(""),
    team_status: z
      .union([z.enum(["seul", "en_equipe"]), z.literal("")])
      .default(""),
    team_members_names: z
      .string()
      .trim()
      .max(500, "La liste des membres ne doit pas dépasser 500 caractères.")
      .refine(noHeaderBreaks, { message: headerSafeMessage })
      .default(""),
    motivation: z
      .string()
      .trim()
      .max(300, "Ce champ ne doit pas dépasser 300 caractères.")
      .default(""),
    fellow: fellowModuleBaseSchema.prefault({}),
    consent_privacy: z.boolean().refine((val) => val === true, {
      message:
        "Vous devez accepter la politique de confidentialité pour envoyer votre candidature.",
    }),
    consent_second_edition: z.boolean().default(false),
    honeypot: z.string().max(200).default(""),
    turnstile_token: z.string().max(4096).default(""),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (!data.wants_bootcamp && !data.wants_fellow) {
      ctx.addIssue({
        code: "custom",
        path: ["wants_bootcamp"],
        message: "Sélectionnez au moins le bootcamp ou CIG Innovation Fellows.",
      });
    }

    if (data.wants_bootcamp) {
      validateShortBootcampDetails(
        {
          available_all_three_days: data.available_all_three_days,
          participation_mode: data.participation_mode,
          domains: data.domains,
          problem_statement: data.problem_statement,
          skills_list: data.skills_list,
          skills_other: data.skills_other,
          team_status: data.team_status,
          team_members_names: data.team_members_names,
          motivation: data.motivation,
        },
        ctx
      );
    }

    const hasAnyFellowAnswer = Boolean(
      data.fellow.q5_1 ||
        data.fellow.q5_2.length > 0 ||
        data.fellow.q5_5 ||
        data.fellow.q5_6.length > 0 ||
        data.fellow.q6_3.trim()
    );

    const requiresFellowQuestions =
      (!data.wants_bootcamp && data.wants_fellow) ||
      (data.entry_profile === "fellow" && data.wants_fellow) ||
      hasAnyFellowAnswer;

    if (requiresFellowQuestions) {
      validateFellowModuleDetails(data.fellow, ctx, ["fellow"]);
    }
  });

export type ShortApplicationFormValues = z.input<typeof shortApplicationSchema>;
export type ShortApplicationInput = z.output<typeof shortApplicationSchema>;

// --- Conserve la compatibilité des schémas détaillés (utilisés par l'Étape B) ---
export const step1IdentitySchema = z
  .object({
    full_name: singleLineText(
      2,
      150,
      "Veuillez renseigner votre nom et vos prénoms.",
      "Le nom ne doit pas dépasser 150 caractères."
    ),
    gender: z
      .string()
      .refine((val) => (GENDER_OPTIONS as readonly string[]).includes(val), {
        message: "Veuillez sélectionner une option.",
      }),
    email: emailSchema,
    phone: phoneSchema,
    university: singleLineText(
      2,
      150,
      "Veuillez indiquer votre université.",
      "Ce champ ne doit pas dépasser 150 caractères."
    ),
    faculty: singleLineText(
      2,
      150,
      "Veuillez indiquer votre établissement, école ou faculté.",
      "Ce champ ne doit pas dépasser 150 caractères."
    ),
    field_of_study: singleLineText(
      2,
      150,
      "Veuillez indiquer votre filière de formation.",
      "Ce champ ne doit pas dépasser 150 caractères."
    ),
    study_level: z
      .string()
      .refine(
        (val) => (STUDY_LEVEL_OPTIONS as readonly string[]).includes(val),
        {
          message: "Veuillez sélectionner votre niveau d'études.",
        }
      ),
    academic_year: singleLineText(
      4,
      30,
      "Veuillez préciser l'année académique (ex. 2026-2027).",
      "Ce champ ne doit pas dépasser 30 caractères."
    ),
  })
  .strict();

export const step2BaseSchema = z
  .object({
    available_all_three_days: z
      .string()
      .refine((v) => v === "Oui" || v === "Non", {
        message:
          "Veuillez indiquer votre disponibilité pour les trois jours.",
      }),
    participation_mode: z
      .string()
      .refine((v) => v === "avec_idee" || v === "sans_idee", {
        message: "Veuillez choisir votre mode de participation.",
      }),
    domains: z
      .array(z.enum(APPLICATION_DOMAINS))
      .min(1, "Veuillez sélectionner au moins un domaine d'intérêt.")
      .max(8, "Trop de domaines sélectionnés."),
    problem_statement: z
      .string()
      .trim()
      .min(10, "Décrivez le problème en au moins 10 caractères.")
      .max(600, "La description du problème est limitée à 600 caractères."),
    problem_evidence: z
      .string()
      .trim()
      .min(
        10,
        "Précisez qui rencontre ce problème et comment vous le savez (min. 10 caractères)."
      )
      .max(1000, "Ce champ ne doit pas dépasser 1 000 caractères."),
    solution_idea: optionalText1000,
    skills: z
      .string()
      .trim()
      .min(2, "Indiquez les compétences que vous apportez.")
      .max(1000, "Ce champ ne doit pas dépasser 1 000 caractères."),
    motivation: z
      .string()
      .trim()
      .min(10, "Expliquez votre motivation en au moins 10 caractères.")
      .max(1000, "Ce champ ne doit pas dépasser 1 000 caractères."),
    team_status: z
      .string()
      .refine((v) => v === "seul" || v === "en_equipe", {
        message:
          "Veuillez préciser si vous candidatez seul(e) ou en équipe.",
      }),
    team_members_names: z
      .string()
      .trim()
      .max(500, "La liste des membres ne doit pas dépasser 500 caractères.")
      .default(""),
  })
  .strict();

export const step2BootcampSchema = step2BaseSchema.superRefine((data, ctx) => {
  if (
    data.team_status === "en_equipe" &&
    data.team_members_names.trim().length < 2
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["team_members_names"],
      message: "Veuillez indiquer les noms des membres de votre équipe.",
    });
  }
});

// --- ÉTAPE 3 : Section 2 — Expérience entrepreneuriale (facultatif) ---
export const step3ExperienceSchema = z
  .object({
    q2_1: z.enum(["Oui", "Non", ""]).default(""),
    q2_2: optionalText1000,
    q2_3: optionalText1000,
    q2_4: optionalText1000,
    q2_5: z
      .union([z.enum(Q2_5_PROJECT_STAGE_OPTIONS), z.literal("")])
      .default(""),
    q2_6: z
      .array(z.enum(Q2_6_DIFFICULTIES_OPTIONS))
      .max(Q2_6_DIFFICULTIES_OPTIONS.length)
      .default([]),
    q2_6_other: optionalOther300,
    q2_7: optionalText1000,
    q2_8: z.enum(["Oui", "Non", ""]).default(""),
    q2_9: optionalText1000,
  })
  .strict();

// --- ÉTAPE 4 : Section 3 — Diagnostic de l'écosystème (facultatif) ---
export const step4DiagnosticSchema = z
  .object({
    q3_1: optionalText1000,
    q3_2: z
      .union([z.enum(Q3_2_OPPORTUNITIES_OPTIONS), z.literal("")])
      .default(""),
    q3_3: z
      .array(z.enum(Q3_3_OBSTACLES_OPTIONS))
      .max(Q3_3_OBSTACLES_OPTIONS.length)
      .default([]),
    q3_3_other: optionalOther300,
    q3_4: optionalText1000,
    q3_5: optionalText1000,
    q3_6: optionalText1000,
    q3_7: optionalText1000,
  })
  .strict();

// --- ÉTAPE 5 : Section 4 — Vision de CIG (facultatif) ---
export const step5VisionSchema = z
  .object({
    q4_1: optionalText1000,
    q4_2: optionalText1000,
    q4_3: z
      .array(z.enum(Q4_3_MISSIONS_OPTIONS))
      .max(Q4_3_MISSIONS_OPTIONS.length)
      .default([]),
    q4_4: optionalText1000,
    q4_5: optionalText1000,
  })
  .strict();

// --- ÉTAPE 6 : Sections 5 et 6 — Engagement Fellows & Vision personnelle (facultatif) ---
export const step6FellowsAmbitionSchema = z
  .object({
    q5_1: z
      .union([z.enum(Q5_1_WILLINGNESS_OPTIONS), z.literal("")])
      .default(""),
    q5_2: z
      .array(z.enum(Q5_2_CONTRIBUTION_AREAS_OPTIONS))
      .max(Q5_2_CONTRIBUTION_AREAS_OPTIONS.length)
      .default([]),
    q5_2_other: optionalOther300,
    q5_3: z
      .union([z.enum(Q5_3_FUNDRAISING_OPTIONS), z.literal("")])
      .default(""),
    q5_4: optionalText1000,
    q5_5: z
      .union([z.enum(Q5_5_WEEKLY_TIME_OPTIONS), z.literal("")])
      .default(""),
    q5_6: z
      .array(z.enum(Q5_6_ROLES_OPTIONS))
      .max(Q5_6_ROLES_OPTIONS.length)
      .default([]),
    q5_6_other: optionalOther300,
    q6_1: optionalText1000,
    q6_2: optionalText1000,
    q6_3: optionalText1000,
    q6_4: optionalText1000,
  })
  .strict();

// --- ÉTAPE FINALE : Consentement & sécurité ---
export const finalConsentSchema = z
  .object({
    consent_privacy: z.boolean().refine((val) => val === true, {
      message:
        "Vous devez accepter la politique de confidentialité pour envoyer votre candidature.",
    }),
    consent_second_edition: z.boolean().default(false),
    skipped_sections: z
      .array(z.enum(SKIPPABLE_SECTION_IDS))
      .max(SKIPPABLE_SECTION_IDS.length)
      .default([]),
    honeypot: z.string().max(200).default(""),
    turnstile_token: z.string().max(4096).default(""),
  })
  .strict();

// Schéma complet historique conservé pour les types de l'Étape B
export const legacyFullApplicationSchema = z
  .object({
    ...step1IdentitySchema.shape,
    ...step2BaseSchema.shape,
    section2: step3ExperienceSchema.prefault({}),
    section3: step4DiagnosticSchema.prefault({}),
    section4: step5VisionSchema.prefault({}),
    section5_6: step6FellowsAmbitionSchema.prefault({}),
    ...finalConsentSchema.shape,
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.team_status === "en_equipe" &&
      (data.team_members_names ?? "").trim().length < 2
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["team_members_names"],
        message: "Veuillez indiquer les noms des membres de votre équipe.",
      });
    }
  });

export type LegacyFullApplicationFormValues = z.input<
  typeof legacyFullApplicationSchema
>;
export type LegacyFullApplicationInput = z.output<
  typeof legacyFullApplicationSchema
>;

// --- Formulaire Partenaires ---
export const partnerInquirySchema = z
  .object({
    organization_name: singleLineText(
      2,
      150,
      "Veuillez renseigner le nom de votre organisation.",
      "Ce champ ne doit pas dépasser 150 caractères."
    ),
    sector: singleLineText(
      2,
      150,
      "Veuillez indiquer votre secteur d'activité.",
      "Ce champ ne doit pas dépasser 150 caractères."
    ),
    contact_name: singleLineText(
      2,
      150,
      "Veuillez renseigner votre nom complet.",
      "Ce champ ne doit pas dépasser 150 caractères."
    ),
    contact_role: singleLineText(
      2,
      150,
      "Veuillez indiquer votre fonction.",
      "Ce champ ne doit pas dépasser 150 caractères."
    ),
    email: emailSchema,
    phone: phoneSchema,
    support_types: z
      .array(z.enum(PARTNER_SUPPORT_OPTIONS))
      .min(1, "Veuillez choisir au moins un type de soutien.")
      .max(PARTNER_SUPPORT_OPTIONS.length),
    message: z
      .string()
      .trim()
      .min(10, "Décrivez brièvement votre proposition (min. 10 caractères).")
      .max(2000, "Le message ne doit pas dépasser 2 000 caractères."),
    consent_privacy: z.boolean().refine((val) => val === true, {
      message: "Veuillez accepter le traitement de vos coordonnées.",
    }),
    honeypot: z.string().max(200).default(""),
    turnstile_token: z.string().max(4096).default(""),
  })
  .strict();

export type PartnerInquiryFormValues = z.input<typeof partnerInquirySchema>;
export type PartnerInquiryInput = z.output<typeof partnerInquirySchema>;

// --- Exercice des droits APDP / confidentialité (/confidentialite) ---
export const PRIVACY_REQUEST_TYPES = [
  "access",
  "rectification",
  "deletion",
  "opposition",
] as const;

export const privacyRequestSchema = z
  .object({
    full_name: singleLineText(
      2,
      150,
      "Veuillez indiquer votre nom complet.",
      "Le nom ne doit pas dépasser 150 caractères."
    ),
    email: emailSchema,
    request_type: z.enum(PRIVACY_REQUEST_TYPES, {
      message: "Veuillez sélectionner le type de demande.",
    }),
    details: z
      .string()
      .trim()
      .min(10, "Précisez votre demande en au moins 10 caractères.")
      .max(1500, "La description ne doit pas dépasser 1 500 caractères."),
    honeypot: z.string().max(200).default(""),
    turnstile_token: z.string().max(4096).default(""),
  })
  .strict();

export type PrivacyRequestFormValues = z.input<typeof privacyRequestSchema>;
export type PrivacyRequestInput = z.output<typeof privacyRequestSchema>;

// --- Mises à jour & Authentification Admin ---
const validStatuses = APPLICATION_STATUS_OPTIONS.map((s) => s.value) as [
  string,
  ...string[],
];
const validPartnerStatuses = PARTNER_STATUS_OPTIONS.map((s) => s.value) as [
  string,
  ...string[],
];
const validAdminTags = ADMIN_TAGS.map((t) => t.value) as [string, ...string[]];

export const adminApplicationUpdateSchema = z
  .object({
    status: z.enum(validStatuses),
    admin_tags: z.array(z.enum(validAdminTags)).max(5),
    internal_notes: z.string().trim().max(5000).default(""),
  })
  .strict();

export const adminPartnerUpdateSchema = z
  .object({
    status: z.enum(validPartnerStatuses),
    internal_notes: z.string().trim().max(5000).default(""),
  })
  .strict();

export const adminDecisionEmailSchema = z
  .object({
    subject: singleLineText(
      3,
      200,
      "L'objet est requis.",
      "L'objet ne doit pas dépasser 200 caractères."
    ),
    body: z
      .string()
      .trim()
      .min(10, "Le contenu du message est requis.")
      .max(5000, "Le message ne doit pas dépasser 5 000 caractères."),
    decision_status: z.enum([...validStatuses, "custom"]).optional(),
  })
  .strict();

export const adminLoginSchema = z
  .object({
    email: emailSchema,
    password: z
      .string()
      .min(6, "Mot de passe invalide.")
      .max(256, "Mot de passe trop long."),
    next: z.string().max(200).optional(),
  })
  .strict();

export const adminMfaVerifySchema = z
  .object({
    factorId: z
      .string()
      .trim()
      .regex(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
        "Identifiant de facteur MFA invalide."
      ),
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Le code doit contenir exactement 6 chiffres."),
  })
  .strict();

const SAFE_DATA_IMAGE_REGEX =
  /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const ALLOWED_IMAGE_EXT_REGEX = /\.(png|jpe?g|webp)$/i;
const FORBIDDEN_IMAGE_EXT_REGEX = /\.(svgz?|html?|xhtml|js|mjs|cjs|css|pdf|xml|txt)$/i;

function isSafeImageReference(val: string): boolean {
  if (!val) return true;
  if (SAFE_DATA_IMAGE_REGEX.test(val)) {
    return val.length <= 145_000;
  }
  if (val.length > 500 || /\s/.test(val)) return false;
  try {
    const u = new URL(val);
    if (u.protocol !== "https:") return false;
    if (FORBIDDEN_IMAGE_EXT_REGEX.test(u.pathname)) return false;
    const lastSeg = u.pathname.split("/").pop() ?? "";
    if (lastSeg.includes(".") && !ALLOWED_IMAGE_EXT_REGEX.test(lastSeg)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function normalizeHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && trimmed.includes(".")) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

function isSafeHttpUrl(val: string): boolean {
  const normalized = normalizeHttpUrl(val);
  if (!normalized) return true;
  if (normalized.length > 500 || /\s/.test(normalized)) return false;
  try {
    const u = new URL(normalized);
    return (
      (u.protocol === "https:" || u.protocol === "http:") &&
      u.hostname.includes(".")
    );
  } catch {
    return false;
  }
}

export const adminMentorSchema = z
  .object({
    full_name: singleLineText(
      2,
      120,
      "Le nom complet du mentor est requis (min. 2 caractères).",
      "Le nom ne doit pas dépasser 120 caractères."
    ),
    role: singleLineText(
      2,
      140,
      "Le rôle ou la fonction est requis (min. 2 caractères).",
      "La fonction ne doit pas dépasser 140 caractères."
    ),
    organization: z
      .string()
      .trim()
      .max(140, "L'organisation ne doit pas dépasser 140 caractères.")
      .refine(noHeaderBreaks, { message: headerSafeMessage })
      .default(""),
    bio: z
      .string()
      .trim()
      .max(2000, "L'historique ne doit pas dépasser 2 000 caractères.")
      .default(""),
    photo_url: z
      .string()
      .trim()
      .max(145_000, "La photo sélectionnée est trop volumineuse (max 100 Ko compressé).")
      .refine(isSafeImageReference, {
        message:
          "Format photo refusé : PNG, JPEG ou WebP uniquement (carré 1:1 recommandé).",
      })
      .default(""),
    display_order: z.coerce
      .number()
      .int()
      .min(0, "L'ordre doit être positif.")
      .max(1000, "L'ordre ne doit pas dépasser 1000.")
      .default(0),
    is_published: z.boolean().default(true),
  })
  .strict();

export const adminPartnerShowcaseSchema = z
  .object({
    name: singleLineText(
      2,
      140,
      "Le nom de l'entreprise ou institution est requis (min. 2 caractères).",
      "Le nom ne doit pas dépasser 140 caractères."
    ),
    sector: z
      .string()
      .trim()
      .max(120, "Le secteur ne doit pas dépasser 120 caractères.")
      .refine(noHeaderBreaks, { message: headerSafeMessage })
      .default(""),
    contribution: z
      .string()
      .trim()
      .max(180, "La description ne doit pas dépasser 180 caractères.")
      .refine(noHeaderBreaks, { message: headerSafeMessage })
      .default(""),
    logo_url: z
      .string()
      .trim()
      .max(145_000, "Le logo sélectionné est trop volumineux (max 100 Ko compressé).")
      .refine(isSafeImageReference, {
        message:
          "Format logo refusé : PNG, JPEG ou WebP uniquement (format 2:1 ou carré).",
      })
      .default(""),
    website_url: z
      .string()
      .trim()
      .max(500, "L'adresse du site ne doit pas dépasser 500 caractères.")
      .refine(isSafeHttpUrl, {
        message: "URL invalide (ex. https://organisation.bj).",
      })
      .transform(normalizeHttpUrl)
      .default(""),
    display_order: z.coerce
      .number()
      .int()
      .min(0, "L'ordre doit être positif.")
      .max(1000, "L'ordre ne doit pas dépasser 1000.")
      .default(0),
    is_published: z.boolean().default(true),
  })
  .strict();

// --- ÉTAPE B : Suite du dossier (/suite/[token]) & sélection admin ---
export const followupPresenceSchema = z
  .object({
    confirm_attendance: z.enum(["Oui", "Non"], {
      message: "Veuillez confirmer ou non votre présence aux 3 jours.",
    }),
    withdrawal_reason: z
      .string()
      .trim()
      .max(200, "Le motif ne doit pas dépasser 200 caractères.")
      .refine(noHeaderBreaks, { message: headerSafeMessage })
      .default(""),
    special_needs: z
      .string()
      .trim()
      .max(200, "Ce champ ne doit pas dépasser 200 caractères.")
      .default(""),
  })
  .strict();

export const followupParcoursSchema = z
  .object({
    q2_1: z.enum(["Oui", "Non", ""]).default(""),
    q2_2: z
      .string()
      .trim()
      .max(400, "La présentation ne doit pas dépasser 400 caractères.")
      .default(""),
    q2_5: z
      .union([z.enum(Q2_5_PROJECT_STAGE_OPTIONS), z.literal("")])
      .default(""),
    q2_6: z
      .array(z.enum(Q2_6_DIFFICULTIES_OPTIONS))
      .max(3, "Vous pouvez sélectionner 3 difficultés maximum.")
      .default([]),
    q2_6_other: optionalOther300,
  })
  .strict();

export const followupRegardSchema = z
  .object({
    q3_3: z
      .array(z.enum(Q3_3_OBSTACLES_OPTIONS))
      .max(3, "Vous pouvez sélectionner 3 obstacles maximum.")
      .default([]),
    q3_3_other: optionalOther300,
    q4_3: z
      .array(z.enum(Q4_3_MISSIONS_OPTIONS))
      .max(3, "Vous pouvez sélectionner 3 missions maximum.")
      .default([]),
    q3_change: z
      .string()
      .trim()
      .max(300, "Ce champ ne doit pas dépasser 300 caractères.")
      .default(""),
  })
  .strict();

export function buildFollowupSubmissionSchema(flags: {
  requiresPresence: boolean;
  requiresFellow: boolean;
}) {
  const securityShape = {
    honeypot: z.string().max(200).default(""),
    turnstile_token: z.string().max(4096).default(""),
  };

  if (flags.requiresPresence && flags.requiresFellow) {
    return z
      .object({
        presence: followupPresenceSchema,
        parcours: followupParcoursSchema.prefault({}),
        regard: followupRegardSchema.prefault({}),
        fellow: step2FellowModuleSchema,
        ...securityShape,
      })
      .strict();
  }

  if (flags.requiresPresence) {
    return z
      .object({
        presence: followupPresenceSchema,
        parcours: followupParcoursSchema.prefault({}),
        regard: followupRegardSchema.prefault({}),
        ...securityShape,
      })
      .strict();
  }

  if (flags.requiresFellow) {
    return z
      .object({
        parcours: followupParcoursSchema.prefault({}),
        regard: followupRegardSchema.prefault({}),
        fellow: step2FellowModuleSchema,
        ...securityShape,
      })
      .strict();
  }

  return z
    .object({
      parcours: followupParcoursSchema.prefault({}),
      regard: followupRegardSchema.prefault({}),
      ...securityShape,
    })
    .strict();
}

export const adminApplicationIdSchema = z
  .object({
    applicationId: z
      .string()
      .uuid("Identifiant de candidature invalide."),
  })
  .strict();

export const adminBulkRetainSchema = z
  .object({
    applicationIds: z
      .array(z.string().uuid("Identifiant de candidature invalide."))
      .min(1, "Sélectionnez au moins un candidat.")
      .max(50, "Maximum 50 candidats par action groupée."),
  })
  .strict();
