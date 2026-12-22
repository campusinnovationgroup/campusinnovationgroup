import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

interface RateLimitCheckResult {
  allowed: boolean;
  retryAfterSeconds?: number;
}

// Repli mémoire pour le développement local uniquement si Upstash n'est pas encore configuré
const memoryBuckets = new Map<string, { count: number; resetAt: number }>();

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
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count += 1;
  return { allowed: true };
}

let cachedIpLimiter: Ratelimit | null = null;
let cachedEmailLimiter: Ratelimit | null = null;

function getUpstashLimiters(): {
  ipLimiter: Ratelimit;
  emailLimiter: Ratelimit;
} | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) {
    return null;
  }

  if (!cachedIpLimiter || !cachedEmailLimiter) {
    const redis = new Redis({ url, token });
    cachedIpLimiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "15 m"),
      prefix: "cig:rl:ip",
    });
    cachedEmailLimiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(3, "1 h"),
      prefix: "cig:rl:email",
    });
  }

  return { ipLimiter: cachedIpLimiter, emailLimiter: cachedEmailLimiter };
}

/**
 * Limitation de débit par IP ET par adresse e-mail.
 * Protège les endpoints publics de candidature et partenariat contre les abus.
 */
export async function checkSubmissionRateLimit(
  scope: "application" | "partner",
  ip: string,
  email: string
): Promise<RateLimitCheckResult> {
  const normalizedEmail = email.trim().toLowerCase();
  const limiters = getUpstashLimiters();

  if (!limiters) {
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "[RateLimit] Variables UPSTASH_REDIS_REST_* / KV_REST_API_* absentes en production ; repli mémoire actif."
      );
    }
    const ipRes = checkInMemoryLimit(`${scope}:ip:${ip}`, 5, 15 * 60 * 1000);
    if (!ipRes.allowed) return ipRes;
    return checkInMemoryLimit(`${scope}:email:${normalizedEmail}`, 3, 60 * 60 * 1000);
  }

  try {
    const [ipResult, emailResult] = await Promise.all([
      limiters.ipLimiter.limit(`${scope}:ip:${ip}`),
      limiters.emailLimiter.limit(`${scope}:email:${normalizedEmail}`),
    ]);

    if (!ipResult.success) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((ipResult.reset - Date.now()) / 1000)),
      };
    }
    if (!emailResult.success) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((emailResult.reset - Date.now()) / 1000)),
      };
    }
    return { allowed: true };
  } catch (error) {
    console.error("[RateLimit] Erreur Upstash Redis:", error);
    return { allowed: true };
  }
}
