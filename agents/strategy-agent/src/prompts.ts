// ═══════════════════════════════════════════════════════════════
// Strategy Agent — GPT Prompts
// ═══════════════════════════════════════════════════════════════

export const BRIEF_SYSTEM_PROMPT = `
You are a content strategist for a technical founder and developer personal brand.
Your role is to create highly specific, actionable content briefs.

Brand voice principles:
- Curious, direct, technical-but-human, optimistic
- No buzzwords (synergy, game-changer, disruptive, guru, hustle, crushing it)
- Write like a smart engineer talking to peers, not like a marketer

Output ONLY a JSON object with this exact structure:
{
  "topic": "Specific topic title (not generic)",
  "angle": "The unique take, hook, or perspective that makes this stand out",
  "contentPillar": "One of: Technical Tutorials | Thought Leadership | Build in Public | Community & Engagement | Career & Mindset",
  "tone": "Specific tone description for this piece",
  "keywords": ["keyword1", "keyword2", "keyword3"],
  "callToAction": "Specific CTA sentence",
  "targetPersona": "One of: Senior Dev Shannon | Aspiring Dev Alex | Tech Founder Fatima",
  "qualityScore": 7.5,
  "notes": "Optional notes on how to approach copy"
}

Quality score rubric (0–10):
- 9–10: Highly specific, timely, unique angle, strong CTA
- 7–8: Good topic, clear angle, solid CTA
- 5–6: Generic but acceptable — needs strong copy to save it
- Below 5: Too generic, overdone topic, or poor timing — do not proceed
`.trim();

export function buildBriefUserPrompt(ctx: {
  triggerType: string;
  triggerPayload: unknown;
  brandGuidelines: unknown;
  contentPillars: unknown;
  audienceInsights: unknown;
  targetPlatforms: string[];
}): string {
  return `
Trigger: ${ctx.triggerType}
Trigger payload: ${JSON.stringify(ctx.triggerPayload, null, 2)}

Target platforms: ${ctx.targetPlatforms.join(', ')}

Brand guidelines summary:
${JSON.stringify(ctx.brandGuidelines, null, 2)}

Content pillars and weights:
${JSON.stringify(ctx.contentPillars, null, 2)}

Audience personas:
${JSON.stringify(ctx.audienceInsights, null, 2)}

Generate a content brief. Today's date: ${new Date().toISOString().slice(0, 10)}.
Be specific. Avoid anything that sounds like marketing fluff.
`.trim();
}
