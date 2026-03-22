// ═══════════════════════════════════════════════════════════════
// Voice Model Utility
// Analyzes and enforces the personal brand voice for content and replies
// ═══════════════════════════════════════════════════════════════
import OpenAI from 'openai';
import { getSupabaseAdmin } from './supabase.js';
import { createAgentLogger } from './logger.js';

const log = createAgentLogger('voice-model');

/**
 * In a full production system, this fetches RAG embeddings of 
 * thousands of previous posts to construct a dynamic persona prompt.
 */
async function getVoiceGuidelines() {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase.from('knowledge_base')
    .select('value')
    .eq('namespace', 'brand_guidelines')
    .eq('key', 'voice_prompt')
    .single();

  if (data?.value) {
    return data.value;
  }

  // Fallback default voice if DB isn't seeded
  return `
- Tone: Confident, technical, yet accessible. Avoid corporate jargon.
- Structure: Short, punchy sentences. High information density.
- Quirks: Often uses bullet points, minimal emojis (only 1-2 per post). 
- Banned phrases: "In today's fast-paced world", "Synergy", "Game-changer".
  `.trim();
}

/**
 * Formats a given piece of text to strictly adhere to the personal Voice Model
 */
export async function applyVoiceModel(draftText: string, platformContext: string): Promise<string> {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const guidelines = await getVoiceGuidelines();

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL ?? 'gpt-4o',
      messages: [
        { 
          role: 'system', 
          content: `You are a voice-matching AI. Rewrite the provided draft to EXACTLY match the following brand voice guidelines. Context: ${platformContext}\n\nGuidelines:\n${guidelines}` 
        },
        { role: 'user', content: draftText }
      ],
      temperature: 0.4,
    });

    return response.choices[0].message.content ?? draftText;
  } catch (error) {
    log.error({ error }, 'Failed to apply voice model, returning original draft');
    return draftText;
  }
}
