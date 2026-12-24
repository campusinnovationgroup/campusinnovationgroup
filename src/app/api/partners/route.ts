import { NextResponse } from "next/server";
import {
  handleStrictCorsPreflight,
  validateCsrfOrigin,
} from "@/lib/request-security";

export function OPTIONS(request: Request) {
  return handleStrictCorsPreflight(request);
}

/**
 * Les partenariats et mentions d'entreprises sont gérés directement par l'administration
 * depuis /admin/partenaires : aucun formulaire public n'est ouvert à l'écriture anonyme.
 */
export async function POST(request: Request) {
  const csrf = validateCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json(
      { ok: false, error: csrf.error },
      { status: 403 }
    );
  }

  return NextResponse.json(
    {
      ok: false,
      error:
        "Aucun formulaire public n'est ouvert pour les partenaires. Les organisations sont enregistrées directement par l'équipe CIG.",
    },
    { status: 410 }
  );
}
