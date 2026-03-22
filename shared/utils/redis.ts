// ══════════════════════════════════════════════════════
// Redis Streams Utility — Brand Automation System
// Pub/sub wrapper around Redis Streams with consumer groups
// ══════════════════════════════════════════════════════
import { Redis } from 'ioredis';
import type { StreamEvent, StreamEventType } from '../types/index.js';
import { logger as rootLogger } from './logger.js';

const log = rootLogger.child({ module: 'redis' });

const STREAM_NAME = 'brand:events';
const CONSUMER_GROUP = 'brand-agents';

let client: Redis | null = null;

export function getRedisClient(): Redis {
  if (!client) {
    client = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
      maxRetriesPerRequest: 3,
      retryStrategy: (times: number) => Math.min(times * 100, 3000),
      lazyConnect: false,
    });

    client.on('connect', () => log.info('Redis connected'));
    client.on('error', (err: Error) => log.error({ err }, 'Redis error'));
    client.on('reconnecting', () => log.warn('Redis reconnecting'));
  }
  return client;
}

// ── Publish an event to the stream ─────────────────────────────
export async function publishEvent<T>(
  event: StreamEvent<T>,
): Promise<string> {
  const redis = getRedisClient();
  const serialized = JSON.stringify(event);

  const id = await redis.xadd(
    STREAM_NAME,
    '*',                    // Auto-increment ID
    'type', event.type,
    'agentId', event.agentId,
    'correlationId', event.correlationId ?? '',
    'timestamp', event.timestamp,
    'payload', serialized,
  );

  log.debug({ eventType: event.type, id }, 'Event published');
  return id as string;
}

// ── Ensure consumer group exists ────────────────────────────────
export async function ensureConsumerGroup(
  groupName: string = CONSUMER_GROUP,
): Promise<void> {
  const redis = getRedisClient();
  try {
    await redis.xgroup('CREATE', STREAM_NAME, groupName, '$', 'MKSTREAM');
    log.info({ groupName }, 'Consumer group created');
  } catch (err: unknown) {
    // BUSYGROUP means the group already exists — that's fine
    if (err instanceof Error && !err.message.includes('BUSYGROUP')) {
      throw err;
    }
  }
}

// ── Consume events from the stream ──────────────────────────────
export async function consumeEvents(
  consumerName: string,
  eventTypes: StreamEventType[],
  handler: (event: StreamEvent) => Promise<void>,
  options: {
    groupName?: string;
    batchSize?: number;
    blockMs?: number;
  } = {},
): Promise<never> {
  const {
    groupName = CONSUMER_GROUP,
    batchSize = 10,
    blockMs = 2000,
  } = options;

  const redis = getRedisClient();
  await ensureConsumerGroup(groupName);

  log.info({ consumerName, eventTypes }, 'Starting consumer loop');

  // eslint-disable-next-line no-constant-condition
  while (true) {
    try {
      const results = await redis.xreadgroup(
        'GROUP', groupName, consumerName,
        'COUNT', batchSize,
        'BLOCK', blockMs,
        'STREAMS', STREAM_NAME, '>',
      ) as [string, [string, string[]][]][] | null;

      if (!results) continue;

      for (const [, messages] of results) {
        for (const [messageId, fields] of messages) {
          const fieldMap: Record<string, string> = {};
          for (let i = 0; i < fields.length; i += 2) {
            fieldMap[fields[i]] = fields[i + 1];
          }

          const event = JSON.parse(fieldMap['payload']) as StreamEvent;

          // Filter by event type
          if (!eventTypes.includes(event.type as StreamEventType)) {
            await redis.xack(STREAM_NAME, groupName, messageId);
            continue;
          }

          try {
            await handler(event);
            await redis.xack(STREAM_NAME, groupName, messageId);
            log.debug({ messageId, eventType: event.type }, 'Message processed');
          } catch (err) {
            log.error(
              { messageId, eventType: event.type, err },
              'Message handler error — leaving in PEL for retry',
            );
          }
        }
      }
    } catch (err) {
      log.error({ err }, 'Consumer loop error — retrying in 1s');
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

// ── Helper: create a typed StreamEvent ──────────────────────────
export function createEvent<T>(
  type: StreamEventType,
  payload: T,
  agentId: string,
  correlationId?: string,
): StreamEvent<T> {
  return {
    type,
    payload,
    agentId,
    timestamp: new Date().toISOString(),
    correlationId,
  };
}

export async function closeRedis(): Promise<void> {
  if (client) {
    await client.quit();
    client = null;
  }
}
