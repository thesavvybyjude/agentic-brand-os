// ═══════════════════════════════════════════════════════════════
// Publisher Agent — Redis Token-Bucket Rate Limiter
// Enforces per-platform daily post limits
// ═══════════════════════════════════════════════════════════════
import { getRedisClient } from 'shared/utils/redis.js';
import type { Platform } from 'shared/types/index.js';

// Per-platform daily limits (conservative defaults)
const DAILY_LIMITS: Record<string, number> = {
  linkedin:  5,
  twitter:   15,
  instagram: 3,
  tiktok:    3,
  youtube:   2,
  facebook:  3,
  reddit:    2,
  threads:   10,
  github:    5,
};

function todayKey(platform: Platform, action: string): string {
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  return `ratelimit:${platform}:${action}:${today}`;
}

export async function checkRateLimit(platform: Platform, action: string = 'post'): Promise<boolean> {
  const redis = getRedisClient();
  const key = todayKey(platform, action);
  const limit = DAILY_LIMITS[platform] ?? 5;

  const current = await redis.get(key);
  return !current || parseInt(current, 10) < limit;
}

export async function consumeRateLimit(platform: Platform, action: string = 'post'): Promise<void> {
  const redis = getRedisClient();
  const key = todayKey(platform, action);

  // Increment and set expiry to end of day
  const now = new Date();
  const endOfDay = new Date(now);
  endOfDay.setUTCHours(23, 59, 59, 999);
  const ttlSeconds = Math.floor((endOfDay.getTime() - now.getTime()) / 1000);

  const pipeline = redis.pipeline();
  pipeline.incr(key);
  pipeline.expire(key, ttlSeconds);
  await pipeline.exec();
}

export async function getRateLimitStatus(): Promise<Record<string, { used: number; limit: number; remaining: number }>> {
  const redis = getRedisClient();
  const platforms = Object.keys(DAILY_LIMITS) as Platform[];
  const status: Record<string, { used: number; limit: number; remaining: number }> = {};

  for (const platform of platforms) {
    const key = todayKey(platform, 'post');
    const used = parseInt(await redis.get(key) ?? '0', 10);
    const limit = DAILY_LIMITS[platform] ?? 5;
    status[platform] = { used, limit, remaining: Math.max(0, limit - used) };
  }

  return status;
}
