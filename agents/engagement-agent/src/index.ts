// ═══════════════════════════════════════════════════════════════
// Engagement Agent — Brand Automation System
// Monitors mentions/comments, classifies intent, drafts replies
// ═══════════════════════════════════════════════════════════════
import { createAgentLogger } from 'shared/utils/logger.js';
import { getSupabaseAdmin, insertAgentLog } from 'shared/utils/supabase.js';
import type { Platform, EngagementEvent } from 'shared/types/index.js';
import { classifyAndDraftReply } from './classifier.js';

const AGENT_ID = 'engagement-agent';
const POLL_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
const log = createAgentLogger(AGENT_ID);

const RESPONSE_LIBRARY: Record<string, string> = {
  'positive': 'Thanks so much! Glad you found it helpful.',
  'compliment': 'Appreciate the kind words! 🙏',
  'neutral': 'Thanks for dropping by!',
};

// ── Platform Poller Registry ──────────────────────────────────────
// Each platform poller fetches new engagements and emits EngagementEvent objects.
// In production, replace polling with webhook receivers where available.

async function pollTwitterMentions(): Promise<EngagementEvent[]> {
  // Uses Twitter API v2 recent mentions endpoint
  // Requires TWITTER_BEARER_TOKEN and your numeric user ID
  const bearerToken = process.env.TWITTER_BEARER_TOKEN;
  if (!bearerToken) return [];

  try {
    const userId = process.env.TWITTER_USER_ID;
    const since = new Date(Date.now() - POLL_INTERVAL_MS).toISOString();

    const res = await fetch(
      `https://api.twitter.com/2/users/${userId}/mentions?start_time=${since}&tweet.fields=author_id,text,created_at`,
      { headers: { Authorization: `Bearer ${bearerToken}` } },
    );

    if (!res.ok) return [];
    const data = await res.json() as { data?: { id: string; text: string; author_id: string }[] };

    return (data.data ?? []).map((tweet) => ({
      platform: 'twitter' as Platform,
      platformMessageId: tweet.id,
      authorHandle: tweet.author_id,
      messageText: tweet.text,
      receivedAt: new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}

async function pollLinkedInComments(): Promise<EngagementEvent[]> {
  // LinkedIn comments via Organization notification API
  // See: https://learn.microsoft.com/en-us/linkedin/marketing/integrations/community-management
  // Stub: implement with actual OAuth token refresh
  log.debug('LinkedIn comment poll (stub)');
  return [];
}

async function pollRedditMentions(): Promise<EngagementEvent[]> {
  // Reddit personal mentions via Reddit API
  log.debug('Reddit mention poll (stub)');
  return [];
}

// ── Process a single engagement event ────────────────────────────
async function processEngagement(event: EngagementEvent): Promise<void> {
  // Deduplicate by platform + message ID
  const { data: existing } = await getSupabaseAdmin()
    .from('engagement_queue')
    .select('id')
    .eq('platform', event.platform)
    .eq('platform_message_id', event.platformMessageId)
    .single();

  if (existing) return; // Already processed

  // Response Library Triage & Classification
  // Simple check for generic nice comments to use predefined brand responses
  const msgLower = event.messageText.toLowerCase();
  const isGenericPositive = ['thanks', 'thank you', 'great post', 'awesome'].some(w => msgLower.includes(w));
  
  let intentStr = 'neutral';
  let draftReply = '';
  let riskLevel = 'medium';

  if (isGenericPositive) {
    intentStr = 'positive';
    draftReply = RESPONSE_LIBRARY['positive'];
    riskLevel = 'low';
  } else {
    // Fallback to OpenAI for robust classification
    const { intent, draftReply: aiDraft } = await classifyAndDraftReply(event);
    intentStr = intent;
    draftReply = aiDraft;

    // Map intent to risk escalation levels
    if (intent === 'complaint' || intent === 'negative' as any) {
      riskLevel = 'high';
    } else if (intent === 'question' || intent === 'collaboration') {
      riskLevel = 'medium';
    } else {
      riskLevel = 'low';
    }
  }

  // Skip spam
  if (intentStr === 'spam') {
    log.info({ platform: event.platform, messageId: event.platformMessageId }, 'Spam detected — skipping');
    return;
  }

  // Write to engagement queue for HITL
  await getSupabaseAdmin().from('engagement_queue').insert({
    platform: event.platform,
    platform_message_id: event.platformMessageId,
    platform_post_id: event.platformPostId,
    author_handle: event.authorHandle,
    author_display_name: event.authorDisplayName,
    message_text: event.messageText,
    sentiment: intentStr,
    ai_draft_reply: draftReply,
    hitl_status: 'pending_review',
    risk_level: riskLevel,
    received_at: event.receivedAt,
  });

  log.info({ platform: event.platform, intentStr, riskLevel }, 'Engagement queued for HITL triage');
}

// ── Main poll loop ────────────────────────────────────────────────
async function pollAll(): Promise<void> {
  log.debug('Polling all platforms');

  const [twitterEvents, linkedinEvents, redditEvents] = await Promise.allSettled([
    pollTwitterMentions(),
    pollLinkedInComments(),
    pollRedditMentions(),
  ]);

  const allEvents: EngagementEvent[] = [
    ...(twitterEvents.status === 'fulfilled' ? twitterEvents.value : []),
    ...(linkedinEvents.status === 'fulfilled' ? linkedinEvents.value : []),
    ...(redditEvents.status === 'fulfilled' ? redditEvents.value : []),
  ];

  log.info({ count: allEvents.length }, 'Engagements fetched');

  // Rate Limiting Logic to evade bot detection
  // We cap processing to a max batch size and introduce randomized jitter delays
  const MAX_BATCH_SIZE = 15;
  const eventsToProcess = allEvents.slice(0, MAX_BATCH_SIZE);

  if (allEvents.length > MAX_BATCH_SIZE) {
    log.warn({ total: allEvents.length, processing: MAX_BATCH_SIZE }, 'High volume of engagements detected. Rate limiting active.');
  }

  for (const event of eventsToProcess) {
    // Randomized delay between 1.5s and 5.5s
    const delayMs = Math.floor(Math.random() * 4000) + 1500;
    await new Promise(res => setTimeout(res, delayMs));

    await processEngagement(event).catch((err) =>
      log.error({ err, event }, 'Failed to process engagement'),
    );
  }

  if (eventsToProcess.length > 0) {
    await insertAgentLog(AGENT_ID, 'info', `Processed ${eventsToProcess.length} engagements`);
  }
}

// ── Webhook receiver (for platforms that support it) ──────────────
// Express.js webhook endpoint — mount in your API gateway
export function createWebhookHandler() {
  return async (req: { body: EngagementEvent }, res: { json: (d: unknown) => void }) => {
    await processEngagement(req.body).catch(log.error);
    res.json({ received: true });
  };
}

// ── Entry Point ──────────────────────────────────────────────────
async function main(): Promise<void> {
  log.info('Engagement agent starting...');

  // Initial poll
  await pollAll();

  // Poll every 5 minutes
  setInterval(pollAll, POLL_INTERVAL_MS);

  // Heartbeat
  setInterval(() => {
    log.info('Engagement agent heartbeat');
  }, 60_000);
}

main().catch((err) => {
  log.error({ err }, 'Engagement agent crashed');
  process.exit(1);
});
