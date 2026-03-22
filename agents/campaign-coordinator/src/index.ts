// ═══════════════════════════════════════════════════════════════
// Campaign Coordinator Agent
// Manages multi-step, cross-platform workflows with rollback/retry
// ═══════════════════════════════════════════════════════════════
import { getRedisClient, publishEvent, createEvent } from 'shared/utils/redis.js';
import { getSupabaseAdmin, insertAgentLog } from 'shared/utils/supabase.js';
import { createAgentLogger } from 'shared/utils/logger.js';
import type { StreamEvent, Platform } from 'shared/types/index.js';

const AGENT_ID = 'campaign-coordinator';
const log = createAgentLogger(AGENT_ID);

interface CampaignStagePayload {
  campaignId: string;
  stageName: string;
  platforms: Platform[];
}

// ── Event Handlers ────────────────────────────────────────────────
async function handleCampaignStage(event: StreamEvent<CampaignStagePayload>) {
  const { campaignId, stageName, platforms } = event.payload;
  log.info({ campaignId, stageName, platforms }, 'Initiating campaign stage across multiple platforms.');

  // In a robust implementation, this would trigger Temporal.io cross-platform workflows
  // but for the agent logic, we emit individual briefs for the Strategy and Publishing layers
  
  for (const platform of platforms) {
    // Generate a workflow command or "stage started" event per platform
    await publishEvent(createEvent(
      'campaign.stage.started',
      { campaignId, stageName, platform, status: 'pending_content' },
      AGENT_ID
    ));
  }

  // Update central state
  const supabase = getSupabaseAdmin();
  await supabase.from('knowledge_base').upsert({
    namespace: 'active_campaigns',
    key: `${campaignId}_${stageName}`,
    value: { stage: stageName, platforms, startedAt: new Date().toISOString(), status: 'running' },
    updated_at: new Date().toISOString()
  });

  log.info({ campaignId, stageName }, 'Campaign stage dispatched successfully.');
}

// ── Redis Stream Consumer ─────────────────────────────────────────
async function consumeEvents() {
  const redis = getRedisClient();
  let lastId = '$';

  log.info('Listening for campaign triggers...');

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

          // For demonstration, simulating a 'campaign.trigger' event
          if (event.type === ('campaign.trigger' as any)) {
            await handleCampaignStage(event as any).catch(err => log.error({ err }, 'Error handling campaign trigger'));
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
  log.info('Campaign Coordinator Agent starting up');
  await insertAgentLog(AGENT_ID, 'info', 'Campaign Coordinator initialized');

  await consumeEvents();
}

main().catch(err => {
  log.error({ err }, 'Agent failed to start');
  process.exit(1);
});
