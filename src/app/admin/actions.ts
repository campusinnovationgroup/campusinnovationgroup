"use server";

import { revalidatePath } from "next/cache";
import { verifyAdminActionRequest } from "@/lib/admin-auth";
import {
  adminApplicationIdSchema,
  adminBulkRetainSchema,
} from "@/lib/validation";
import {
  bulkRetainApplicationsServer,
  cancelSelectionServer,
  resendSelectionEmailServer,
  retainApplicationServer,
  type RetainOutcome,
} from "@/lib/followups-service";

export async function retainApplicationAction(input: {
  applicationId: string;
}): Promise<RetainOutcome> {
  const auth = await verifyAdminActionRequest();
  if (!auth.authorized) {
    return {
      ok: false,
      applicationId: input?.applicationId ?? "",
      outcome: "error",
      message: auth.error,
    };
  }

  const parsed = adminApplicationIdSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      applicationId: "",
      outcome: "error",
      message: "Identifiant de dossier invalide.",
    };
  }

  const result = await retainApplicationServer({
    applicationId: parsed.data.applicationId,
    adminUserId: auth.user.id,
    adminEmail: auth.email,
    ipAddress: auth.ip,
  });

  revalidatePath("/admin");
  revalidatePath(`/admin/candidats/${parsed.data.applicationId}`);
  return result;
}

export async function resendSelectionEmailAction(input: {
  applicationId: string;
}): Promise<RetainOutcome> {
  const auth = await verifyAdminActionRequest();
  if (!auth.authorized) {
    return {
      ok: false,
      applicationId: input?.applicationId ?? "",
      outcome: "error",
      message: auth.error,
    };
  }

  const parsed = adminApplicationIdSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      applicationId: "",
      outcome: "error",
      message: "Identifiant de dossier invalide.",
    };
  }

  const result = await resendSelectionEmailServer({
    applicationId: parsed.data.applicationId,
    adminUserId: auth.user.id,
    adminEmail: auth.email,
    ipAddress: auth.ip,
  });

  revalidatePath("/admin");
  revalidatePath(`/admin/candidats/${parsed.data.applicationId}`);
  return result;
}

export async function cancelSelectionAction(input: {
  applicationId: string;
}): Promise<{
  ok: boolean;
  restoredStatus?: string;
  message: string;
}> {
  const auth = await verifyAdminActionRequest();
  if (!auth.authorized) {
    return {
      ok: false,
      message: auth.error,
    };
  }

  const parsed = adminApplicationIdSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Identifiant de dossier invalide.",
    };
  }

  const result = await cancelSelectionServer({
    applicationId: parsed.data.applicationId,
    adminUserId: auth.user.id,
    adminEmail: auth.email,
    ipAddress: auth.ip,
  });

  revalidatePath("/admin");
  revalidatePath(`/admin/candidats/${parsed.data.applicationId}`);
  return result;
}

export async function bulkRetainApplicationsAction(input: {
  applicationIds: string[];
}): Promise<{
  ok: boolean;
  error?: string;
  results?: Array<{
    applicationId: string;
    fullName: string;
    email: string;
    outcome: RetainOutcome["outcome"];
    message: string;
  }>;
}> {
  const auth = await verifyAdminActionRequest();
  if (!auth.authorized) {
    return {
      ok: false,
      error: auth.error,
    };
  }

  const parsed = adminBulkRetainSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ??
        "Sélection invalide (maximum 50 candidats).",
    };
  }

  const res = await bulkRetainApplicationsServer({
    applicationIds: parsed.data.applicationIds,
    adminUserId: auth.user.id,
    adminEmail: auth.email,
    ipAddress: auth.ip,
  });

  revalidatePath("/admin");
  return res;
}
