// ═══════════════════════════════════════════════════════════════
// Design Agent — Prompts
// ═══════════════════════════════════════════════════════════════
import type { ContentBrief, Platform } from 'shared/types/index.js';

const PLATFORM_COPY_INSTRUCTIONS: Record<string, string> = {
  linkedin: 'Professional, long-form (300–1500 chars). Open with a hook. Use line breaks. End with a question or CTA. No buzzwords.',
  twitter: 'Max 260 chars (leave room for hashtags). Hook in first 6 words. One idea only.',
  instagram: 'Visual-first. Keep it under 150 chars before "more". Emojis OK. Conversational.',
  tiktok: 'Very short caption (under 100 chars). Punchy. Drive to watch the video.',
  reddit: 'Community-native. No self-promotion smell. Add value-first framing. Title + body format.',
  threads: 'Like Twitter but slightly more nuanced (max 500 chars). Conversation starter.',
  facebook: 'Warm and community-focused. Up to 300 chars. Link-friendly.',
  youtube: 'YouTube video description. First 2 lines are above the fold (important!). Include chapters if applicable.',
  github: 'Technical and concise. Link to demo or docs. Use markdown.',
};

export function buildCopyPrompt(brief: ContentBrief, platform: Platform): string {
  const instructions = PLATFORM_COPY_INSTRUCTIONS[platform] ?? 'Keep it concise and on-brand.';
  return `
You are writing a social media post for ${platform}.

Topic: ${brief.topic}
Angle: ${brief.angle}
Tone: ${brief.tone}
Keywords: ${brief.keywords.join(', ')}
CTA: ${brief.callToAction}

Platform instructions: ${instructions}

Write ONLY the post copy. No quotes, no explanations, no hashtags (those are added separately).
`.trim();
}

export function buildImagePrompt(brief: ContentBrief): string {
  return `
Dark, cinematic, high-contrast digital art representing: "${brief.topic}".
Style: Abstract tech visualization. Deep navy and indigo background with glowing purple and amber accents.
No text, no people, no stock-photo aesthetics.
Mood: ${brief.tone}.
Visual metaphors related to: ${brief.keywords.slice(0, 3).join(', ')}.
Professional, premium, suitable for LinkedIn and Instagram.
`.trim();
}
