import { NextRequest } from 'next/server';

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number; // Unix timestamp in ms when the limit resets
}

export interface RateLimiter {
  limit(identifier: string): Promise<RateLimitResult>;
}

export interface RateLimiterConfig {
  maxRequests: number; // e.g., 5
  windowMs: number; // e.g., 60000 (1 minute)
}

// ---------------------------------------------------------------------------
// 1. In-Memory Rate Limiter (Development / Fallback)
// ---------------------------------------------------------------------------
class InMemoryRateLimiter implements RateLimiter {
  private cache = new Map<string, { count: number; reset: number }>();

  constructor(private config: RateLimiterConfig) {}

  async limit(identifier: string): Promise<RateLimitResult> {
    const now = Date.now();
    // Opportunistically prune expired entries to prevent unbounded memory growth.
    if (this.cache.size > 1000) {
      for (const [key, rec] of this.cache) {
        if (rec.reset < now) this.cache.delete(key);
      }
    }

    const record = this.cache.get(identifier);

    if (!record || record.reset < now) {
      // New window
      const reset = now + this.config.windowMs;
      this.cache.set(identifier, { count: 1, reset });
      return {
        success: true,
        limit: this.config.maxRequests,
        remaining: this.config.maxRequests - 1,
        reset,
      };
    }

    // Existing window
    const newCount = record.count + 1;
    this.cache.set(identifier, { count: newCount, reset: record.reset });

    return {
      success: newCount <= this.config.maxRequests,
      limit: this.config.maxRequests,
      remaining: Math.max(0, this.config.maxRequests - newCount),
      reset: record.reset,
    };
  }
}

// ---------------------------------------------------------------------------
// 2. Upstash Redis Rate Limiter (Production)
// ---------------------------------------------------------------------------
class UpstashRedisRateLimiter implements RateLimiter {
  private url: string;
  private token: string;

  constructor(private config: RateLimiterConfig) {
    this.url = process.env.UPSTASH_REDIS_REST_URL!;
    this.token = process.env.UPSTASH_REDIS_REST_TOKEN!;
  }

  async limit(identifier: string): Promise<RateLimitResult> {
    try {
      const key = `rate_limit:${identifier}`;
      const now = Date.now();

      // We use a simple sliding window or token bucket via a Lua script or simple INCR/EXPIRE pipeline.
      // Using Upstash REST Pipeline:
      const res = await fetch(`${this.url}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', key],
          ['PTTL', key],
        ]),
      });

      if (!res.ok) {
        throw new Error('Failed to reach Upstash');
      }

      const data = await res.json();
      const count = data[0].result as number;
      let ttl = data[1].result as number;

      // If key is new (no expiry), set expiry
      if (count === 1 || ttl < 0) {
        await fetch(`${this.url}/PEXPIRE/${key}/${this.config.windowMs}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${this.token}` },
        });
        ttl = this.config.windowMs;
      }

      return {
        success: count <= this.config.maxRequests,
        limit: this.config.maxRequests,
        remaining: Math.max(0, this.config.maxRequests - count),
        reset: now + ttl,
      };
    } catch (err) {
      // Fallback to allow if Redis is down, preventing total outage.
      console.warn('[RateLimiter] Upstash Redis failed, allowing request:', err);
      return {
        success: true,
        limit: this.config.maxRequests,
        remaining: 1,
        reset: Date.now() + this.config.windowMs,
      };
    }
  }
}

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------
export function createRateLimiter(config: RateLimiterConfig): RateLimiter {
  const isProd = process.env.NODE_ENV === 'production';
  const hasRedis = !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN;

  // Use Upstash in production if configured, otherwise fallback to in-memory
  if (isProd && hasRedis) {
    return new UpstashRedisRateLimiter(config);
  }

  return new InMemoryRateLimiter(config);
}

// ---------------------------------------------------------------------------
// Middleware Wrapper
// ---------------------------------------------------------------------------
export function getIpAddress(req: NextRequest): string {
  // Prefer x-real-ip (set by trusted proxy/CDN) — not spoofable by the client.
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp.trim();

  // Fall back to the RIGHT-MOST address in x-forwarded-for — the value appended
  // by the most recent trusted proxy. Left-most values are client-supplied and
  // can be spoofed to bypass the limiter.
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded.split(',');
    const last = parts[parts.length - 1].trim();
    if (last) return last;
  }

  return req.ip || '127.0.0.1';
}

/**
 * Combines a client identifier (e.g. IP) with a secondary key (e.g. email) so
 * login limiter buckets are keyed on both, preventing cross-account bypass.
 */
export function compoundRateLimitKey(...parts: string[]): string {
  return parts.filter(Boolean).join('|').toLowerCase();
}
