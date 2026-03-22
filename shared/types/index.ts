// ═══════════════════════════════════════════════════════════════
// Shared Types — Brand Automation System
// All message bus event shapes and shared domain models
// ═══════════════════════════════════════════════════════════════
import { z } from 'zod';

// ── Platform Enum ───────────────────────────────────────────────
export const PlatformSchema = z.enum([
  'linkedin', 'twitter', 'facebook', 'instagram', 'threads',
  'reddit', 'tiktok', 'youtube', 'github',
]);
export type Platform = z.infer<typeof PlatformSchema>;

export const ALL_PLATFORMS: Platform[] = [
  'linkedin', 'twitter', 'facebook', 'instagram', 'threads',
  'reddit', 'tiktok', 'youtube', 'github',
];

// ── Content Brief ───────────────────────────────────────────────
export const ContentBriefSchema = z.object({
  id: z.string().uuid(),
  contentItemId: z.string().uuid(),
  topic: z.string(),
  angle: z.string().describe('The unique perspective or hook for this content'),
  targetPlatforms: z.array(PlatformSchema),
  contentPillar: z.string(),
  tone: z.string(),
  keywords: z.array(z.string()),
  callToAction: z.string(),
  targetPersona: z.string(),
  estimatedReadTime: z.number().optional(), // seconds
  qualityScore: z.number().min(0).max(10),
  riskLevel: z.enum(['low', 'medium', 'high']).default('medium'),
  triggerType: z.enum(['scheduled', 'github_push', 'manual', 'event', 'trending']),
  triggerPayload: z.record(z.unknown()).optional(),
  createdAt: z.string().datetime(),
});
export type ContentBrief = z.infer<typeof ContentBriefSchema>;

// ── Asset ───────────────────────────────────────────────────────
export const AssetSchema = z.object({
  id: z.string().uuid(),
  contentItemId: z.string().uuid(),
  assetType: z.enum(['image', 'video', 'carousel_slide', 'thumbnail', 'gif']),
  platform: PlatformSchema.optional(),
  r2Key: z.string(),
  publicUrl: z.string().url(),
  width: z.number().optional(),
  height: z.number().optional(),
  durationMs: z.number().optional(),
  fileSizeBytes: z.number().optional(),
  mimeType: z.string().optional(),
  altText: z.string().optional(),
  slideOrder: z.number().optional(),
});
export type Asset = z.infer<typeof AssetSchema>;

// ── Platform Copy ───────────────────────────────────────────────
export type PlatformCopy = Partial<Record<Platform, string>>;
export type PlatformHashtags = Partial<Record<Platform, string[]>>;

// ── Publish Receipt ─────────────────────────────────────────────
export interface PublishReceipt {
  platform: Platform;
  platformPostId: string;
  platformUrl: string;
  publishedAt: string;
}

// ── GitHub Activity Event ────────────────────────────────────────
export interface GitActivity {
  repo: string;
  eventType: 'push' | 'release' | 'pr_merged';
  ref?: string;
  commitMessages?: string[];
  releaseTag?: string;
  releaseNotes?: string;
  receivedAt: string;
}

// ── Engagement Event ─────────────────────────────────────────────
export interface EngagementEvent {
  platform: Platform;
  platformMessageId: string;
  platformPostId?: string;
  authorHandle: string;
  authorDisplayName?: string;
  messageText: string;
  receivedAt: string;
}

// ── Event Record (Brand Event, not JS Event) ─────────────────────
export interface EventRecord {
  id: string;
  title: string;
  description: string;
  eventDate: string;
  location: string;
  platforms: Platform[];
  lumaUrl?: string;
}

// ── Redis Stream Event Types ─────────────────────────────────────
export type StreamEventType =
  | 'trigger.scheduled'
  | 'trigger.github'
  | 'trigger.manual'
  | 'content.brief.created'
  | 'assets.ready'
  | 'content.approved'
  | 'content.rejected'
  | 'post.published'
  | 'engagement.received'
  | 'event.created'
  | 'agent.heartbeat'
  | 'agent.error'
  | 'audience.insights.updated'
  | 'learning.trend.detected'
  | 'performance.metrics.updated'
  | 'repurposing.candidate.found'
  | 'campaign.stage.started'
  | 'content.flagged';

export interface StreamEvent<T = unknown> {
  type: StreamEventType;
  payload: T;
  agentId: string;
  timestamp: string;
  correlationId?: string;
}

// ── Content Status ───────────────────────────────────────────────
export type ContentStatus =
  | 'brief_pending' | 'brief_ready' | 'design_pending' | 'design_ready'
  | 'hitl_pending' | 'hitl_approved' | 'hitl_rejected' | 'publishing'
  | 'published' | 'failed' | 'archived';

// ── Agent Health ─────────────────────────────────────────────────
export interface AgentHealth {
  agentName: string;
  status: 'healthy' | 'degraded' | 'down';
  lastHeartbeat: string;
  processedCount: number;
  errorCount: number;
  currentTask?: string;
}

// ── Knowledge Base Entry ─────────────────────────────────────────
export interface KnowledgeEntry {
  namespace: string;
  key: string;
  value: unknown;
  version: number;
  updatedAt: string;
}
