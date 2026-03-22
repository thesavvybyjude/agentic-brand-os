// ═══════════════════════════════════════════════════════════════
// Engagement Agent — Classifier
// GPT-4o based intent classification + reply drafter
// ═══════════════════════════════════════════════════════════════
import OpenAI from 'openai';
import type { EngagementEvent } from 'shared/types/index.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export type EngagementIntent =
  | 'positive' | 'neutral' | 'negative' | 'question'
  | 'spam' | 'collaboration' | 'complaint' | 'compliment';

interface ClassificationResult {
  intent: EngagementIntent;
  draftReply: string;
}

const SYSTEM_PROMPT = `
You are managing engagement for a technical founder's personal brand.
Classify the intent of the following message and draft a reply.

Guidelines for replies:
- Be genuine, human, and concise (under 150 chars for Twitter, up to 300 for LinkedIn).
- Match the energy of the message — warm for warm, technical for technical.
- Never be defensive, never argue. For complaints, acknowledge and offer to DM.
- For collaboration inquiries, express interest and suggest continuing via DM/email.
- For spam or irrelevant promotion, output intent "spam" and reply "".

Output ONLY a JSON object:
{
  "intent": "positive|neutral|negative|question|spam|collaboration|complaint|compliment",
  "draftReply": "The draft reply text or empty string if spam"
}
`.trim();

export async function classifyAndDraftReply(
  event: EngagementEvent,
): Promise<ClassificationResult> {
  const userPrompt = `
Platform: ${event.platform}
Author: ${event.authorHandle ?? 'unknown'}
Message: "${event.messageText}"
`.trim();

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL ?? 'gpt-4o',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.5,
    });

    const result = JSON.parse(completion.choices[0].message.content ?? '{}') as ClassificationResult;
    return result;
  } catch {
    // Fallback: neutral, no draft
    return { intent: 'neutral', draftReply: '' };
  }
}
