// ═══════════════════════════════════════════════════════════════
// Safety & Compliance Agent
// Runs all generated text/images through brand safety, plagiarism 
// and legal compliance checks (e.g. FTC disclosures).
// ═══════════════════════════════════════════════════════════════
import { getRedisClient, publishEvent, createEvent } from 'shared/utils/redis.js';
import { getSupabaseAdmin, insertAgentLog } from 'shared/utils/supabase.js';
import { createAgentLogger } from 'shared/utils/logger.js';
import type { StreamEvent, Platform } from 'shared/types/index.js';

const AGENT_ID = 'safety-agent';
const log = createAgentLogger(AGENT_ID);

interface ContentPendingPayload {
  contentItemId: string;
  copy: Record<Platform, string>;
  hasSponsorship?: boolean;
}

// ── Compliance Checks ─────────────────────────────────────────────
async function runSafetyChecks(payload: ContentPendingPayload) {
  let flagged = false;
  let reason = '';

  for (const [platform, text] of Object.entries(payload.copy)) {
    const content = text.toLowerCase();
    
    // 1. Brand Safety / Slur Filter Logic (Mocked)
    const bannedWords = ['fuck', 'shit', 'controversial_keyword'];
    if (bannedWords.some(word => content.includes(word))) {
      flagged = true;
      reason += `[${platform}] Contains banned keywords. `;
    }

    // 2. FTC Compliance (Mocked)
    if (payload.hasSponsorship && !(content.includes('#ad') || content.includes('#sponsored'))) {
      flagged = true;
      reason += `[${platform}] Missing required FTC disclosure (#ad). `;
    }

    // 3. Rate Limit / SPAM heuristic
    if (content.length > 2000 && platform === 'twitter') {
      flagged = true;
      reason += `[${platform}] Exceeds character limits/spam threshold. `;
    }
  }

  return { flagged, reason };
}

// ── Event Handlers ────────────────────────────────────────────────
async function handleContentDesigned(event: StreamEvent<ContentPendingPayload>) {
  const { contentItemId } = event.payload;
  log.info({ contentItemId }, 'Running safety and compliance checks...');

  const { flagged, reason } = await runSafetyChecks(event.payload);
  const supabase = getSupabaseAdmin();

  if (flagged) {
    log.warn({ contentItemId, reason }, 'Content flagged by Safety Agent! Escalating to High Risk HITL.');
    
    // Update DB to flag as high risk
    await supabase.from('content_items')
      .update({ status: 'hitl_pending', risk_level: 'high', safety_flags: reason })
      .eq('id', contentItemId);

    // Emit event
    await publishEvent(createEvent('content.flagged', { contentItemId, reason }, AGENT_ID));
  } else {
    log.info({ contentItemId }, 'Safety checks passed.');
    
    // Update DB to move to hitl queue / low risk
    await supabase.from('content_items')
      .update({ status: 'hitl_pending' })
      .eq('id', contentItemId);

    await publishEvent(createEvent('content.approved', { contentItemId }, AGENT_ID));
  }
}

// ── Redis Stream Consumer ─────────────────────────────────────────
async function consumeEvents() {
  const redis = getRedisClient();
  let lastId = '$';

  while (true) {
    try {
      const response = await redis.xread('BLOCK', 5000, 'STREAMS', 'brand_events', lastId);
      if (response) {
        const messages = response[0][1];
        for (const message of messages) {
          lastId = message[0];
          const rawData = message[1];
          const payloadStr = rawData[rawData.indexOf('payload') + 1];
          const event = JSON.parse(payloadStr) as StreamEvent<any>;

          if (event.type === 'assets.ready') {
            await handleContentDesigned(event as any).catch(err => log.error({ err }, 'Error handling assets.ready'));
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
  log.info('Safety & Compliance Agent starting up');
  await insertAgentLog(AGENT_ID, 'info', 'Safety Agent initialized');

  await consumeEvents();
}

main().catch(err => {
  log.error({ err }, 'Agent failed to start');
  process.exit(1);
});
