import type { AdminTag, ApplicationStatus, PartnerStatus } from "@/lib/form-options";

export interface Section2Experience {
  q2_1?: "Oui" | "Non" | "";
  q2_2?: string;
  q2_3?: string;
  q2_4?: string;
  q2_5?: string;
  q2_6?: string[];
  q2_6_other?: string;
  q2_7?: string;
  q2_8?: "Oui" | "Non" | "";
  q2_9?: string;
}

export interface Section3Diagnostic {
  q3_1?: string;
  q3_2?: string;
  q3_3?: string[];
  q3_3_other?: string;
  q3_4?: string;
  q3_5?: string;
  q3_6?: string;
  q3_7?: string;
}

export interface Section4Vision {
  q4_1?: string;
  q4_2?: string;
  q4_3?: string[];
  q4_4?: string;
  q4_5?: string;
}

export interface Section5Fellows {
  q5_1?: string;
  q5_2?: string[];
  q5_2_other?: string;
  q5_3?: string;
  q5_4?: string;
  q5_5?: string;
  q5_6?: string[];
  q5_6_other?: string;
}

export interface Section6Ambition {
  q6_1?: string;
  q6_2?: string;
  q6_3?: string;
  q6_4?: string;
}

export interface ApplicationRow {
  id: string;
  created_at: string;
  updated_at: string;
  wants_bootcamp?: boolean;
  wants_fellow?: boolean;
  full_name: string;
  gender: string | null;
  email: string;
  phone: string;
  university: string;
  faculty: string;
  field_of_study: string;
  study_level: string;
  academic_year: string;
  available_all_three_days: boolean | null;
  participation_mode: "avec_idee" | "sans_idee" | "" | null;
  domains: string[];
  problem_statement: string;
  problem_evidence: string | null;
  solution_idea: string;
  skills: string;
  skills_list?: string[];
  skills_other?: string;
  motivation: string;
  team_status: "seul" | "en_equipe" | "" | null;
  team_members_names: string;
  section2_experience: Section2Experience;
  section3_diagnostic: Section3Diagnostic;
  section4_vision: Section4Vision;
  section5_fellows: Section5Fellows;
  section6_ambition: Section6Ambition;
  skipped_sections: string[];
  fellow_willingness: string | null;
  consent_privacy: boolean;
  consent_second_edition: boolean;
  consent_at: string;
  status: ApplicationStatus;
  admin_tags: AdminTag[];
  internal_notes: string;
}

export interface PartnerInquiryRow {
  id: string;
  created_at: string;
  updated_at: string;
  organization_name: string;
  sector: string;
  contact_name: string;
  contact_role: string;
  email: string;
  phone: string;
  support_types: string[];
  message: string;
  consent_privacy: boolean;
  status: PartnerStatus;
  internal_notes: string;
}

export interface AdminAuditLogRow {
  id: string;
  created_at: string;
  admin_user_id: string | null;
  admin_email: string;
  action: string;
  target_type: string;
  target_id: string | null;
  metadata: Record<string, unknown>;
  ip_address: string | null;
}

export interface EmailLogRow {
  id: string;
  created_at: string;
  application_id: string;
  sent_by_email: string;
  recipient_email: string;
  subject: string;
  body_preview: string;
  decision_status: string | null;
  provider_message_id: string | null;
}

export interface MentorRow {
  id: string;
  created_at: string;
  updated_at: string;
  full_name: string;
  role: string;
  organization: string;
  bio: string;
  photo_url: string;
  display_order: number;
  is_published: boolean;
}

export interface PartnerShowcaseRow {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  sector: string;
  contribution: string;
  logo_url: string;
  website_url: string;
  display_order: number;
  is_published: boolean;
}

export interface PublicMentorItem {
  id: string;
  full_name: string;
  role: string;
  organization: string;
  bio: string;
  photo_url: string;
}

export interface PublicPartnerItem {
  id: string;
  name: string;
  sector: string;
  contribution: string;
  logo_url: string;
  website_url: string;
}

export interface FollowupAnswers {
  presence?: {
    confirm_attendance?: "Oui" | "Non";
    withdrawal_reason?: string;
    special_needs?: string;
  };
  parcours?: {
    q2_1?: "Oui" | "Non" | "";
    q2_2?: string;
    q2_5?: string;
    q2_6?: string[];
    q2_6_other?: string;
  };
  regard?: {
    q3_3?: string[];
    q3_3_other?: string;
    q4_3?: string[];
    q3_change?: string;
  };
  fellow?: {
    q5_1?: string;
    q5_2?: string[];
    q5_2_other?: string;
    q5_5?: string;
    q5_6?: string[];
    q5_6_other?: string;
    q6_3?: string;
  };
}

export interface ApplicationFollowupRow {
  id: string;
  created_at: string;
  updated_at: string;
  application_id: string;
  token_hash: string | null;
  token_expires_at: string;
  sent_at: string;
  sent_by: string;
  resend_count: number;
  opened_at: string | null;
  completed_at: string | null;
  answers: FollowupAnswers;
  withdrawn: boolean;
  previous_status: string;
}

export interface SelectionEmailLogRow {
  id: string;
  created_at: string;
  application_id: string;
  type: "selection";
  sent_at: string;
  sent_by: string;
  provider_message_id: string | null;
  statut: "envoye" | "echec";
  erreur: string;
}
