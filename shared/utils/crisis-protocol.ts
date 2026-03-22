// ═══════════════════════════════════════════════════════════════
// Crisis Protocol Utility
// Global kill-switch for automated publishing and escalations
// ═══════════════════════════════════════════════════════════════
import { getRedisClient, publishEvent, createEvent } from './redis.js';
import { createAgentLogger } from './logger.js';

const log = createAgentLogger('crisis-protocol');
const CRISIS_FLAG_KEY = 'system:crisis_mode_active';

export async function isCrisisModeActive(): Promise<boolean> {
  const redis = getRedisClient();
  const val = await redis.get(CRISIS_FLAG_KEY);
  return val === 'true';
}

/**
 * Triggers the Crisis Protocol:
 * 1. Sets a global Redis flag halting all automated publishing 
 * 2. Emits a high-priority event to alert all agents
 * 3. Sends SMS/Slack notification to the user
 */
export async function triggerCrisisProtocol(reason: string, triggerSource: string) {
  const redis = getRedisClient();
  log.fatal({ reason, triggerSource }, '🚨 ACTIVATING CRISIS PROTOCOL 🚨');

  // Set the global kill switch flag (does not expire naturally)
  await redis.set(CRISIS_FLAG_KEY, 'true');

  // Emit critical broadcast event
  await publishEvent(createEvent('agent.error', { 
    critical: true, 
    crisisProtocol: true, 
    reason 
  }, 'crisis-protocol'));

  // Notify User (Slack/SMS simulation)
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (webhookUrl) {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        text: `<!here> 🚨 *CRISIS PROTOCOL ACTIVATED* 🚨\n*Reason:* ${reason}\nAll automated publishing has been suspended. Manual review required immediately.` 
      }),
    }).catch(e => log.error({ e }, 'Failed to deliver crisis Slack alert'));
  }
}

/**
 * Resolves the crisis mode and allows automated publishing to resume.
 */
export async function resolveCrisis() {
  const redis = getRedisClient();
  log.info('Crisis resolved. Deactivating crisis protocol.');
  await redis.set(CRISIS_FLAG_KEY, 'false');
  await publishEvent(createEvent('agent.heartbeat', { crisisResolved: true }, 'crisis-protocol'));
}
