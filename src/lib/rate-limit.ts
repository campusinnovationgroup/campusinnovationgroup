import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export type RateLimitScope =
  | "application"
  | "partner"
  | "privacy"
  | "admin_login"
  | "admin_mfa"
  | "admin_export"
  | "admin_email"
  | "suite_view"
  | "suite_submit";

interface RateLimitCheckResult {
  allowed: boolean;
  retryAfterSeconds?: number;
}

interface PolicyConfig {
  ipMax: number;
  ipWindowSec: number;
  ipWindowText: "15 m";
  idMax: number;
  idWindowSec: number;
  idWindowText: "15 m" | "1 h";
}

const POLICIES: Record<RateLimitScope, PolicyConfig> = {
  application: {
    ipMax: 5,
    ipWindowSec: 15 * 60,
    ipWindowText: "15 m",
    idMax: 3,
    idWindowSec: 60 * 60,
    idWindowText: "1 h",
  },
  partner: {
    ipMax: 5,
    ipWindowSec: 15 * 60,
    ipWindowText: "15 m",
    idMax: 3,
    idWindowSec: 60 * 60,
    idWindowText: "1 h",
  },
  privacy: {
    ipMax: 5,
    ipWindowSec: 15 * 60,
    ipWindowText: "15 m",
    idMax: 3,
    idWindowSec: 60 * 60,
    idWindowText: "1 h",
  },
  admin_login: {
    ipMax: 5,
    ipWindowSec: 15 * 60,
    ipWindowText: "15 m",
    idMax: 5,
    idWindowSec: 15 * 60,
    idWindowText: "15 m",
  },
  admin_mfa: {
    ipMax: 5,
    ipWindowSec: 15 * 60,
    ipWindowText: "15 m",
    idMax: 5,
    idWindowSec: 15 * 60,
    idWindowText: "15 m",
  },
  admin_export: {
    ipMax: 20,
    ipWindowSec: 15 * 60,
    ipWindowText: "15 m",
    idMax: 20,
    idWindowSec: 15 * 60,
    idWindowText: "15 m",
  },
  admin_email: {
    ipMax: 30,
    ipWindowSec: 15 * 60,
    ipWindowText: "15 m",
    idMax: 30,
    idWindowSec: 15 * 60,
    idWindowText: "15 m",
  },
  suite_view: {
    ipMax: 30,
    ipWindowSec: 15 * 60,
    ipWindowText: "15 m",
    idMax: 30,
    idWindowSec: 15 * 60,
    idWindowText: "15 m",
  },
  suite_submit: {
    ipMax: 5,
    ipWindowSec: 15 * 60,
    ipWindowText: "15 m",
    idMax: 5,
    idWindowSec: 15 * 60,
    idWindowText: "15 m",
  },
};

// Repli mémoire (utilisé en développement local sans Redis ou si Redis est momentanément injoignable)
const memoryBuckets = new Map<string, { count: number; resetAt: number }>();

export function _clearMemoryRateLimitsForTest(): void {
  memoryBuckets.clear();
}

function checkInMemoryLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitCheckResult {
  const now = Date.now();
  const existing = memoryBuckets.get(key);
  if (!existing || now >= existing.resetAt) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }
  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000)
      ),
    };
  }
  existing.count += 1;
  return { allowed: true };
}

const cachedLimiters = new Map<
  RateLimitScope,
  { ipLimiter: Ratelimit; idLimiter: Ratelimit }
>();

function getUpstashLimiters(scope: RateLimitScope): {
  ipLimiter: Ratelimit;
  idLimiter: Ratelimit;
} | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim();

  if (!url || !token) {
    return null;
  }

  let pair = cachedLimiters.get(scope);
  if (!pair) {
    const policy = POLICIES[scope];
    const redis = new Redis({ url, token });
    pair = {
      ipLimiter: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(policy.ipMax, policy.ipWindowText),
        prefix: `cig:rl:${scope}:ip`,
      }),
      idLimiter: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(policy.idMax, policy.idWindowText),
        prefix: `cig:rl:${scope}:id`,
      }),
    };
    cachedLimiters.set(scope, pair);
  }

  return pair;
}

function checkMemoryPair(
  scope: RateLimitScope,
  ip: string,
  normalizedIdentifier: string
): RateLimitCheckResult {
  const policy = POLICIES[scope];
  const ipRes = checkInMemoryLimit(
    `${scope}:ip:${ip}`,
    policy.ipMax,
    policy.ipWindowSec * 1000
  );
  if (!ipRes.allowed) return ipRes;

  return checkInMemoryLimit(
    `${scope}:id:${normalizedIdentifier}`,
    policy.idMax,
    policy.idWindowSec * 1000
  );
}

/**
 * Limitation de débit par IP ET par identifiant (e-mail ou userId).
 * Protège les formulaires publics, les demandes APDP, l'authentification /admin et l'export CSV.
 */
export async function checkSubmissionRateLimit(
  scope: RateLimitScope,
  ip: string,
  identifier: string
): Promise<RateLimitCheckResult> {
  const normalizedIdentifier = identifier.trim().toLowerCase() || "anonymous";
  const limiters = getUpstashLimiters(scope);

  if (!limiters) {
    if (process.env.NODE_ENV === "production") {
      console.warn(
        `[RateLimit:${scope}] Variables Redis absentes ; repli mémoire actif.`
      );
    }
    return checkMemoryPair(scope, ip, normalizedIdentifier);
  }

  try {
    const [ipResult, idResult] = await Promise.all([
      limiters.ipLimiter.limit(ip),
      limiters.idLimiter.limit(normalizedIdentifier),
    ]);

    if (!ipResult.success) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((ipResult.reset - Date.now()) / 1000)
        ),
      };
    }
    if (!idResult.success) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((idResult.reset - Date.now()) / 1000)
        ),
      };
    }
    return { allowed: true };
  } catch (error) {
    console.error(`[RateLimit:${scope}] Erreur Redis, repli mémoire:`, error);
    return checkMemoryPair(scope, ip, normalizedIdentifier);
  }
}
