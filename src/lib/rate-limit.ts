import { createHash } from "node:crypto";

/**
 * Rate-limit заявок с формой.
 *
 * Основное хранилище — Upstash Redis / Vercel KV по REST (общий счётчик между
 * инстансами serverless). Переменные окружения (любая пара):
 *   UPSTASH_REDIS_REST_URL  + UPSTASH_REDIS_REST_TOKEN
 *   KV_REST_API_URL         + KV_REST_API_TOKEN
 *
 * Если внешний store не настроен или недоступен — используется in-memory
 * фолбэк (как раньше): это слабее, но не ломает отправку формы.
 *
 * IP никогда не хранится в чистом виде: ключ — sha256(salt + IP), 32 hex-символа.
 */

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec: number;
  remaining: number;
}

export interface RateLimitOptions {
  /** Сколько запросов разрешено за окно */
  limit: number;
  /** Окно в секундах */
  windowSec: number;
}

interface MemoryBucket {
  count: number;
  resetAt: number;
}

const memoryBuckets = new Map<string, MemoryBucket>();

/** Стабильный хэш клиента: в Redis попадает только хэш, не IP */
export function hashClientKey(ip: string, salt: string): string {
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/** In-memory фолбэк (на один инстанс). Экспортируется для тестов. */
export function memoryRateLimit(
  key: string,
  { limit, windowSec }: RateLimitOptions,
  now: number = Date.now(),
): RateLimitResult {
  const bucket = memoryBuckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowSec * 1000 });
    // Периодическая чистка, чтобы карта не росла бесконечно
    if (memoryBuckets.size > 500) {
      for (const [k, v] of memoryBuckets) {
        if (v.resetAt <= now) memoryBuckets.delete(k);
      }
    }
    return { allowed: true, retryAfterSec: 0, remaining: limit - 1 };
  }

  if (bucket.count >= limit) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
      remaining: 0,
    };
  }

  bucket.count += 1;
  return { allowed: true, retryAfterSec: 0, remaining: Math.max(0, limit - bucket.count) };
}

export function resetMemoryRateLimit(): void {
  memoryBuckets.clear();
}

interface UpstashConfig {
  url: string;
  token: string;
}

function getUpstashConfig(): UpstashConfig | null {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

/** INCR + EXPIRE NX + TTL одним pipeline-запросом. null → фолбэк. */
async function upstashRateLimit(
  cfg: UpstashConfig,
  redisKey: string,
  { limit, windowSec }: RateLimitOptions,
): Promise<RateLimitResult | null> {
  try {
    const response = await fetch(`${cfg.url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["EXPIRE", redisKey, windowSec, "NX"],
        ["TTL", redisKey],
      ]),
      signal: AbortSignal.timeout(2_500),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const data = (await response.json()) as Array<{ result?: unknown }>;
    const count = Number(data?.[0]?.result);
    const ttl = Number(data?.[2]?.result);
    if (!Number.isFinite(count)) return null;

    if (count > limit) {
      return {
        allowed: false,
        retryAfterSec: Number.isFinite(ttl) && ttl > 0 ? ttl : windowSec,
        remaining: 0,
      };
    }
    return { allowed: true, retryAfterSec: 0, remaining: Math.max(0, limit - count) };
  } catch {
    return null;
  }
}

/**
 * Проверка лимита: внешний store → при недоступности in-memory.
 * `bucket` — уже захэшированный ключ клиента (без IP).
 */
export async function checkRateLimit(
  bucket: string,
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  const cfg = getUpstashConfig();
  if (cfg) {
    const external = await upstashRateLimit(cfg, `ptk5952:contact:${bucket}`, options);
    if (external) return external;
  }
  return memoryRateLimit(bucket, options);
}

/** Настроен ли внешний store (для диагностики) */
export function isPersistentRateLimitConfigured(): boolean {
  return getUpstashConfig() !== null;
}
