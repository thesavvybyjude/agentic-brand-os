// ═══════════════════════════════════════════════════════════════
// Event Agent — Brand Automation System
// Creates events on LinkedIn/Facebook/Luma, drives promotion timeline
// ═══════════════════════════════════════════════════════════════
import { createAgentLogger } from 'shared/utils/logger.js';
import { getSupabaseAdmin, insertAgentLog } from 'shared/utils/supabase.js';
import { publishEvent, createEvent } from 'shared/utils/redis.js';
import type { EventRecord, Platform } from 'shared/types/index.js';
import { buildPromotionTimeline } from './promotion-scheduler.js';

const AGENT_ID = 'event-agent';
const log = createAgentLogger(AGENT_ID);

// ── Create a new event ────────────────────────────────────────────
export async function createBrandEvent(record: Omit<EventRecord, 'id'>): Promise<EventRecord> {
  log.info({ title: record.title }, 'Creating brand event');

  // Create on LinkedIn if requested
  let linkedinEventId: string | undefined;
  if (record.platforms.includes('linkedin')) {
    linkedinEventId = await createLinkedInEvent(record);
  }

  // Create on Facebook if requested
  let facebookEventId: string | undefined;
  if (record.platforms.includes('facebook')) {
    facebookEventId = await createFacebookEvent(record);
  }

  // Create on Luma (external registration page)
  let lumaUrl: string | undefined;
  const lumaEventId = await createLumaEvent(record);
  if (lumaEventId) {
    lumaUrl = `https://lu.ma/${lumaEventId}`;
  }

  // Save to Supabase
  const { data, error } = await getSupabaseAdmin()
    .from('events')
    .insert({
      title: record.title,
      description: record.description,
      event_date: record.eventDate,
      location: record.location,
      platforms: record.platforms,
      status: 'announced',
      linkedin_event_id: linkedinEventId,
      facebook_event_id: facebookEventId,
      luma_event_id: lumaEventId,
      luma_url: lumaUrl,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to save event: ${error.message}`);

  const savedEvent: EventRecord = { ...record, id: data.id as string, lumaUrl };

  // Generate and save promotion timeline
  const timeline = buildPromotionTimeline(savedEvent);
  await getSupabaseAdmin().from('events').update({
    promotion_stages: timeline,
  }).eq('id', savedEvent.id);

  // Queue the first promotion brief (announcement)
  await publishEvent(createEvent(
    'trigger.manual',
    {
      type: 'event_announcement',
      eventId: savedEvent.id,
      eventTitle: savedEvent.title,
      eventDate: savedEvent.eventDate,
      lumaUrl,
      platforms: record.platforms,
    },
    AGENT_ID,
  ));

  await insertAgentLog(AGENT_ID, 'info', `Event created: ${record.title}`, {
    eventId: savedEvent.id, linkedinEventId, lumaUrl,
  });

  log.info({ eventId: savedEvent.id }, 'Event created and announced');
  return savedEvent;
}

// ── Check upcoming event promotion stages ─────────────────────────
async function checkPromotionQueue(): Promise<void> {
  const { data: events } = await getSupabaseAdmin()
    .from('events')
    .select('*')
    .in('status', ['announced', 'promoting']);

  if (!events || events.length === 0) return;

  const now = new Date();
  for (const event of events) {
    const stages = (event.promotion_stages as { stage: string; scheduledAt: string; done: boolean; contentItemId?: string }[]) ?? [];

    for (const stage of stages) {
      if (stage.done) continue;

      const scheduled = new Date(stage.scheduledAt);
      if (scheduled > now) continue;

      // Time for this stage — trigger content brief
      log.info({ eventId: event.id, stage: stage.stage }, 'Firing promotion stage');

      await publishEvent(createEvent(
        'trigger.manual',
        {
          type: `event_promo_${stage.stage}`,
          eventId: event.id,
          eventTitle: event.title,
          eventDate: event.event_date,
          lumaUrl: event.luma_url,
          platforms: event.platforms as Platform[],
        },
        AGENT_ID,
      ));

      // Mark stage as done
      stage.done = true;
      await getSupabaseAdmin().from('events').update({
        promotion_stages: stages,
      }).eq('id', event.id);
    }

    // Check if event has passed → trigger recap
    const eventDate = new Date(event.event_date as string);
    if (eventDate < now && event.status !== 'completed') {
      await triggerEventRecap(event.id as string, event.title as string, event.platforms as Platform[]);
    }
  }
}

// ── Trigger post-event recap ──────────────────────────────────────
async function triggerEventRecap(eventId: string, title: string, platforms: Platform[]): Promise<void> {
  log.info({ eventId }, 'Triggering event recap');
  await getSupabaseAdmin().from('events').update({ status: 'completed' }).eq('id', eventId);

  await publishEvent(createEvent(
    'trigger.manual',
    { type: 'event_recap', eventId, eventTitle: title, platforms },
    AGENT_ID,
  ));
}

// ── Platform API Stubs ────────────────────────────────────────────
async function createLinkedInEvent(record: Omit<EventRecord, 'id'>): Promise<string> {
  // LinkedIn Events API — requires UGC Post access
  // https://learn.microsoft.com/en-us/linkedin/marketing/integrations/community-management/events
  log.info('Creating LinkedIn event (stub)');
  return `linkedin-event-${Date.now()}`;
}

async function createFacebookEvent(record: Omit<EventRecord, 'id'>): Promise<string> {
  // Facebook Graph API — POST /{page-id}/events
  log.info('Creating Facebook event (stub)');
  return `fb-event-${Date.now()}`;
}

async function createLumaEvent(record: Omit<EventRecord, 'id'>): Promise<string> {
  // Luma API — https://lu.ma/docs/api
  const lumaApiKey = process.env.LUMA_API_KEY;
  if (!lumaApiKey) return `mock-luma-${Date.now()}`;

  const res = await fetch('https://api.lu.ma/public/v1/event/create', {
    method: 'POST',
    headers: { 'x-luma-api-key': lumaApiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: record.title,
      description: record.description,
      start_at: record.eventDate,
      timezone: 'UTC',
      location: record.location,
    }),
  });

  if (!res.ok) {
    log.warn('Luma event creation failed');
    return `luma-fallback-${Date.now()}`;
  }

  const data = await res.json() as { event: { api_id: string } };
  return data.event.api_id;
}

// ── Entry Point ──────────────────────────────────────────────────
async function main(): Promise<void> {
  log.info('Event agent starting...');

  // Check promotion queue every hour
  await checkPromotionQueue();
  setInterval(checkPromotionQueue, 60 * 60 * 1000);
}

main().catch((err) => {
  log.error({ err }, 'Event agent crashed');
  process.exit(1);
});
