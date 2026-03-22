// ═══════════════════════════════════════════════════════════════
// Strategy Agent — Brand Automation System
// Generates ContentBriefs from brand guidelines + trending signals
// ═══════════════════════════════════════════════════════════════
import OpenAI from 'openai';
import { v4 as uuidv4 } from 'uuid';
import {
  consumeEvents, publishEvent, createEvent,
} from 'shared/utils/redis.js';
import {
  getSupabaseAdmin, getKnowledgeEntry, updateContentStatus, insertAgentLog,
} from 'shared/utils/supabase.js';
import { createAgentLogger } from 'shared/utils/logger.js';
import type { ContentBrief, GitActivity, StreamEvent } from 'shared/types/index.js';
import { BRIEF_SYSTEM_PROMPT, buildBriefUserPrompt } from './prompts.js';

const AGENT_ID = 'strategy-agent';
const QUALITY_SCORE_THRESHOLD = 5.5;
const log = createAgentLogger(AGENT_ID);

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ── Main handler ─────────────────────────────────────────────────
async function handleTrigger(event: StreamEvent): Promise<void> {
  const { type, payload, correlationId } = event;
  log.info({ eventType: type, correlationId }, 'Trigger received');

  // Create content item record
  const { data: contentItem, error } = await getSupabaseAdmin()
    .from('content_items')
    .insert({
      status: 'brief_pending',
      trigger_type: type.replace('trigger.', ''),
      trigger_payload: payload as Record<string, unknown>,
    })
    .select('id')
    .single();

  if (error || !contentItem) {
    log.error({ error }, 'Failed to create content item');
    return;
  }

  const contentItemId = contentItem.id as string;
  log.info({ contentItemId }, 'Content item created');

  try {
    // Pull context from knowledge base
    const [brandGuidelines, platformRules, audienceInsights, contentPillars] =
      await Promise.all([
        getKnowledgeEntry('brand_guidelines', 'voice_and_tone'),
        getKnowledgeEntry('platform_rules', 'linkedin'), // sample
        getKnowledgeEntry('audience_insights', 'personas'),
        getKnowledgeEntry('brand_guidelines', 'content_pillars'),
      ]);

    // Determine target platforms from trigger
    const platforms = determinePlatforms(type, payload);

    // Generate content brief via GPT-4o
    const userPrompt = buildBriefUserPrompt({
      triggerType: type,
      triggerPayload: payload,
      brandGuidelines,
      contentPillars,
      audienceInsights,
      targetPlatforms: platforms,
    });

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL ?? 'gpt-4o',
      messages: [
        { role: 'system', content: BRIEF_SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });

    const raw = JSON.parse(completion.choices[0].message.content ?? '{}');
    const brief: ContentBrief = {
      id: uuidv4(),
      contentItemId,
      topic: raw.topic,
      angle: raw.angle,
      targetPlatforms: platforms,
      contentPillar: raw.contentPillar,
      tone: raw.tone,
      keywords: raw.keywords ?? [],
      callToAction: raw.callToAction,
      targetPersona: raw.targetPersona,
      qualityScore: raw.qualityScore ?? 0,
      triggerType: type.replace('trigger.', '') as ContentBrief['triggerType'],
      triggerPayload: payload as Record<string, unknown>,
      createdAt: new Date().toISOString(),
    };

    log.info({ qualityScore: brief.qualityScore, topic: brief.topic }, 'Brief generated');

    // Gate: only proceed if quality score is above threshold
    if (brief.qualityScore < QUALITY_SCORE_THRESHOLD) {
      log.warn({ qualityScore: brief.qualityScore, threshold: QUALITY_SCORE_THRESHOLD }, 'Brief below quality threshold — archiving');
      await updateContentStatus(contentItemId, 'archived', { rejection_reason: `Quality score ${brief.qualityScore} below threshold` });
      return;
    }

    // Save brief to DB
    await updateContentStatus(contentItemId, 'brief_ready', {
      brief,
      platforms,
    });

    // Publish to stream
    await publishEvent(createEvent(
      'content.brief.created',
      brief,
      AGENT_ID,
      correlationId,
    ));

    await insertAgentLog(AGENT_ID, 'info', `Brief created for: ${brief.topic}`, { contentItemId, qualityScore: brief.qualityScore });
    log.info({ contentItemId }, 'Brief published to stream');

  } catch (err) {
    log.error({ err, contentItemId }, 'Strategy agent error');
    await updateContentStatus(contentItemId, 'failed');
    await insertAgentLog(AGENT_ID, 'error', `Failed to generate brief`, { contentItemId, err: String(err) });
  }
}

// ── GitHub trigger handler ───────────────────────────────────────
async function handleGitHubTrigger(event: StreamEvent): Promise<void> {
  const activity = event.payload as GitActivity;

  // Filter: only major events warrant a post
  const isSignificant =
    activity.eventType === 'release' ||
    (activity.eventType === 'push' && activity.commitMessages &&
      activity.commitMessages.some((m: string) => m.toLowerCase().includes('feat:')));

  if (!isSignificant) {
    log.info({ repo: activity.repo, eventType: activity.eventType }, 'GitHub event filtered — not significant');
    return;
  }

  await handleTrigger(event);
}

// ── Daily scheduled trigger ──────────────────────────────────────
async function runDailyBriefing(): Promise<void> {
  const { data: calendarItems } = await getSupabaseAdmin()
    .from('content_calendar')
    .select('*')
    .eq('scheduled_date', new Date().toISOString().slice(0, 10))
    .order('priority', { ascending: false });

  if (!calendarItems || calendarItems.length === 0) {
    log.info('No calendar items for today');
    return;
  }

  for (const item of calendarItems) {
    log.info({ calendarId: item.id, title: item.title }, 'Processing calendar item');
    await publishEvent(createEvent(
      'trigger.scheduled',
      { calendarId: item.id, title: item.title, description: item.description, platforms: item.platforms },
      AGENT_ID,
    ));
    // Stagger by 30s to avoid thundering herd
    await new Promise((r) => setTimeout(r, 30_000));
  }
}

// ── Helpers ──────────────────────────────────────────────────────
function determinePlatforms(triggerType: string, payload: unknown): ContentBrief['targetPlatforms'] {
  if (triggerType === 'trigger.scheduled') {
    return (payload as Record<string, unknown>).platforms as ContentBrief['targetPlatforms'] ?? ['linkedin', 'twitter'];
  }
  if (triggerType === 'trigger.github') {
    return ['linkedin', 'twitter', 'reddit'];
  }
  return ['linkedin', 'twitter'];
}

// ── Entry Point ──────────────────────────────────────────────────
async function main(): Promise<void> {
  log.info('Strategy agent starting...');

  // Kick off daily briefing immediately on startup
  await runDailyBriefing();

  // Schedule daily at 06:00 UTC
  const scheduleNext = () => {
    const now = new Date();
    const next = new Date();
    next.setUTCHours(6, 0, 0, 0);
    if (next <= now) next.setUTCDate(next.getUTCDate() + 1);
    const delay = next.getTime() - now.getTime();
    setTimeout(async () => {
      await runDailyBriefing();
      scheduleNext();
    }, delay);
    log.info({ nextRunAt: next.toISOString() }, 'Daily briefing scheduled');
  };
  scheduleNext();

  // Listen for triggers on the message bus
  await consumeEvents(
    `${AGENT_ID}-consumer`,
    ['trigger.scheduled', 'trigger.manual'],
    handleTrigger,
  );
}

main().catch((err) => {
  log.error({ err }, 'Strategy agent crashed');
  process.exit(1);
});
