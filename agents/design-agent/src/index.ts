// ═══════════════════════════════════════════════════════════════
// Design Agent — Brand Automation System
// Generates branded copy + visual assets for each ContentBrief
// ═══════════════════════════════════════════════════════════════
import OpenAI from 'openai';
import { v4 as uuidv4 } from 'uuid';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { consumeEvents, publishEvent, createEvent } from 'shared/utils/redis.js';
import { getSupabaseAdmin, updateContentStatus, insertAgentLog } from 'shared/utils/supabase.js';
import { createAgentLogger } from 'shared/utils/logger.js';
import type { ContentBrief, Asset, StreamEvent, Platform } from 'shared/types/index.js';
import { buildCopyPrompt, buildImagePrompt } from './prompts.js';
import { resizeForPlatform } from './asset-builder.js';

const AGENT_ID = 'design-agent';
const log = createAgentLogger(AGENT_ID);

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const s3 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? '',
  },
});

// ── Main Handler ─────────────────────────────────────────────────
async function handleBriefCreated(event: StreamEvent): Promise<void> {
  const brief = event.payload as ContentBrief;
  const { contentItemId } = brief;

  log.info({ contentItemId, topic: brief.topic }, 'Brief received — starting design');
  await updateContentStatus(contentItemId, 'design_pending');

  try {
    // Step 1: Generate platform-specific copy
    const platformCopies = await generatePlatformCopies(brief);
    const platformHashtags = generateHashtags(brief);

    // Step 2: Generate master image
    const imageUrl = await generateImage(brief);

    // Step 3: For each platform, adapt/resize image and store
    const assets: Asset[] = [];
    for (const platform of brief.targetPlatforms) {
      const asset = await processAssetForPlatform(contentItemId, imageUrl, platform);
      if (asset) assets.push(asset);
    }

    // Step 4: Store assets in Supabase
    if (assets.length > 0) {
      await getSupabaseAdmin().from('assets').insert(assets);
    }

    // Step 5: Update content item with copy and assets
    await updateContentStatus(contentItemId, 'design_ready', {
      platform_copies: platformCopies,
      hashtags: platformHashtags,
    });

    // Step 6: Publish to stream
    await publishEvent(createEvent(
      'assets.ready',
      { contentItemId, brief, assets, platformCopies },
      AGENT_ID,
      event.correlationId,
    ));

    await insertAgentLog(AGENT_ID, 'info', `Assets ready for: ${brief.topic}`, { contentItemId, assetCount: assets.length });
    log.info({ contentItemId, assetCount: assets.length }, 'Design complete');

    // Step 7: Immediately queue for HITL
    await updateContentStatus(contentItemId, 'hitl_pending');
    await insertAgentLog(AGENT_ID, 'info', 'Queued for HITL review', { contentItemId });

  } catch (err) {
    log.error({ err, contentItemId }, 'Design agent error');
    await updateContentStatus(contentItemId, 'failed');
    await insertAgentLog(AGENT_ID, 'error', `Design failed`, { contentItemId, err: String(err) });
  }
}

// ── Generate platform-adapted copy ───────────────────────────────
async function generatePlatformCopies(brief: ContentBrief): Promise<Record<string, string>> {
  const copies: Record<string, string> = {};

  for (const platform of brief.targetPlatforms) {
    const prompt = buildCopyPrompt(brief, platform);
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL ?? 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.75,
    });
    copies[platform] = completion.choices[0].message.content?.trim() ?? '';
  }

  return copies;
}

// ── Generate hashtags per platform ───────────────────────────────
function generateHashtags(brief: ContentBrief): Record<string, string[]> {
  const base = brief.keywords.map((k) => `#${k.replace(/\s+/g, '')}`);
  return Object.fromEntries(
    brief.targetPlatforms.map((p) => [
      p,
      p === 'reddit' ? [] : base.slice(0, p === 'instagram' ? 10 : 3),
    ]),
  );
}

// ── Generate master image via DALL·E 3 ───────────────────────────
async function generateImage(brief: ContentBrief): Promise<string> {
  const prompt = buildImagePrompt(brief);
  const response = await openai.images.generate({
    model: 'dall-e-3',
    prompt,
    n: 1,
    size: '1792x1024',
    quality: 'hd',
    style: 'vivid',
  });

  const imageUrl = response.data?.[0]?.url;
  if (!imageUrl) throw new Error('DALL-E returned no image URL');
  return imageUrl;
}

// ── Process and store asset for a specific platform ───────────────
async function processAssetForPlatform(
  contentItemId: string,
  masterImageUrl: string,
  platform: Platform,
): Promise<Asset | null> {
  try {
    const { buffer, width, height, mimeType } = await resizeForPlatform(masterImageUrl, platform);

    const r2Key = `assets/${contentItemId}/${platform}-${uuidv4()}.webp`;
    await s3.send(new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: r2Key,
      Body: buffer,
      ContentType: mimeType,
    }));

    const publicUrl = `${process.env.R2_PUBLIC_URL}/${r2Key}`;

    return {
      id: uuidv4(),
      contentItemId,
      assetType: 'image',
      platform,
      r2Key,
      publicUrl,
      width,
      height,
      mimeType,
      altText: `Brand post image for ${platform}`,
    };
  } catch (err) {
    log.error({ err, platform, contentItemId }, 'Asset processing failed for platform');
    return null;
  }
}

// ── Entry Point ──────────────────────────────────────────────────
async function main(): Promise<void> {
  log.info('Design agent starting...');
  await consumeEvents(
    `${AGENT_ID}-consumer`,
    ['content.brief.created'],
    handleBriefCreated,
  );
}

main().catch((err) => {
  log.error({ err }, 'Design agent crashed');
  process.exit(1);
});
