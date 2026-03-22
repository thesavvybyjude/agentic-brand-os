// ══════════════════════════════════════════════════════
// Structured Logger — Brand Automation System
// Built on pino with agent context and Loki-compatible output
// ══════════════════════════════════════════════════════
import { pino } from 'pino';

const LOG_LEVEL = process.env.LOG_LEVEL ?? 'info';
const NODE_ENV = process.env.NODE_ENV ?? 'development';

export const logger = pino({
  level: LOG_LEVEL,
  // Pretty print in development, JSON (Loki-compatible) in production
  transport: NODE_ENV === 'development'
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'HH:MM:ss',
          ignore: 'pid,hostname',
        },
      }
    : undefined,
  base: {
    env: NODE_ENV,
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  serializers: {
    err: pino.stdSerializers.err,
    error: pino.stdSerializers.err,
  },
});

// Create a child logger with agent context — use this in each agent
export function createAgentLogger(agentName: string) {
  return logger.child({ agent: agentName });
}
