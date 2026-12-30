import crypto from 'node:crypto';

export const MAX_BODY = 256 * 1024;
export const MAX_ID_LENGTH = 128;
const SAFE_ID_RE = /^[a-zA-Z0-9._:-]{1,128}$/;
const LOCAL_ORIGIN_RE = /^http:\/\/(127\.0\.0\.1|localhost)(:\d{1,5})?$/;

export function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function isSafeId(value) {
  return typeof value === 'string' && SAFE_ID_RE.test(value);
}

export function correlationId(req) {
  const value = req.headers['x-correlation-id'];
  return isSafeId(value) ? value : crypto.randomUUID();
}

export function json(res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'no-referrer'
  });
  res.end(JSON.stringify(body));
}

export function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      raw += chunk;
      if (Buffer.byteLength(raw) > MAX_BODY) reject(new Error('payload_too_large'));
    });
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

/** Allow only explicit local origins (or configured allowlist) and handle CORS headers safely. */
export function applyCors(req, res, extraOrigins = []) {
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
export function createRateLimiter({ windowMs = 60_000, max = 60 } = {}) {
  const buckets = new Map();

  return function allow(key, now = Date.now()) {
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
