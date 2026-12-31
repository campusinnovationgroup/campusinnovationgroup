import crypto from "node:crypto";

const TOKEN_BYTES = 32;
const TOKEN_FORMAT_REGEX = /^[A-Za-z0-9_-]{32,128}$/;

export function generateFollowupToken(): {
  token: string;
  tokenHash: string;
} {
  const token = crypto.randomBytes(TOKEN_BYTES).toString("base64url");
  const tokenHash = hashFollowupToken(token);
  return { token, tokenHash };
}

export function hashFollowupToken(token: string): string {
  return crypto.createHash("sha256").update(token, "utf8").digest("hex");
}

export function isValidFollowupTokenSyntax(token: string): boolean {
  return typeof token === "string" && TOKEN_FORMAT_REGEX.test(token.trim());
}

/**
 * Comparaison en temps constant des empreintes SHA-256 hexadécimales.
 */
export function verifyTokenHashConstantTime(
  storedHash: string | null | undefined,
  candidateHash: string
): boolean {
  if (
    !storedHash ||
    !/^[a-f0-9]{64}$/i.test(storedHash) ||
    !/^[a-f0-9]{64}$/i.test(candidateHash)
  ) {
    return false;
  }
  const a = Buffer.from(storedHash.toLowerCase(), "hex");
  const b = Buffer.from(candidateHash.toLowerCase(), "hex");
  if (a.length !== b.length || a.length !== 32) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

/**
 * Masque systématiquement un jeton pour les journaux serveur et traces d'erreur.
 */
export function maskSecretToken(token: string | null | undefined): string {
  if (!token || typeof token !== "string") return "[aucun]";
  const clean = token.trim();
  if (clean.length <= 8) return "[masqué]";
  return `${clean.slice(0, 4)}…[masqué]`;
}
