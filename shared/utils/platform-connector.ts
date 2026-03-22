// ═══════════════════════════════════════════════════════════════
// Platform Connector Layer
// ═══════════════════════════════════════════════════════════════
import { getRedisClient } from './redis.js';
import type { Platform } from '../types/index.js';
import { createAgentLogger } from './logger.js';

const log = createAgentLogger('platform-connector');

// Basic Rate Limit definitions per 15-minute window
// Real-world APIs vary greatly, these are representative subsets
const PLATFORM_LIMITS: Record<Platform, number> = {
  twitter: 50,
  linkedin: 100,
  tiktok: 20,
  instagram: 30,
  facebook: 100,
  threads: 50,
  youtube: 50,
  reddit: 60,
  github: 5000, 
};

/**
 * Executes an HTTP or SDK request with exponential backoff and rate limit tracking.
 * Safe to be consumed by Publisher Agent and Engagement Agent.
 */
export async function withPlatformRetry<T>(
  platform: Platform,
  actionName: string,
  requestFn: () => Promise<T>,
  maxRetries = 3
): Promise<T> {
  const redis = getRedisClient();
  const rateLimitKey = `rate_limit:${platform}`;

  // 1. Pre-flight Check: Redis Rate Limit Ledger
  const currentCount = await redis.get(rateLimitKey);
  const limit = PLATFORM_LIMITS[platform];
  
  if (currentCount && parseInt(currentCount, 10) >= limit) {
    const ttl = await redis.ttl(rateLimitKey);
    throw new Error(`[PlatformConnector] Setup Rate Limit Exceeded for ${platform}. Try again in ${ttl} seconds.`);
  }

  let attempt = 0;
  
  while (attempt <= maxRetries) {
    try {
      // 2. Execute Action
      const result = await requestFn();
      
      // 3. Post-flight Ledger Update
      // Increment and set expiry to 15 minutes if it's the first hit
      const newCount = await redis.incr(rateLimitKey);
      if (newCount === 1) {
        await redis.expire(rateLimitKey, 15 * 60);
      }
      
      return result;
      
    } catch (err: any) {
      attempt++;
      
      // If it's a 429 Too Many Requests, abort early or rely on backoff depending on headers
      const isRateLimited = err?.status === 429 || err?.message?.includes('429');
      
      if (attempt > maxRetries || (isRateLimited && attempt >= 2)) {
        log.error({ platform, actionName, err }, `Platform connector failed after ${attempt} attempts`);
        throw err;
      }
      
      // 4. Exponential Backoff (e.g. 2s, 4s, 8s)
      const baseDelay = isRateLimited ? 10000 : 2000;
      const backoffMs = baseDelay * Math.pow(2, attempt - 1);
      
      log.warn({ platform, actionName, attempt, backoffMs }, 'Platform request failed, retrying...');
      await new Promise(res => setTimeout(res, backoffMs));
    }
  }

  throw new Error(`[PlatformConnector] Unreachable state for ${platform}:${actionName}`);
}

/**
 * Handle Auth token refreshes (Stub implementation)
 */
export async function ensureValidToken(platform: Platform) {
  log.debug({ platform }, 'Refreshing/validating OAuth token');
  // Stub: fetches tokens from Vault/Supabase, checks expiry, performs refresh grant if necessary
  return 'valid_token_stub';
}
