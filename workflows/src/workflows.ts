// ═══════════════════════════════════════════════════════════════
// Temporal Workflow Definitions — Brand Automation System
// Content post, event lifecycle, and GitHub sync workflows
// ═══════════════════════════════════════════════════════════════
import {
  proxyActivities,
  sleep,
  condition,
  defineSignal,
  setHandler,
  log,
  workflowInfo,
} from '@temporalio/workflow';
import type { ContentBrief, Platform } from 'shared/types/index.js';

// ── Type-safe activity proxies ────────────────────────────────────
// Activities are defined in temporal-worker.ts
const { updateContentItemStatus, notifyHITL, sendSlackNotification } = proxyActivities<{
  updateContentItemStatus(id: string, status: string, extra?: Record<string, unknown>): Promise<void>;
  notifyHITL(contentItemId: string, reviewUrl: string): Promise<void>;
  sendSlackNotification(text: string): Promise<void>;
}>({
  startToCloseTimeout: '2 minutes',
  retry: { maximumAttempts: 3, initialInterval: '5s', backoffCoefficient: 2 },
});

// ── Signals ───────────────────────────────────────────────────────
const approveSignal = defineSignal<[{ reviewerNotes?: string }]>('approve');
const rejectSignal  = defineSignal<[{ reason: string }]>('reject');
const editSignal    = defineSignal<[{ updatedCopies: Record<string, string> }]>('edit_and_approve');

// ═══════════════════════════════════════════════════════════════
// Workflow A: Standard Content Post
// trigger → brief → design → HITL pause → publish
// ═══════════════════════════════════════════════════════════════
export async function contentPostWorkflow(
  contentItemId: string,
  brief: ContentBrief,
): Promise<{ outcome: 'published' | 'rejected' | 'timed_out' }> {
  const { workflowId } = workflowInfo();
  log.info('Content workflow started', { contentItemId, workflowId });

  // The agents handle brief generation and design via Redis events.
  // This workflow's role is to manage the HITL gate.

  // Wait for design to complete (max 15 minutes)
  let designReady = false;
  let approved = false;
  let rejected = false;
  let rejectionReason = '';
  let updatedCopies: Record<string, string> | undefined;

  // Signal handlers
  setHandler(approveSignal, () => { approved = true; });
  setHandler(rejectSignal, ({ reason }) => { rejected = true; rejectionReason = reason; });
  setHandler(editSignal, ({ updatedCopies: copies }) => { updatedCopies = copies; approved = true; });

  // Wait for status to reach hitl_pending (polled by this workflow)
  await sleep('2m'); // Allow design phase to run

  // Send HITL notification
  const reviewUrl = `${process.env.HITL_REVIEW_BASE_URL}/${contentItemId}`;
  await notifyHITL(contentItemId, reviewUrl);
  await sendSlackNotification(`👀 New post ready for review: ${reviewUrl}`);
  await updateContentItemStatus(contentItemId, 'hitl_pending');

  log.info('Waiting for HITL decision', { contentItemId });

  // Wait up to 48 hours for human decision
  const decided = await condition(
    () => approved || rejected,
    '48h',
  );

  if (!decided) {
    // Timed out — archive the post
    await updateContentItemStatus(contentItemId, 'archived', { rejection_reason: 'HITL timeout after 48h' });
    log.warn('HITL timed out — content archived', { contentItemId });
    return { outcome: 'timed_out' };
  }

  if (rejected) {
    await updateContentItemStatus(contentItemId, 'hitl_rejected', { rejection_reason: rejectionReason });
    log.info('Content rejected by reviewer', { contentItemId, rejectionReason });
    return { outcome: 'rejected' };
  }

  // Approved — update with any edits and trigger publishing
  if (updatedCopies) {
    await updateContentItemStatus(contentItemId, 'hitl_approved', { platform_copies: updatedCopies });
  } else {
    await updateContentItemStatus(contentItemId, 'hitl_approved');
  }

  log.info('Content approved — signalling publisher', { contentItemId });
  // Publisher agent picks up 'content.approved' from Redis stream
  return { outcome: 'published' };
}

// ═══════════════════════════════════════════════════════════════
// Workflow B: Event Lifecycle
// create → announce → promote x3 → day-of → recap
// ═══════════════════════════════════════════════════════════════
export async function eventLifecycleWorkflow(
  eventId: string,
  eventTitle: string,
  eventDate: string,
): Promise<{ outcome: 'completed' | 'cancelled' }> {
  log.info('Event workflow started', { eventId, eventTitle });

  const eventTimestamp = new Date(eventDate).getTime();
  const now = Date.now();

  const promotionOffsets = [
    { label: 'announcement', daysOffset: -21 },
    { label: 'early_bird',   daysOffset: -14 },
    { label: 'reminder_7d',  daysOffset: -7 },
    { label: 'reminder_24h', daysOffset: -1 },
    { label: 'day_of',       daysOffset: 0 },
    { label: 'recap',        daysOffset: 1 },
  ];

  for (const { label, daysOffset } of promotionOffsets) {
    const targetMs = eventTimestamp + daysOffset * 24 * 60 * 60 * 1000;
    const waitMs = targetMs - now;

    if (waitMs > 0) {
      log.info(`Sleeping until ${label}`, { eventId, targetDate: new Date(targetMs).toISOString() });
      await sleep(waitMs);
    }

    await sendSlackNotification(`📅 Event stage ready: *${label}* for "${eventTitle}"`);
    log.info(`Event stage fired: ${label}`, { eventId });
  }

  return { outcome: 'completed' };
}

// ═══════════════════════════════════════════════════════════════
// Workflow C: GitHub → Portfolio Sync
// webhook → filter → optional post → portfolio API sync
// ═══════════════════════════════════════════════════════════════
export async function githubSyncWorkflow(
  repo: string,
  eventType: string,
  commitMessages: string[],
  releaseTag?: string,
  releaseNotes?: string,
): Promise<{ posted: boolean }> {
  log.info('GitHub sync workflow started', { repo, eventType });

  const isSignificant =
    eventType === 'release' ||
    commitMessages.some((m) => m.toLowerCase().startsWith('feat:'));

  if (!isSignificant) {
    log.info('Not significant enough — skipping social post', { repo });
    return { posted: false };
  }

  await sendSlackNotification(
    `🚀 Significant GitHub activity in *${repo}* — content workflow triggered`,
  );

  return { posted: true };
}
