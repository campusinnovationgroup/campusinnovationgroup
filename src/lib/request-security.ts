import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";

export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const DEFAULT_MAX_JSON_BODY_BYTES = 65_536; // 64 Ko

/**
 * Indique si la requête HTTP entrante est transportée en HTTPS
 * (en production Vercel/reverse-proxy ou directement en HTTPS).
 */
export function isHttpsRequest(request: Request): boolean {
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto) {
    return forwardedProto === "https";
  }
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return process.env.VERCEL === "1";
  }
}

function getAllowedOriginsForRequest(request: Request): Set<string> {
  const allowed = new Set<string>();

  try {
    allowed.add(new URL(siteConfig.url).origin.toLowerCase());
  } catch {
    // Ignore invalid fallback URL
  }

  const host = (
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    ""
  )
    .split(",")[0]
    ?.trim()
    .toLowerCase();

  if (host) {
    allowed.add(`https://${host}`);
    if (!isHttpsRequest(request)) {
      allowed.add(`http://${host}`);
    }
    // Tolère localhost / 127.0.0.1 uniquement hors Vercel
    if (
      process.env.VERCEL !== "1" &&
      (host.startsWith("localhost") || host.startsWith("127.0.0.1"))
    ) {
      allowed.add(`http://${host}`);
    }
  }

  if (process.env.VERCEL_URL) {
    allowed.add(`https://${process.env.VERCEL_URL.trim().toLowerCase()}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    allowed.add(
      `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim().toLowerCase()}`
    );
  }

  return allowed;
}

export function isOriginAllowed(
  originHeader: string | null,
  request: Request
): boolean {
  if (!originHeader || originHeader === "null") {
    return false;
  }
  try {
    const parsedOrigin = new URL(originHeader).origin.toLowerCase();
    const allowed = getAllowedOriginsForRequest(request);
    return allowed.has(parsedOrigin);
  } catch {
    return false;
  }
}

/**
 * Vérifie l'en-tête Origin / Host / Sec-Fetch-Site sur toute route modifiant des données.
 * Rejette toute requête cross-site explicite (protection CSRF en complément de SameSite).
 */
export function validateCsrfOrigin(
  request: Request
): { ok: true } | { ok: false; error: string } {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const secFetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();

  if (secFetchSite && secFetchSite === "cross-site") {
    return { ok: false, error: "Requête cross-site refusée." };
  }

  if (origin !== null) {
    if (!isOriginAllowed(origin, request)) {
      return { ok: false, error: "Origine de la requête non autorisée." };
    }
    return { ok: true };
  }

  if (referer) {
    if (!isOriginAllowed(referer, request)) {
      return { ok: false, error: "Référent de la requête non autorisé." };
    }
    return { ok: true };
  }

  // En environnement navigateur sans Origin ni Referer, seul SameSite / appel serveur direct sans Origin reste permis si Sec-Fetch-Site n'est pas cross-site.
  return { ok: true };
}

/**
 * Contrôle strict d'origine pour les Server Actions / actions sensibles d'administration.
 * Exige un en-tête Origin ou Referer correspondant à l'hôte (et rejette tout sec-fetch-site cross-site).
 */
export function validateAdminMutationHeaders(
  headerList: Headers
): { ok: true } | { ok: false; error: string } {
  const syntheticReq = new Request(siteConfig.url, {
    method: "POST",
    headers: headerList,
  });
  const baseCheck = validateCsrfOrigin(syntheticReq);
  if (!baseCheck.ok) {
    return baseCheck;
  }

  const origin = headerList.get("origin");
  const referer = headerList.get("referer");
  if (!origin && !referer) {
    return {
      ok: false,
      error: "En-tête Origin manquant pour cette action d'administration.",
    };
  }

  return { ok: true };
}

/**
 * Construit les en-têtes CORS sans jamais exposer d'origine joker (*).
 */
export function buildStrictCorsHeaders(
  request: Request
): Record<string, string> {
  const origin = request.headers.get("origin");
  const headers: Record<string, string> = {
    Vary: "Origin",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (origin && isOriginAllowed(origin, request)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Credentials"] = "true";
  }

  return headers;
}

export function handleStrictCorsPreflight(request: Request): NextResponse {
  const origin = request.headers.get("origin");
  if (origin && !isOriginAllowed(origin, request)) {
    return NextResponse.json(
      { ok: false, error: "Origine CORS refusée." },
      { status: 403, headers: { Vary: "Origin" } }
    );
  }
  return new NextResponse(null, {
    status: 204,
    headers: buildStrictCorsHeaders(request),
  });
}

export type JsonReadResult =
  | { ok: true; data: unknown }
  | { ok: false; status: 400 | 413 | 415; error: string };

/**
 * Lit un corps JSON en imposant un plafond strict d'octets avant parsing.
 */
export async function readJsonBodyWithLimit(
  request: Request,
  maxBytes: number = DEFAULT_MAX_JSON_BODY_BYTES
): Promise<JsonReadResult> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (contentType && !contentType.includes("application/json")) {
    return {
      ok: false,
      status: 415,
      error: "Type de contenu non supporté (application/json requis).",
    };
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: "La taille de la requête dépasse la limite autorisée.",
      };
    }
  }

  let rawText = "";
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      status: 400,
      error: "Impossible de lire le corps de la requête.",
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return {
      ok: false,
      status: 413,
      error: "La taille de la requête dépasse la limite autorisée.",
    };
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        ok: false,
        status: 400,
        error: "Format JSON attendu : objet.",
      };
    }
    return { ok: true, data: parsed };
  } catch {
    return {
      ok: false,
      status: 400,
      error: "Format de requête JSON invalide.",
    };
  }
}
