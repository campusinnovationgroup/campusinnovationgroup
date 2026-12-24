import { getSupabaseServiceConfig } from "@/lib/supabase/config";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { UUID_REGEX } from "@/lib/request-security";
import type {
  MentorRow,
  PartnerShowcaseRow,
  PublicMentorItem,
  PublicPartnerItem,
} from "@/lib/types";

export interface ShowcaseDataResult {
  mentors: PublicMentorItem[];
  partners: PublicPartnerItem[];
}

export interface AdminShowcaseResult {
  mentors: MentorRow[];
  partners: PartnerShowcaseRow[];
  schemaMissing: boolean;
}

function isMissingRelationError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === "42P01" ||
    err.code === "PGRST205" ||
    /Could not find the table/i.test(err.message ?? "")
  );
}

/**
 * Charge les mentors et entreprises partenaires publiés pour l'affichage public
 * côté serveur uniquement (clé service_role, zéro lecture directe anonyme).
 * En cas d'absence temporaire des tables avant migration, retourne des listes vides
 * sans bloquer l'affichage de la page d'accueil.
 */
export async function getPublishedShowcase(): Promise<ShowcaseDataResult> {
  const { url, serviceRoleKey } = getSupabaseServiceConfig();
  if (!url || !serviceRoleKey) {
    return { mentors: [], partners: [] };
  }

  try {
    const supabase = getSupabaseServiceClient();
    const [mentorsRes, partnersRes] = await Promise.all([
      supabase
        .from("mentors")
        .select("id, full_name, role, organization, bio, photo_url")
        .eq("is_published", true)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("partners")
        .select("id, name, sector, contribution, logo_url, website_url")
        .eq("is_published", true)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true }),
    ]);

    if (mentorsRes.error && !isMissingRelationError(mentorsRes.error)) {
      console.error("[Showcase] Lecture mentors:", mentorsRes.error.code ?? "err");
    }
    if (partnersRes.error && !isMissingRelationError(partnersRes.error)) {
      console.error("[Showcase] Lecture partners:", partnersRes.error.code ?? "err");
    }

    return {
      mentors: (mentorsRes.data ?? []) as PublicMentorItem[],
      partners: (partnersRes.data ?? []) as PublicPartnerItem[],
    };
  } catch {
    console.error("[Showcase] Exception lecture vitrine publique.");
    return { mentors: [], partners: [] };
  }
}

export async function getPublishedMentorById(
  id: string
): Promise<PublicMentorItem | null> {
  if (!UUID_REGEX.test(id)) {
    return null;
  }
  const { url, serviceRoleKey } = getSupabaseServiceConfig();
  if (!url || !serviceRoleKey) {
    return null;
  }
  try {
    const supabase = getSupabaseServiceClient();
    const { data, error } = await supabase
      .from("mentors")
      .select("id, full_name, role, organization, bio, photo_url")
      .eq("id", id)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !data) {
      return null;
    }
    return data as PublicMentorItem;
  } catch {
    return null;
  }
}

export async function getAdminShowcaseRecords(): Promise<AdminShowcaseResult> {
  try {
    const supabase = getSupabaseServiceClient();
    const [mentorsRes, partnersRes] = await Promise.all([
      supabase
        .from("mentors")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("partners")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true }),
    ]);

    const schemaMissing =
      isMissingRelationError(mentorsRes.error) ||
      isMissingRelationError(partnersRes.error);

    return {
      mentors: (mentorsRes.data ?? []) as MentorRow[],
      partners: (partnersRes.data ?? []) as PartnerShowcaseRow[],
      schemaMissing,
    };
  } catch {
    return { mentors: [], partners: [], schemaMissing: true };
  }
}
