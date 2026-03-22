// ═══════════════════════════════════════════════════════════════
// Monitor Agent — Brand Automation System
// Watchdog: agent health, rate limits, API errors, weekly digest
// ═══════════════════════════════════════════════════════════════
import { getRedisClient, publishEvent, createEvent } from 'shared/utils/redis.js';
import { getSupabaseAdmin, insertAgentLog } from 'shared/utils/supabase.js';
import { createAgentLogger } from 'shared/utils/logger.js';
import type { AgentHealth } from 'shared/types/index.js';

const AGENT_ID = 'monitor-agent';
const HEARTBEAT_TTL_SECONDS = 90;
const HEALTH_CHECK_INTERVAL_MS = 30_000;
const log = createAgentLogger(AGENT_ID);

const AGENT_NAMES = [
  'strategy-agent',
  'design-agent',
  'publisher-agent',
  'engagement-agent',
  'event-agent',
];

// ── Heartbeat ping (called by other agents) ───────────────────────
export async function sendHeartbeat(agentName: string, meta?: Record<string, unknown>): Promise<void> {
  const redis = getRedisClient();
  const key = `heartbeat:${agentName}`;
  await redis.setex(key, HEARTBEAT_TTL_SECONDS, JSON.stringify({
    timestamp: new Date().toISOString(),
    ...meta,
  }));
}

// ── Check health of all agents ────────────────────────────────────
async function checkAgentHealth(): Promise<AgentHealth[]> {
  const redis = getRedisClient();
  const healthStatuses: AgentHealth[] = [];

  for (const agentName of AGENT_NAMES) {
    const key = `heartbeat:${agentName}`;
    const data = await redis.get(key);

    if (!data) {
      healthStatuses.push({
        agentName,
        status: 'down',
        lastHeartbeat: 'never',
        processedCount: 0,
        errorCount: 0,
      });
      log.error({ agentName }, 'Agent appears DOWN — no heartbeat');
      await sendSlackAlert(`🚨 *${agentName}* is DOWN — no heartbeat in ${HEARTBEAT_TTL_SECONDS}s`);
    } else {
      const parsed = JSON.parse(data) as { timestamp: string; processedCount?: number; errorCount?: number };
      healthStatuses.push({
        agentName,
        status: 'healthy',
        lastHeartbeat: parsed.timestamp,
        processedCount: parsed.processedCount ?? 0,
        errorCount: parsed.errorCount ?? 0,
      });
    }
  }

  // Publish health event to stream
  await publishEvent(createEvent('agent.heartbeat', { agents: healthStatuses }, AGENT_ID));
  return healthStatuses;
}

// ── Check for recent errors ───────────────────────────────────────
async function checkErrorRates(): Promise<void> {
  const { data: recentErrors } = await getSupabaseAdmin()
    .from('agent_logs')
    .select('agent')
    .eq('level', 'error')
    .gte('created_at', new Date(Date.now() - 15 * 60 * 1000).toISOString())
    .limit(200);

  if (!recentErrors) return;

  // Count errors per agent in JS
  const countsByAgent = recentErrors.reduce<Record<string, number>>((acc, row) => {
    const agent = row.agent as string;
    acc[agent] = (acc[agent] ?? 0) + 1;
    return acc;
  }, {});

  // Alert if any agent has > 5 errors in 15 minutes
  for (const [agent, count] of Object.entries(countsByAgent)) {
    if (count > 5) {
      await sendSlackAlert(`⚠️ *${agent}* has ${count} errors in the last 15 minutes`);
    }
  }
}

// ── Check for stuck publishing jobs ──────────────────────────────
async function checkStuckJobs(): Promise<void> {
  const { data: stuck } = await getSupabaseAdmin()
    .from('content_items')
    .select('id, status, updated_at')
    .in('status', ['publishing', 'design_pending'])
    .lt('updated_at', new Date(Date.now() - 30 * 60 * 1000).toISOString()); // 30 min stuck

  if (!stuck || stuck.length === 0) return;

  log.warn({ count: stuck.length }, 'Detected stuck content items');
  await sendSlackAlert(`⚠️ ${stuck.length} content item(s) stuck in processing for >30 minutes. Check the dashboard.`);

  for (const item of stuck) {
    await getSupabaseAdmin()
      .from('content_items')
      .update({ status: 'failed' })
      .eq('id', item.id);
  }
}

// ── Weekly performance digest ─────────────────────────────────────
async function sendWeeklyDigest(): Promise<void> {
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [{ count: published }, { count: failed }, { count: engagements }] = await Promise.all([
    getSupabaseAdmin().from('publish_log').select('*', { count: 'exact', head: true })
      .eq('status', 'success').gte('published_at', oneWeekAgo),
    getSupabaseAdmin().from('publish_log').select('*', { count: 'exact', head: true })
      .eq('status', 'failed').gte('published_at', oneWeekAgo),
    getSupabaseAdmin().from('engagement_queue').select('*', { count: 'exact', head: true })
      .gte('received_at', oneWeekAgo),
  ]);

  const message = `📊 *Weekly Brand Automation Report*\n• Posts published: ${published ?? 0}\n• Publish failures: ${failed ?? 0}\n• Engagements received: ${engagements ?? 0}`;
  await sendSlackAlert(message);
  log.info('Weekly digest sent');
}

// ── Slack webhook alert ───────────────────────────────────────────
async function sendSlackAlert(text: string): Promise<void> {
  const url = process.env.SLACK_WEBHOOK_URL;
  if (!url) return;

  await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, channel: process.env.SLACK_CHANNEL }),
  }).catch((err) => log.error({ err }, 'Slack webhook failed'));
}

// ── Entry Point ──────────────────────────────────────────────────
async function main(): Promise<void> {
  log.info('Monitor agent starting...');

  // Health check every 30s
  setInterval(async () => {
    await checkAgentHealth().catch((e) => log.error({ e }, 'Health check failed'));
    await checkErrorRates().catch((e) => log.error({ e }, 'Error rate check failed'));
    await checkStuckJobs().catch((e) => log.error({ e }, 'Stuck job check failed'));
  }, HEALTH_CHECK_INTERVAL_MS);

  // Weekly digest every Sunday at 08:00 UTC
  const scheduleWeeklyDigest = () => {
    const now = new Date();
    const next = new Date();
    next.setUTCDate(now.getUTCDate() + ((7 - now.getUTCDay()) % 7 || 7));
    next.setUTCHours(8, 0, 0, 0);
    const delay = next.getTime() - now.getTime();
    setTimeout(async () => {
      await sendWeeklyDigest();
      scheduleWeeklyDigest();
    }, delay);
  };
  scheduleWeeklyDigest();

  // Initial health check
  await checkAgentHealth();
  await insertAgentLog(AGENT_ID, 'info', 'Monitor agent started');
}

main().catch((err) => {
  log.error({ err }, 'Monitor agent crashed');
  process.exit(1);
});
