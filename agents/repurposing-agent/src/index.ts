// ═══════════════════════════════════════════════════════════════
// Repurposing Agent
// Identifies high-performing content and reformats it 
// (e.g., YouTube Video -> Twitter Thread, LinkedIn -> Instagram)
// ═══════════════════════════════════════════════════════════════
import { getRedisClient, publishEvent, createEvent } from 'shared/utils/redis.js';
import { getSupabaseAdmin, insertAgentLog } from 'shared/utils/supabase.js';
import { createAgentLogger } from 'shared/utils/logger.js';
import type { StreamEvent, Platform } from 'shared/types/index.js';

const AGENT_ID = 'repurposing-agent';
const log = createAgentLogger(AGENT_ID);

interface PerformanceUpdatePayload {
  contentItemId: string;
  platform: Platform;
  metrics: {
    impressions: number;
    clicks: number;
    comments: number;
    shares: number;
  };
}

// ── Event Handlers ────────────────────────────────────────────────
async function handlePerformanceMetric(event: StreamEvent<PerformanceUpdatePayload>) {
  const { contentItemId, platform, metrics } = event.payload;

  // Extremely basic "high-performing" threshold metric for demonstration purposes
  const isHighPerforming = metrics.impressions > 10000 && metrics.comments > 50;

  if (isHighPerforming) {
    log.info({ contentItemId, platform, metrics }, 'High-performing content detected! Queueing for repurposing.');

    // Determine target platform for repurposing based on source platform
    let targetPlatform: Platform | null = null;
    let format = '';

    if (platform === 'youtube') {
      targetPlatform = 'twitter';
      format = 'Thread summarizing video key points';
    } else if (platform === 'linkedin') {
      targetPlatform = 'instagram';
      format = 'Carousel derived from LinkedIn text points';
    } else if (platform === 'tiktok') {
      targetPlatform = 'youtube'; // specifically Shorts
      format = 'Vertical short-form video repost';
    }

    if (targetPlatform) {
      await publishEvent(createEvent(
        'repurposing.candidate.found',
        { 
          sourceContentId: contentItemId,
          sourcePlatform: platform,
          targetPlatform,
          suggestedFormat: format
        },
        AGENT_ID
      ));
      log.info({ targetPlatform, format }, 'Repurposing candidate published');
    }
  }
}

// ── Redis Stream Consumer ─────────────────────────────────────────
async function consumeEvents() {
  const redis = getRedisClient();
  let lastId = '$';

  log.info('Listening for performance events for repurposing candidates...');

  while (true) {
    try {
      const response = await redis.xread('BLOCK', 5000, 'STREAMS', 'brand_events', lastId);
      
      if (response) {
        const stream = response[0];
        const messages = stream[1];

        for (const message of messages) {
          lastId = message[0];
          const rawData = message[1];
          const payloadStr = rawData[rawData.indexOf('payload') + 1];
          const event = JSON.parse(payloadStr) as StreamEvent<any>;

          if (event.type === 'performance.metrics.updated') {
            await handlePerformanceMetric(event).catch(err => log.error({ err }, 'Error handling metric'));
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.message.includes('Connection is closed')) {
        await new Promise(res => setTimeout(res, 2000));
      } else {
        log.error({ err }, 'Stream consuming error');
        await new Promise(res => setTimeout(res, 1000)); 
      }
    }
  }
}

// ── Entry Point ──────────────────────────────────────────────────
async function main() {
  log.info('Repurposing Agent starting up');
  await insertAgentLog(AGENT_ID, 'info', 'Repurposing agent initialized');

  await consumeEvents();
}

main().catch(err => {
  log.error({ err }, 'Agent failed to start');
  process.exit(1);
});
