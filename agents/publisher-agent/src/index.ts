// ═══════════════════════════════════════════════════════════════
// Publisher Agent — Brand Automation System
// Adapts content per platform and publishes via Ayrshare API
// ═══════════════════════════════════════════════════════════════
import { consumeEvents, publishEvent, createEvent } from 'shared/utils/redis.js';
import { getSupabaseAdmin, updateContentStatus, insertAgentLog } from 'shared/utils/supabase.js';
import { createAgentLogger } from 'shared/utils/logger.js';
import type { StreamEvent, Platform } from 'shared/types/index.js';
import { checkRateLimit, consumeRateLimit } from './rate-limiter.js';

const AGENT_ID = 'publisher-agent';
const AYRSHARE_BASE = 'https://app.ayrshare.com/api';
const log = createAgentLogger(AGENT_ID);

// ── Main Handler ─────────────────────────────────────────────────
async function handleApproved(event: StreamEvent): Promise<void> {
  const { contentItemId } = event.payload as { contentItemId: string };
  log.info({ contentItemId }, 'Content approved — starting publishing');

  // Load the full content item with assets
  const { data: item, error } = await getSupabaseAdmin()
    .from('content_items')
    .select('*, assets(*)')
    .eq('id', contentItemId)
    .single();

  if (error || !item) {
    log.error({ error, contentItemId }, 'Content item not found');
    return;
  }

  await updateContentStatus(contentItemId, 'publishing');
  const results: { platform: Platform; success: boolean; error?: string }[] = [];

  for (const platform of (item.platforms as Platform[])) {
    // Check rate limit before publishing
    const allowed = await checkRateLimit(platform, 'post');
    if (!allowed) {
      log.warn({ platform, contentItemId }, 'Rate limit hit — requeueing');
      results.push({ platform, success: false, error: 'rate_limited' });
      continue;
    }

    try {
      const copy = (item.platform_copies as Record<string, string>)?.[platform] ?? '';
      const hashtags = (item.hashtags as Record<string, string[]>)?.[platform] ?? [];
      const platformAsset = (item.assets as { platform: string; public_url: string }[])
        ?.find((a) => a.platform === platform);

      const postText = `${copy}\n\n${hashtags.join(' ')}`.trim();
      const mediaUrls = platformAsset ? [platformAsset.public_url] : undefined;

      const receipt = await publishViaAyrshare(platform, postText, mediaUrls);
      await consumeRateLimit(platform, 'post');

      // Log publish receipt
      await getSupabaseAdmin().from('publish_log').insert({
        content_item_id: contentItemId,
        platform,
        platform_post_id: receipt.id,
        platform_url: receipt.postUrl,
        status: 'success',
        published_at: new Date().toISOString(),
      });

      results.push({ platform, success: true });
      log.info({ platform, postId: receipt.id }, 'Post published');
    } catch (err) {
      log.error({ err, platform, contentItemId }, 'Publish failed');

      await getSupabaseAdmin().from('publish_log').insert({
        content_item_id: contentItemId,
        platform,
        status: 'failed',
        error_message: String(err),
        published_at: new Date().toISOString(),
      });

      results.push({ platform, success: false, error: String(err) });
    }
  }

  const allSucceeded = results.every((r) => r.success);
  await updateContentStatus(contentItemId, allSucceeded ? 'published' : 'failed', {
    published_at: new Date().toISOString(),
  });

  await publishEvent(createEvent(
    'post.published',
    { contentItemId, results },
    AGENT_ID,
    event.correlationId,
  ));

  await insertAgentLog(AGENT_ID, 'info', `Publishing complete`, {
    contentItemId,
    successCount: results.filter((r) => r.success).length,
    failCount: results.filter((r) => !r.success).length,
  });
}

// ── Ayrshare API Call ────────────────────────────────────────────
async function publishViaAyrshare(
  platform: Platform,
  post: string,
  mediaUrls?: string[],
): Promise<{ id: string; postUrl: string }> {
  const body: Record<string, unknown> = {
    post,
    platforms: [platform === 'twitter' ? 'twitter' : platform],
    profileKey: process.env.AYRSHARE_PROFILE_KEY,
  };

  if (mediaUrls && mediaUrls.length > 0) {
    body.mediaUrls = mediaUrls;
  }

  const res = await fetch(`${AYRSHARE_BASE}/post`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.AYRSHARE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Ayrshare API error: ${res.status} — ${err}`);
  }

  const data = await res.json() as { id: string; postUrl: string };
  return data;
}

// ── Entry Point ──────────────────────────────────────────────────
async function main(): Promise<void> {
  log.info('Publisher agent starting...');
  await consumeEvents(
    `${AGENT_ID}-consumer`,
    ['content.approved'],
    handleApproved,
  );
}

main().catch((err) => {
  log.error({ err }, 'Publisher agent crashed');
  process.exit(1);
});
