// ═══════════════════════════════════════════════════════════════
// Performance Analyst Agent
// Collects metrics loop and feeds back to Learning Manager
// ═══════════════════════════════════════════════════════════════
import { publishEvent, createEvent } from 'shared/utils/redis.js';
import { getSupabaseAdmin, insertAgentLog } from 'shared/utils/supabase.js';
import { createAgentLogger } from 'shared/utils/logger.js';
import type { Platform } from 'shared/types/index.js';

const AGENT_ID = 'performance-analyst';
const log = createAgentLogger(AGENT_ID);
const ANALYZE_INTERVAL_MS = 6 * 60 * 60 * 1000; // Run every 6 hours

// ── Dummy Metrics API ────────────────────────────────────────────
async function fetchPostMetrics(platformPostId: string, platform: Platform) {
  // In reality: calls platform analytics APIs (e.g. LinkedIn Stats API)
  const impressions = Math.floor(Math.random() * 50000) + 1000;
  return {
    impressions,
    clicks: Math.floor(impressions * 0.05),
    comments: Math.floor(impressions * 0.01),
    shares: Math.floor(impressions * 0.005),
  };
}

// ── Analytics Loop ───────────────────────────────────────────────
async function analyzeRecentPosts() {
  log.info('Running performance analysis loop');
  const supabase = getSupabaseAdmin();

  // 1. Get posts from the last 7 days that successfully published
  const { data: recentPosts, error } = await supabase
    .from('publish_log')
    .select('content_item_id, platform, platform_post_id, published_at')
    .eq('status', 'success')
    .gte('published_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

  if (error || !recentPosts) {
    log.error({ error }, 'Failed to fetch publish log');
    return;
  }

  log.info({ count: recentPosts.length }, 'Found posts to analyze');

  for (const post of recentPosts) {
    if (!post.platform_post_id) continue;

    // 2. Fetch external metrics
    const metrics = await fetchPostMetrics(post.platform_post_id as string, post.platform as Platform);

    // 3. Upsert metrics into our database (assuming a content_metrics table or similar)
    await supabase.from('knowledge_base').upsert({
      namespace: 'content_metrics',
      key: post.content_item_id as string,
      value: { platform: post.platform, metrics, postId: post.platform_post_id },
      updated_at: new Date().toISOString()
    });

    log.info({ postId: post.platform_post_id, metrics }, 'Updated metrics');

    // 4. Publish event for the Learning Manager
    await publishEvent(createEvent(
      'performance.metrics.updated',
      { contentItemId: post.content_item_id, platform: post.platform, metrics },
      AGENT_ID
    ));
  }
}

async function runLoop() {
  await analyzeRecentPosts();
  setTimeout(runLoop, ANALYZE_INTERVAL_MS);
}

// ── Entry Point ──────────────────────────────────────────────────
async function main() {
  log.info('Performance Analyst Agent starting up');
  await insertAgentLog(AGENT_ID, 'info', 'Performance Analyst initialized');

  runLoop();
}

main().catch(err => {
  log.error({ err }, 'Agent failed to start');
  process.exit(1);
});
