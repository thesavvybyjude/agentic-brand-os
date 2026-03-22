-- ═══════════════════════════════════════════════════════════════
-- Brand Automation System — Seed Data
-- Run AFTER schema.sql: psql $DATABASE_URL -f database/seed.sql
-- ═══════════════════════════════════════════════════════════════

-- ── Brand Guidelines ───────────────────────────────────────────
INSERT INTO knowledge_base (namespace, key, value) VALUES
('brand_guidelines', 'voice_and_tone', '{
  "personality": ["curious", "direct", "technical-but-human", "optimistic"],
  "tone_by_platform": {
    "linkedin": "Professional, insightful, long-form storytelling. No buzzwords.",
    "twitter": "Punchy, opinionated, max 2 hashtags. Hook in first 5 words.",
    "tiktok": "Conversational, fast-paced, question-driven. Speak to camera energy.",
    "reddit": "Community-native, self-aware, no sales pitch. Add value first.",
    "instagram": "Visual-first caption. Shorter sentences. Emojis OK but not excessive.",
    "youtube": "Educational, structured, chapters-friendly. Strong CTA at end.",
    "facebook": "Warm, community-building, slightly longer than Twitter.",
    "threads": "Casual Twitter-like but more nuanced. Conversation starter.",
    "github": "Technical, concise, link to docs or demo."
  },
  "banned_phrases": ["synergy", "game-changer", "disruptive", "guru", "hustle", "crushing it"],
  "cta_templates": [
    "What do you think? Drop a comment 👇",
    "Save this for later →",
    "DM me if you want to dive deeper.",
    "Full write-up in bio 🔗",
    "Agree or disagree? Let me know."
  ]
}'),
('brand_guidelines', 'visual_identity', '{
  "primary_color": "#6366F1",
  "secondary_color": "#A5B4FC",
  "accent_color": "#F59E0B",
  "background_dark": "#0F0F1A",
  "background_card": "#1A1A2E",
  "typography": {
    "heading": "Inter",
    "body": "Inter",
    "mono": "JetBrains Mono"
  },
  "logo_variants": {
    "dark_bg": "assets/logo-light.svg",
    "light_bg": "assets/logo-dark.svg",
    "icon_only": "assets/logo-icon.svg"
  },
  "image_style": "Dark, cinematic, high-contrast. Abstract tech visuals. No stock-photo smiles."
}'),
('brand_guidelines', 'content_pillars', '[
  {"pillar": "Technical Tutorials", "weight": 0.35, "description": "How-to content, code walkthroughs, system design"},
  {"pillar": "Thought Leadership", "weight": 0.25, "description": "Industry takes, predictions, opinions on AI/dev trends"},
  {"pillar": "Build in Public", "weight": 0.20, "description": "GitHub updates, project milestones, lessons learned"},
  {"pillar": "Community & Engagement", "weight": 0.10, "description": "Questions, polls, celebrating community wins"},
  {"pillar": "Career & Mindset", "weight": 0.10, "description": "Developer growth, productivity, mental models"}
]');

-- ── Platform Rules ─────────────────────────────────────────────
INSERT INTO knowledge_base (namespace, key, value) VALUES
('platform_rules', 'linkedin', '{
  "char_limit": 3000,
  "link_in_post": true,
  "max_hashtags": 5,
  "media": {"image_ratio": "1.91:1", "video_max_duration_s": 600, "carousel_slides": 10},
  "daily_post_limit": 5,
  "best_post_times_utc": ["07:00", "12:00", "17:00"]
}'),
('platform_rules', 'twitter', '{
  "char_limit": 280,
  "link_in_post": true,
  "max_hashtags": 2,
  "media": {"image_ratio": "16:9", "video_max_duration_s": 140},
  "daily_post_limit": 15,
  "best_post_times_utc": ["09:00", "15:00", "20:00"]
}'),
('platform_rules', 'instagram', '{
  "char_limit": 2200,
  "link_in_post": false,
  "link_in_bio": true,
  "max_hashtags": 30,
  "media": {"feed_ratio": "1:1", "story_ratio": "9:16", "reel_ratio": "9:16", "reel_max_duration_s": 90},
  "daily_post_limit": 3,
  "best_post_times_utc": ["11:00", "14:00", "19:00"]
}'),
('platform_rules', 'tiktok', '{
  "char_limit": 2200,
  "link_in_post": false,
  "max_hashtags": 5,
  "media": {"ratio": "9:16", "min_duration_s": 3, "max_duration_s": 600},
  "daily_post_limit": 3,
  "best_post_times_utc": ["13:00", "19:00", "23:00"]
}'),
('platform_rules', 'youtube', '{
  "title_char_limit": 100,
  "desc_char_limit": 5000,
  "media": {"ratio": "16:9", "min_duration_s": 60, "thumbnail_ratio": "16:9"},
  "daily_post_limit": 2,
  "best_post_times_utc": ["15:00", "18:00"]
}'),
('platform_rules', 'reddit', '{
  "char_limit": 40000,
  "link_in_post": true,
  "max_hashtags": 0,
  "self_promo_ratio": 0.1,
  "daily_post_limit": 2,
  "note": "Read subreddit rules before posting. Engage in comments before posting."
}'),
('platform_rules', 'threads', '{
  "char_limit": 500,
  "link_in_post": true,
  "max_hashtags": 5,
  "daily_post_limit": 10,
  "best_post_times_utc": ["09:00", "14:00", "20:00"]
}'),
('platform_rules', 'facebook', '{
  "char_limit": 63206,
  "link_in_post": true,
  "media": {"image_ratio": "1.91:1", "video_max_duration_s": 14400},
  "daily_post_limit": 3
}');

-- ── Audience Insights ──────────────────────────────────────────
INSERT INTO knowledge_base (namespace, key, value) VALUES
('audience_insights', 'personas', '[
  {
    "name": "Senior Dev Shannon",
    "age_range": "28-40",
    "platforms": ["linkedin", "twitter", "github"],
    "interests": ["system design", "career growth", "AI tools", "open source"],
    "pain_points": ["staying current with AI/LLM trends", "technical debt", "team management"]
  },
  {
    "name": "Aspiring Dev Alex",
    "age_range": "18-28",
    "platforms": ["tiktok", "instagram", "reddit", "youtube"],
    "interests": ["learning to code", "project ideas", "job hunting", "side projects"],
    "pain_points": ["imposter syndrome", "where to start", "building a portfolio"]
  },
  {
    "name": "Tech Founder Fatima",
    "age_range": "30-45",
    "platforms": ["linkedin", "twitter", "threads"],
    "interests": ["AI strategy", "startup growth", "developer tools", "product development"],
    "pain_points": ["hiring engineers", "technical strategy", "staying competitive"]
  }
]'),
('audience_insights', 'peak_engagement', '{
  "linkedin": {"best_days": ["Tuesday", "Wednesday", "Thursday"], "best_hours_utc": [7, 12, 17]},
  "twitter": {"best_days": ["Wednesday", "Thursday", "Friday"], "best_hours_utc": [9, 15, 20]},
  "instagram": {"best_days": ["Monday", "Wednesday", "Friday"], "best_hours_utc": [11, 14, 19]},
  "tiktok": {"best_days": ["Tuesday", "Thursday", "Friday"], "best_hours_utc": [13, 19, 23]},
  "youtube": {"best_days": ["Saturday", "Sunday"], "best_hours_utc": [15, 18]},
  "reddit": {"best_days": ["Monday", "Tuesday", "Wednesday"], "best_hours_utc": [9, 12, 19]}
}');

-- ── Sample Content Calendar ────────────────────────────────────
INSERT INTO content_calendar (title, description, scheduled_date, platforms, content_pillars, priority)
VALUES
  ('Building a RAG system from scratch — what I learned',
   'Deep dive into my experience building a retrieval-augmented generation pipeline, including chunking strategies and embedding model choices.',
   CURRENT_DATE + INTERVAL '2 days',
   ARRAY['linkedin','twitter','reddit']::"platform"[],
   ARRAY['Technical Tutorials', 'Build in Public'],
   8),
  ('Why most developers misunderstand async/await',
   'Common misconceptions and mental model corrections. With code examples.',
   CURRENT_DATE + INTERVAL '5 days',
   ARRAY['linkedin','twitter','tiktok','instagram']::"platform"[],
   ARRAY['Technical Tutorials', 'Thought Leadership'],
   7),
  ('Weekly build-in-public update',
   'What shipped this week, what broke, what I learned.',
   CURRENT_DATE + INTERVAL '7 days',
   ARRAY['linkedin','twitter','threads']::"platform"[],
   ARRAY['Build in Public'],
   6);
