import { createServer } from 'node:http';

const PORT = Number(process.env.PORT ?? 8787);
const MAX_BODY = 256 * 1024;

function json(res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'no-referrer'
  });
  res.end(JSON.stringify(body));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      raw += chunk;
      if (Buffer.byteLength(raw) > MAX_BODY) reject(new Error('payload_too_large'));
    });
    req.on('end', () => {
      try { resolve(JSON.parse(raw || '{}')); } catch { reject(new Error('invalid_json')); }
    });
    req.on('error', reject);
  });
}

function validRequest(body) {
  return body && typeof body.request_id === 'string' && body.request_id.length > 0 &&
    body.request_id.length <= 128 && typeof body.message === 'string' &&
    body.message.length > 0 && body.message.length <= 10000 &&
    (body.context === undefined || (body.context && typeof body.context === 'object' && !Array.isArray(body.context)));
}

const server = createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/health') return json(res, 200, { service: 'rhaya-api', status: 'ok' });
  if (req.method !== 'POST' || req.url !== '/v1/assist') return json(res, 404, { error: 'not_found' });
  if (!String(req.headers['content-type'] ?? '').startsWith('application/json')) return json(res, 415, { error: 'content_type_required' });
  try {
    const body = await parseBody(req);
    if (!validRequest(body)) return json(res, 400, { error: 'invalid_request' });
    return json(res, 200, { request_id: body.request_id, agent: 'SHARKIA', result: { status: 'mock', message: body.message } });
  } catch (error) {
    return json(res, error.message === 'payload_too_large' ? 413 : 400, { error: error.message });
  }
});

if (process.env.NODE_ENV !== 'test') server.listen(PORT, '127.0.0.1');
export { server, validRequest };
