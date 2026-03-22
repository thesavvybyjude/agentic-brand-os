// ═══════════════════════════════════════════════════════════════
// Design Agent — Asset Builder
// Handles image resizing per platform spec using sharp
// ═══════════════════════════════════════════════════════════════
import sharp from 'sharp';
import type { Platform } from 'shared/types/index.js';

// Platform image dimensions (width x height)
const PLATFORM_DIMENSIONS: Record<string, { width: number; height: number }> = {
  linkedin:  { width: 1200, height: 627 },   // 1.91:1
  twitter:   { width: 1200, height: 675 },   // 16:9
  instagram: { width: 1080, height: 1080 },  // 1:1
  tiktok:    { width: 1080, height: 1920 },  // 9:16
  youtube:   { width: 1280, height: 720 },   // 16:9
  facebook:  { width: 1200, height: 628 },   // 1.91:1
  threads:   { width: 1080, height: 1080 },  // 1:1
  reddit:    { width: 1200, height: 628 },   // 1.91:1
  github:    { width: 1280, height: 640 },   // 2:1 (social preview)
};

export interface ProcessedAsset {
  buffer: Buffer;
  width: number;
  height: number;
  mimeType: string;
}

export async function resizeForPlatform(
  imageUrl: string,
  platform: Platform,
): Promise<ProcessedAsset> {
  const dims = PLATFORM_DIMENSIONS[platform] ?? { width: 1200, height: 628 };

  // Fetch the image
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch image: ${response.statusText}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  const inputBuffer = Buffer.from(arrayBuffer);

  // Resize using sharp — cover fit to exactly fill dimensions
  const buffer = await sharp(inputBuffer)
    .resize(dims.width, dims.height, { fit: 'cover', position: 'centre' })
    .webp({ quality: 90 })
    .toBuffer();

  return {
    buffer,
    width: dims.width,
    height: dims.height,
    mimeType: 'image/webp',
  };
}

export async function generateThumbnail(
  imageUrl: string,
  width = 400,
  height = 225,
): Promise<ProcessedAsset> {
  const response = await fetch(imageUrl);
  const buffer = Buffer.from(await response.arrayBuffer());

  const thumb = await sharp(buffer)
    .resize(width, height, { fit: 'cover' })
    .webp({ quality: 80 })
    .toBuffer();

  return { buffer: thumb, width, height, mimeType: 'image/webp' };
}
