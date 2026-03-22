-- ═══════════════════════════════════════════════════════════════
-- Brand Automation System — Supabase PostgreSQL Schema
-- Run: psql $DATABASE_URL -f database/schema.sql
-- ═══════════════════════════════════════════════════════════════

-- ── Extensions ──────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ── Enums ───────────────────────────────────────────────────────
CREATE TYPE content_status AS ENUM (
  'brief_pending', 'brief_ready', 'design_pending', 'design_ready',
  'hitl_pending', 'hitl_approved', 'hitl_rejected', 'publishing',
  'published', 'failed', 'archived'
);

CREATE TYPE platform AS ENUM (
  'linkedin', 'twitter', 'facebook', 'instagram', 'threads',
  'reddit', 'tiktok', 'youtube', 'github'
);

CREATE TYPE asset_type AS ENUM (
  'image', 'video', 'carousel_slide', 'thumbnail', 'gif'
);

CREATE TYPE engagement_intent AS ENUM (
  'positive', 'neutral', 'negative', 'question', 'spam',
  'collaboration', 'complaint', 'compliment'
);

CREATE TYPE hitl_status AS ENUM (
  'pending_review', 'approved', 'edited_approved', 'rejected'
);

CREATE TYPE event_status AS ENUM (
  'draft', 'announced', 'promoting', 'day_of', 'completed', 'cancelled'
);

CREATE TYPE agent_name AS ENUM (
  'strategy-agent', 'design-agent', 'publisher-agent',
  'engagement-agent', 'event-agent', 'monitor-agent', 'temporal-worker'
);

-- ── Knowledge Base ───────────────────────────────────────────────
CREATE TABLE knowledge_base (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  namespace   TEXT NOT NULL,          -- 'brand_guidelines' | 'platform_rules' | 'audience_insights'
  key         TEXT NOT NULL,
  value       JSONB NOT NULL,
  version     INTEGER DEFAULT 1,
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (namespace, key)
);

CREATE INDEX idx_knowledge_base_namespace ON knowledge_base(namespace);

-- ── Content Calendar ─────────────────────────────────────────────
CREATE TABLE content_calendar (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title           TEXT NOT NULL,
  description     TEXT,
  scheduled_date  DATE NOT NULL,
  platforms       platform[] NOT NULL DEFAULT '{}',
  campaign_tag    TEXT,
  content_pillars TEXT[] DEFAULT '{}',  -- e.g. ['thought-leadership', 'tutorial']
  priority        INTEGER DEFAULT 5 CHECK (priority BETWEEN 1 AND 10),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_calendar_scheduled ON content_calendar(scheduled_date);

-- ── Content Items ────────────────────────────────────────────────
CREATE TABLE content_items (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  calendar_id         UUID REFERENCES content_calendar(id) ON DELETE SET NULL,
  temporal_workflow_id TEXT,               -- Temporal workflow ID for resuming/cancelling
  status              content_status NOT NULL DEFAULT 'brief_pending',
  trigger_type        TEXT,                -- 'scheduled' | 'github_push' | 'manual' | 'event'
  trigger_payload     JSONB,
  brief               JSONB,               -- ContentBrief object
  quality_score       NUMERIC(4,2),        -- 0.00–10.00, gates design step
  platform_copies     JSONB DEFAULT '{}',  -- { linkedin: "...", twitter: "...", ... }
  hashtags            JSONB DEFAULT '{}',  -- { linkedin: [...], twitter: [...], ... }
  platforms           platform[] NOT NULL DEFAULT '{}',
  rejection_reason    TEXT,
  reviewer_notes      TEXT,
  reviewed_by         TEXT,
  reviewed_at         TIMESTAMPTZ,
  published_at        TIMESTAMPTZ,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_content_status ON content_items(status);
CREATE INDEX idx_content_created ON content_items(created_at DESC);
CREATE INDEX idx_content_workflow ON content_items(temporal_workflow_id);

-- ── Assets ───────────────────────────────────────────────────────
CREATE TABLE assets (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content_item_id UUID NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  asset_type      asset_type NOT NULL,
  platform        platform,              -- NULL means master/generic asset
  r2_key          TEXT NOT NULL,         -- Cloudflare R2 object key
  public_url      TEXT NOT NULL,
  width           INTEGER,
  height          INTEGER,
  duration_ms     INTEGER,               -- For video assets
  file_size_bytes BIGINT,
  mime_type       TEXT,
  alt_text        TEXT,
  slide_order     INTEGER,               -- For carousel slides
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_assets_content_item ON assets(content_item_id);
CREATE INDEX idx_assets_platform ON assets(platform);

-- ── Publish Log ──────────────────────────────────────────────────
CREATE TABLE publish_log (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content_item_id UUID NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  platform        platform NOT NULL,
  platform_post_id TEXT,                 -- Native post ID returned by the platform
  platform_url    TEXT,                  -- Direct link to the published post
  status          TEXT NOT NULL DEFAULT 'success', -- 'success' | 'failed' | 'rate_limited'
  error_message   TEXT,
  retry_count     INTEGER DEFAULT 0,
  published_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_publish_log_content ON publish_log(content_item_id);
CREATE INDEX idx_publish_log_platform ON publish_log(platform, published_at DESC);

-- ── Engagement Queue ─────────────────────────────────────────────
CREATE TABLE engagement_queue (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform            platform NOT NULL,
  platform_message_id TEXT NOT NULL,
  platform_post_id    TEXT,              -- The post this is a reply to (if applicable)
  author_handle       TEXT,
  author_display_name TEXT,
  relationship_tag    TEXT,             -- 'superfan' | 'collaborator' | 'stranger' | 'blocked'
  message_text        TEXT NOT NULL,
  sentiment           engagement_intent,
  ai_draft_reply      TEXT,
  hitl_status         hitl_status NOT NULL DEFAULT 'pending_review',
  approved_reply      TEXT,
  reply_sent_at       TIMESTAMPTZ,
  reviewed_by         TEXT,
  reviewed_at         TIMESTAMPTZ,
  received_at         TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_engagement_hitl ON engagement_queue(hitl_status, received_at DESC);
CREATE INDEX idx_engagement_platform ON engagement_queue(platform);
UNIQUE INDEX idx_engagement_dedup ON engagement_queue(platform, platform_message_id);

-- ── Events ───────────────────────────────────────────────────────
CREATE TABLE events (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title               TEXT NOT NULL,
  description         TEXT,
  event_date          TIMESTAMPTZ NOT NULL,
  location            TEXT,              -- Physical or 'Online'
  status              event_status NOT NULL DEFAULT 'draft',
  platforms           platform[] DEFAULT '{}',
  linkedin_event_id   TEXT,
  facebook_event_id   TEXT,
  luma_event_id       TEXT,
  luma_url            TEXT,
  registration_count  INTEGER DEFAULT 0,
  attendee_count      INTEGER DEFAULT 0,
  promotion_stages    JSONB DEFAULT '[]', -- Array of { stage, content_item_id, scheduled_at, done }
  recap_content_id    UUID REFERENCES content_items(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ── GitHub Activity ───────────────────────────────────────────────
CREATE TABLE github_activity (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  repo            TEXT NOT NULL,
  event_type      TEXT NOT NULL,  -- 'push' | 'release' | 'pr_merged'
  ref             TEXT,
  commit_messages TEXT[],
  release_tag     TEXT,
  release_notes   TEXT,
  should_post     BOOLEAN DEFAULT FALSE,
  content_item_id UUID REFERENCES content_items(id) ON DELETE SET NULL,
  received_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ── Agent Logs ────────────────────────────────────────────────────
CREATE TABLE agent_logs (
  id              BIGSERIAL PRIMARY KEY,
  agent           agent_name NOT NULL,
  level           TEXT NOT NULL DEFAULT 'info', -- 'debug' | 'info' | 'warn' | 'error'
  message         TEXT NOT NULL,
  context         JSONB,
  content_item_id UUID REFERENCES content_items(id) ON DELETE SET NULL,
  workflow_id     TEXT,
  duration_ms     INTEGER,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_agent_logs_agent ON agent_logs(agent, created_at DESC);
CREATE INDEX idx_agent_logs_level ON agent_logs(level, created_at DESC);

-- ── Rate Limit Ledger ─────────────────────────────────────────────
CREATE TABLE rate_limit_ledger (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform    platform NOT NULL,
  action      TEXT NOT NULL,       -- 'post' | 'comment' | 'dm' | 'follow'
  used        INTEGER DEFAULT 0,
  limit_max   INTEGER NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  window_end   TIMESTAMPTZ NOT NULL,
  UNIQUE (platform, action, window_start)
);

-- ── Realtime Subscriptions (Supabase) ────────────────────────────
ALTER TABLE content_items REPLICA IDENTITY FULL;
ALTER TABLE engagement_queue REPLICA IDENTITY FULL;
ALTER TABLE agent_logs REPLICA IDENTITY FULL;

-- Enable realtime
BEGIN;
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime FOR TABLE
    content_items, engagement_queue, agent_logs, events;
COMMIT;

-- ── Timestamp Auto-Update Trigger ─────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_content_items_updated
  BEFORE UPDATE ON content_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_calendar_updated
  BEFORE UPDATE ON content_calendar
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_events_updated
  BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Evergreen Content ─────────────────────────────────────────────
CREATE TABLE evergreen_content (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content             TEXT NOT NULL,
  platform            platform NOT NULL,
  last_used           TIMESTAMPTZ,
  performance_score   NUMERIC(4,2),
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_evergreen_updated
  BEFORE UPDATE ON evergreen_content
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
