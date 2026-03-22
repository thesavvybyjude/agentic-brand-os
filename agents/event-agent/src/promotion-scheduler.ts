// ═══════════════════════════════════════════════════════════════
// Event Agent — Promotion Scheduler
// Computes promotion date sequence from event date
// ═══════════════════════════════════════════════════════════════
import type { EventRecord } from 'shared/types/index.js';

export interface PromotionStage {
  stage: 'announcement' | 'early_bird' | 'reminder_7d' | 'reminder_24h' | 'day_of';
  label: string;
  scheduledAt: string; // ISO date
  done: boolean;
  contentItemId?: string;
}

export function buildPromotionTimeline(event: EventRecord): PromotionStage[] {
  const eventDate = new Date(event.eventDate);

  const stages: Array<{ stage: PromotionStage['stage']; label: string; offsetDays: number }> = [
    { stage: 'announcement', label: '📢 Event Announcement', offsetDays: -21 },
    { stage: 'early_bird',   label: '🐦 Early Bird Reminder', offsetDays: -14 },
    { stage: 'reminder_7d',  label: '⏰ 1 Week Reminder',     offsetDays: -7 },
    { stage: 'reminder_24h', label: '🔔 Last Call (24h)',      offsetDays: -1 },
    { stage: 'day_of',       label: '🎯 Day Of',              offsetDays: 0 },
  ];

  const now = new Date();

  return stages.map(({ stage, label, offsetDays }) => {
    const scheduled = new Date(eventDate);
    scheduled.setDate(scheduled.getDate() + offsetDays);
    scheduled.setUTCHours(9, 0, 0, 0); // 9 AM UTC

    return {
      stage,
      label,
      // If the scheduled date is in the past (event is sooner than the offset), fire tomorrow
      scheduledAt: scheduled < now
        ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        : scheduled.toISOString(),
      done: false,
    };
  });
}
