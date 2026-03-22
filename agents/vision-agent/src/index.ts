// ═══════════════════════════════════════════════════════════════
// Vision Verification Agent (Agent #13)
// Acts as an automated Art Director. Examines DALL-E/Midjourney 
// image outputs using GPT-4o Vision to explicitly detect garbled 
// typography or severe brand guideline violations.
// ═══════════════════════════════════════════════════════════════

import { createAgentLogger } from 'shared/utils/logger.js';
import { consumeEvents, publishEvent } from 'shared/utils/redis.js';
import type { StreamEvent } from 'shared/types/index.js';

const log = createAgentLogger('vision-agent');

export async function verifyImageContents(imageUrl: string, expectedText?: string): Promise<{ passes: boolean, reason?: string }> {
  log.info({ imageUrl, expectedText }, 'Running GPT-4o Vision scan on newly generated image');
  
  // MOCK: In production, we send the image buffer or URL to OpenAI ChatCompletions API 
  // with a prompt: "Does this image contain the exact text '{expectedText}'? Are there any garbled letters/typos?"
  
  await new Promise(r => setTimeout(r, 1200));

  // Simulating random typography failure common in DALL-E
  const isGarbled = Math.random() > 0.85; 
  
  if (isGarbled) {
    return { passes: false, reason: 'Detected hallucinations in generated typography against requested brand text.' };
  }
  
  return { passes: true };
}

async function start() {
  log.info('👁️ Vision Verification Agent starting...');

  await consumeEvents(
    'vision-consumer-1',
    ['assets.ready'], // Event when an image comes off the Designer belt
    async (event: StreamEvent) => {
      const { imageUrl, expectedCopy, assetId } = event.payload as any;
      if (!imageUrl) return;

      const verification = await verifyImageContents(imageUrl, expectedCopy);

      if (verification.passes) {
         log.info({ assetId }, 'Image passed Visual Verification.');
         // Hand off to Safety / HITL Pipeline
      } else {
         log.warn({ assetId, reason: verification.reason }, 'Image FAILED Visual Verification. Queuing retry request...');
         // Emits a rebuild request so it loops back to the Designer automatically, 
         // saving the human from ever seeing the bad typo.
         await publishEvent({
            type: 'agent.error', // Or a custom 'content.generation.retry'
            agentId: 'vision-agent',
            timestamp: new Date().toISOString(),
            payload: { assetId, error: verification.reason, action: 'retry_asset' }
         });
      }
    },
    { groupName: 'vision-validators' }
  );
}

start().catch((err) => {
  log.error({ err }, 'Fatal error in Vision Agent');
  process.exit(1);
});
