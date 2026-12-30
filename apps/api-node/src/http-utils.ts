import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export const MAX_BODY = 256 * 1024;
export const MAX_ID_LENGTH = 128;
const SAFE_ID_RE = /^[a-zA-Z0-9._:-]{1,128}$/;
const LOCAL_ORIGIN_RE = /^http:\/\/(127\.0\.0\.1|localhost)(:\d{1,5})?$/;

export function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function isSafeId(value: unknown): value is string {
  // Dot-only ids are collapsed by URL normalization, so they could never be fetched.
  return typeof value === 'string' && SAFE_ID_RE.test(value) && !/^\.+$/.test(value);
}

export function correlationId(req: IncomingMessage): string {
  const value = req.headers['x-correlation-id'];
  return isSafeId(value) ? value : crypto.randomUUID();
}

export function json(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'no-referrer'
  });
  res.end(JSON.stringify(body));
}

export function parseBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    req.setEncoding('utf8');
    const onData = (chunk: string) => {
      size += Buffer.byteLength(chunk);
      if (size <= MAX_BODY) {
        raw += chunk;
        return;
      }
      // Drop what was buffered and discard the rest of the stream without keeping it.
      raw = '';
      req.off('data', onData);
      req.resume();
      reject(new Error('payload_too_large'));
    };
    req.on('data', onData);
    req.on('end', () => {
      try {
        resolve(JSON.parse(raw || '{}'));
      } catch {
        reject(new Error('invalid_json'));
      }
    });
    req.on('error', reject);
  });
}

export interface CorsCheck {
  allowed: boolean;
  preflight: boolean;
}

/** Allow only explicit local origins (or configured allowlist) and handle CORS headers safely. */
export function applyCors(req: IncomingMessage, res: ServerResponse, extraOrigins: string[] = []): CorsCheck {
  const origin = req.headers.origin;
  if (!origin) return { allowed: true, preflight: req.method === 'OPTIONS' };

  const allowlist = new Set(extraOrigins);
  const allowed = LOCAL_ORIGIN_RE.test(origin) || allowlist.has(origin);
  if (!allowed) return { allowed: false, preflight: req.method === 'OPTIONS' };

  res.setHeader('access-control-allow-origin', origin);
  res.setHeader('vary', 'Origin');
  res.setHeader('access-control-allow-methods', 'GET, POST, OPTIONS');
  res.setHeader('access-control-allow-headers', 'content-type, x-rhaya-dev-token, x-correlation-id');
  return { allowed: true, preflight: req.method === 'OPTIONS' };
}

/** Fixed-window in-memory rate limiter per subject/key for local abuse protection. */
export function createRateLimiter({ windowMs = 60_000, max = 60 }: { windowMs?: number; max?: number } = {}) {
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return function allow(key: string, now = Date.now()): boolean {
    const current = buckets.get(key);
    if (!current || now >= current.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (current.count >= max) return false;
    current.count += 1;
    return true;
  };
}
