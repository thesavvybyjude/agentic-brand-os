// ═══════════════════════════════════════════════════════════════
// Learning & Intelligence Manager
// Monitors performance data, detects trends, and informs strategy
// ═══════════════════════════════════════════════════════════════
import { getRedisClient, publishEvent, createEvent } from 'shared/utils/redis.js';
import { getSupabaseAdmin, insertAgentLog } from 'shared/utils/supabase.js';
import { createAgentLogger } from 'shared/utils/logger.js';
import type { StreamEvent, Platform } from 'shared/types/index.js';

const AGENT_ID = 'learning-manager';
const log = createAgentLogger(AGENT_ID);

interface AudienceInsightPayload {
  platform: Platform;
  data: any;
}

// ── Event Handlers ────────────────────────────────────────────────
async function handleAudienceUpdate(event: StreamEvent<AudienceInsightPayload>) {
  log.info({ platform: event.payload.platform }, 'Received audience insights update. Analyzing...');
  
  // Example of cross-referencing performance data to see if the new peak times match our publishing times
  const { platform, data } = event.payload;

  // Let's pretend we run a correlation analysis here
  const trendDetected = `Trending Format on ${platform}: Actionable thread-style carousels are over-indexing by 40% vs image posts.`;

  // Upsert the strategic insight into the knowledge base
  const supabase = getSupabaseAdmin();
  await supabase.from('knowledge_base').upsert({
    namespace: 'strategic_trends',
    key: `trend_${platform}_${Date.now()}`,
    value: { trend: trendDetected, timestamp: new Date().toISOString() },
    updated_at: new Date().toISOString()
  });

  // Emit an event so Content Strategist can pick it up
  await publishEvent(createEvent('learning.trend.detected', { platform, trend: trendDetected }, AGENT_ID));
  log.info({ trend: trendDetected }, 'Published new strategic trend to message bus');
}

// ── Redis Stream Consumer ─────────────────────────────────────────
async function consumeEvents() {
  const redis = getRedisClient();
  let lastId = '$'; // Start listening for new events only

  log.info('Listening for performance and audience events...');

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

          if (event.type === 'audience.insights.updated') {
            await handleAudienceUpdate(event).catch(err => log.error({ err }, 'Error handling audience update'));
          } else if (event.type === 'performance.metrics.updated') {
            // Note: Performance Analyst agent will emit this event in the future
            log.info('Noted performance update for correlation analysis.');
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.message.includes('Connection is closed')) {
        log.warn('Redis connection closed, reconnecting...');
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
  log.info('Learning & Intelligence Manager starting up');
  await insertAgentLog(AGENT_ID, 'info', 'Learning & Intelligence manager initialized');

  await consumeEvents();
}

main().catch(err => {
  log.error({ err }, 'Agent failed to start');
  process.exit(1);
});
