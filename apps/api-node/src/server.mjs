import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { authenticate, canUse, createAuthenticator } from './auth.mjs';
import { createTaskStore } from './tasks.mjs';
import { createSessionStore } from './session-store.mjs';
import { createSharkiaClient } from './sharkia-client.mjs';
import { MockAsrAdapter, MockTtsAdapter } from './voice.mjs';
import {
  applyCors,
  correlationId,
  createRateLimiter,
  isObject,
  isSafeId,
  json,
  MAX_ID_LENGTH,
  parseBody
} from './http-utils.mjs';

const PORT = Number(process.env.PORT ?? 8787);
const MAX_MESSAGE_LENGTH = 10000;

export function validRequest(body) {
  return Boolean(
    body &&
    typeof body.request_id === 'string' &&
    body.request_id.length > 0 &&
    body.request_id.length <= MAX_ID_LENGTH &&
    typeof body.message === 'string' &&
    body.message.trim().length > 0 &&
    body.message.length <= MAX_MESSAGE_LENGTH &&
    (body.context === undefined || isObject(body.context))
  );
}

function requireAuthAndCap(req, res, authenticateFn, capability, allowRate) {
  const auth = authenticateFn(req.headers);
  if (!auth.ok) {
    json(res, 401, { error: auth.error });
    return null;
  }
  if (!allowRate(auth.subject)) {
    json(res, 429, { error: 'rate_limited' });
    return null;
  }
  if (capability && !canUse(auth, capability)) {
    json(res, 403, { error: 'forbidden' });
    return null;
  }
  return auth;
}

function requireJsonHeader(req, res) {
  if (!String(req.headers['content-type'] ?? '').startsWith('application/json')) {
    json(res, 415, { error: 'content_type_required' });
    return false;
  }
  return true;
}

/** Create an isolated RHAYA Application API server instance for runtime or tests. */
export function createAppServer(options = {}) {
  const authenticateFn = options.identities || options.devToken
    ? createAuthenticator({ identities: options.identities, devToken: options.devToken })
    : authenticate;
  const taskStore = createTaskStore();
  const sessionStore = createSessionStore();
  const orchestrate = options.orchestrate ?? createSharkiaClient({
    url: options.sharkiaUrl,
    internalToken: options.sharkiaInternalToken,
    timeoutMs: options.sharkiaTimeoutMs
  });
  const allowedOrigins = (options.allowedOrigins ?? (process.env.RHAYA_ALLOWED_ORIGINS?.split(',') ?? []))
    .map((item) => item.trim())
    .filter(Boolean);
  const allowRate = createRateLimiter({
    windowMs: options.rateLimitWindowMs ?? 60_000,
    max: options.rateLimitMax ?? 60
  });

  return createServer(async (req, res) => {
    const corrId = correlationId(req);
    res.setHeader('x-correlation-id', corrId);

    const cors = applyCors(req, res, allowedOrigins);
    if (!cors.allowed && cors.preflight) return json(res, 403, { error: 'origin_not_allowed' });
    if (cors.preflight) {
      res.writeHead(204);
      return res.end();
    }

    try {
      const { pathname } = new URL(req.url ?? '/', 'http://127.0.0.1');

      if (req.method === 'GET' && pathname === '/health') {
        return json(res, 200, { service: 'rhaya-api', status: 'ok' });
      }

      if (req.method === 'GET' && pathname.startsWith('/v1/tasks/')) {
        const taskId = pathname.slice('/v1/tasks/'.length);
        const auth = requireAuthAndCap(req, res, authenticateFn, 'tasks:read', allowRate);
        if (!auth) return;
        if (!isSafeId(taskId)) return json(res, 400, { error: 'invalid_task_id' });
        const task = taskStore.getTask(taskId, auth.subject);
        return task ? json(res, 200, task) : json(res, 404, { error: 'not_found' });
      }

      if (req.method === 'POST' && pathname.startsWith('/v1/tasks/') && pathname.endsWith('/cancel')) {
        const taskId = pathname.slice('/v1/tasks/'.length, -'/cancel'.length);
        const auth = requireAuthAndCap(req, res, authenticateFn, 'tasks:cancel', allowRate);
        if (!auth) return;
        if (!isSafeId(taskId)) return json(res, 400, { error: 'invalid_task_id' });
        const task = taskStore.cancelTask(taskId, auth.subject);
        return task ? json(res, 200, task) : json(res, 409, { error: 'task_not_cancellable' });
      }

      if (pathname.startsWith('/v1/sessions')) {
        const auth = requireAuthAndCap(req, res, authenticateFn, 'sessions:manage', allowRate);
        if (!auth) return;

        if (req.method === 'POST' && pathname === '/v1/sessions') {
          if (!requireJsonHeader(req, res)) return;
          const body = await parseBody(req);
          if (!isObject(body) || !isSafeId(body.session_id)) {
            return json(res, 400, { error: 'invalid_session' });
          }
          try {
            return json(res, 201, sessionStore.openSession(body.session_id, auth.subject));
          } catch (error) {
            return json(res, 409, { error: error.message });
          }
        }

        const match = pathname.match(/^\/v1\/sessions\/([^/]+)(?:\/(transition|voice-consent))?$/);
        if (!match || !isSafeId(match[1])) return json(res, 404, { error: 'not_found' });

        if (req.method === 'GET' && !match[2]) {
          const session = sessionStore.readSession(match[1], auth.subject);
          return session ? json(res, 200, session) : json(res, 404, { error: 'not_found' });
        }

        if (req.method === 'POST' && match[2]) {
          if (!requireJsonHeader(req, res)) return;
          const body = await parseBody(req);
          if (!isObject(body)) return json(res, 400, { error: 'invalid_request' });
          try {
            const updated = match[2] === 'transition'
              ? sessionStore.changeSession(match[1], auth.subject, body.state)
              : sessionStore.consentSessionVoice(match[1], auth.subject, body.enabled);
            return updated ? json(res, 200, updated) : json(res, 404, { error: 'not_found' });
          } catch (error) {
            return json(res, 409, { error: error.message });
          }
        }
        return json(res, 404, { error: 'not_found' });
      }

      if (req.method === 'POST' && (pathname === '/v1/voice/asr' || pathname === '/v1/voice/tts')) {
        const auth = requireAuthAndCap(req, res, authenticateFn, 'voice:mock', allowRate);
        if (!auth) return;
        if (!requireJsonHeader(req, res)) return;
        const body = await parseBody(req);
        if (!isObject(body) || !isSafeId(body.session_id)) {
          return json(res, 400, { error: 'session_id_required' });
        }
        const session = sessionStore.readSession(body.session_id, auth.subject);
        if (!session) return json(res, 404, { error: 'session_not_found' });
        if (session.state !== 'ACTIVE') return json(res, 409, { error: 'session_not_active' });
        if (!session.consent?.voice) return json(res, 403, { error: 'voice_consent_required' });

        try {
          const result = pathname.endsWith('/asr')
            ? new MockAsrAdapter().transcribe(body)
            : new MockTtsAdapter().synthesize(body.text);
          return json(res, 200, result);
        } catch (error) {
          return json(res, 400, { error: error.message });
        }
      }

      if (req.method === 'POST' && pathname === '/v1/assist') {
        const auth = requireAuthAndCap(req, res, authenticateFn, 'assist:mock', allowRate);
        if (!auth) return;
        if (!requireJsonHeader(req, res)) return;
        const body = await parseBody(req);
        if (!validRequest(body)) return json(res, 400, { error: 'invalid_request' });

        const started = taskStore.beginTask({
          requestId: body.request_id,
          subject: auth.subject,
          workspace: auth.workspace,
          message: body.message,
          context: body.context,
          capability: 'assist:mock',
          correlationId: corrId
        });
        if (started.conflict) return json(res, 409, { error: started.conflict });
        if (started.idempotent) {
          const existing = started.task;
          return json(res, existing.status === 'FAILED' ? 503 : 200, {
            request_id: body.request_id,
            task_id: existing.task_id,
            status: existing.status,
            orchestrator: existing.orchestrator,
            agent: existing.agent,
            result: existing.result,
            idempotent: true
          });
        }

        const reply = await orchestrate({
          requestId: body.request_id,
          subject: auth.subject,
          workspace: auth.workspace,
          capability: 'assist:mock',
          message: body.message,
          context: body.context,
          correlationId: corrId
        });

        if (!reply.ok) {
          taskStore.failTask(body.request_id, auth.subject, reply.error);
          return json(res, reply.status, {
            error: reply.error,
            task_id: body.request_id,
            status: 'FAILED'
          });
        }

        const completed = taskStore.completeTask(body.request_id, auth.subject, {
          orchestrator: reply.data.orchestrator ?? 'SHARKIA',
          agent: reply.data.agent ?? 'CARCHA',
          result: reply.data.result
        });
        return json(res, 200, {
          request_id: body.request_id,
          task_id: completed.task_id,
          status: completed.status,
          orchestrator: completed.orchestrator,
          agent: completed.agent,
          result: completed.result
        });
      }

      return json(res, 404, { error: 'not_found' });
    } catch (error) {
      const status = error.message === 'payload_too_large' ? 413 : 400;
      const code = error.message === 'payload_too_large' || error.message === 'invalid_json'
        ? error.message
        : 'bad_request';
      return json(res, status, { error: code });
    }
  });
}

const server = createAppServer();

const isMainEntry = Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainEntry && process.env.NODE_ENV !== 'test') {
  server.listen(PORT, '127.0.0.1');
}

export { server };
