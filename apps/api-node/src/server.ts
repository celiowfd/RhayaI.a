import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { pathToFileURL } from 'node:url';
import { authenticate, canUse, createAuthenticator, type AuthSuccess, type IdentityConfig } from './auth.js';
import { createTaskStore, type TaskRecord } from './tasks.js';
import { createSessionStore } from './session-store.js';
import { type SessionState } from './sessions.js';
import { createSharkiaClient, type OrchestrateInput, type SharkiaClientResult } from './sharkia-client.js';
import { MockAsrAdapter, MockTtsAdapter } from './voice.js';
import {
  applyCors,
  correlationId,
  createRateLimiter,
  isObject,
  isSafeId,
  json,
  parseBody
} from './http-utils.js';

const PORT = Number(process.env.PORT ?? 8787);
const MAX_MESSAGE_LENGTH = 10000;

export interface AssistPayload {
  request_id: string;
  message: string;
  context?: Record<string, unknown>;
}

export interface AppServerOptions {
  identities?: Record<string, IdentityConfig>;
  devToken?: string;
  sharkiaUrl?: string;
  sharkiaInternalToken?: string;
  sharkiaTimeoutMs?: number;
  allowedOrigins?: string[];
  rateLimitWindowMs?: number;
  rateLimitMax?: number;
  approvalTtlMs?: number;
  orchestrate?: (input: OrchestrateInput) => Promise<SharkiaClientResult>;
}

export function validRequest(body: unknown): body is AssistPayload {
  if (!isObject(body)) return false;
  return Boolean(
    isSafeId(body.request_id) &&
      typeof body.message === 'string' &&
      body.message.trim().length > 0 &&
      body.message.length <= MAX_MESSAGE_LENGTH &&
      (body.context === undefined || isObject(body.context))
  );
}

/** Public shape of a task in assist and approval responses. */
function taskView(task: TaskRecord) {
  return {
    request_id: task.task_id,
    task_id: task.task_id,
    status: task.status,
    orchestrator: task.orchestrator,
    agent: task.agent,
    result: task.result,
    ...(task.approval ? { requires_approval: true, approval: task.approval } : {})
  };
}

function requireAuthAndCap(
  req: IncomingMessage,
  res: ServerResponse,
  authenticateFn: typeof authenticate,
  capability: string,
  allowRate: (key: string) => boolean
): AuthSuccess | null {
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

function requireJsonHeader(req: IncomingMessage, res: ServerResponse): boolean {
  if (!String(req.headers['content-type'] ?? '').startsWith('application/json')) {
    json(res, 415, { error: 'content_type_required' });
    return false;
  }
  return true;
}

/** Create an isolated RHAYA Application API server instance for runtime or tests. */
export function createAppServer(options: AppServerOptions = {}): Server {
  const authenticateFn =
    options.identities || options.devToken
      ? createAuthenticator({ identities: options.identities, devToken: options.devToken })
      : authenticate;
  const taskStore = createTaskStore({ approvalTtlMs: options.approvalTtlMs });
  const sessionStore = createSessionStore();
  const orchestrate =
    options.orchestrate ??
    createSharkiaClient({
      url: options.sharkiaUrl,
      internalToken: options.sharkiaInternalToken,
      timeoutMs: options.sharkiaTimeoutMs
    });
  const allowedOrigins = (options.allowedOrigins ?? process.env.RHAYA_ALLOWED_ORIGINS?.split(',') ?? [])
    .map((item) => item.trim())
    .filter(Boolean);
  const allowRate = createRateLimiter({
    windowMs: options.rateLimitWindowMs ?? 60_000,
    max: options.rateLimitMax ?? 60
  });

  /** Run one orchestration for a RUNNING task and write the matching response. */
  async function execute(res: ServerResponse, input: OrchestrateInput): Promise<void> {
    const { requestId, subject } = input;
    const reply = await orchestrate(input);

    if (!reply.ok) {
      const failed = taskStore.failTask(requestId, subject, reply.error);
      if (failed?.status === 'CANCELLED') return json(res, 200, taskView(failed));
      return json(res, reply.status, { error: reply.error, task_id: requestId, status: 'FAILED' });
    }

    if (reply.data.status === 'WAITING_APPROVAL') {
      // A request that was already approved must never be parked again.
      if (input.approved) {
        taskStore.failTask(requestId, subject, 'approval_not_honored');
        return json(res, 502, { error: 'approval_not_honored', task_id: requestId, status: 'FAILED' });
      }
      const waiting = taskStore.awaitApproval(requestId, subject, reply.data.message ?? '', {
        message: input.message,
        context: input.context
      });
      return json(res, waiting?.status === 'WAITING_APPROVAL' ? 202 : 200, waiting ? taskView(waiting) : {});
    }

    const completed = taskStore.completeTask(requestId, subject, {
      orchestrator: reply.data.orchestrator ?? 'SHARKIA',
      agent: reply.data.agent ?? 'CARCHA',
      result: reply.data.result
    });
    return json(res, 200, completed ? taskView(completed) : {});
  }

  return createServer(async (req, res) => {
    const corrId = correlationId(req);
    res.setHeader('x-correlation-id', corrId);

    const cors = applyCors(req, res, allowedOrigins);
    if (!cors.allowed && cors.preflight) return json(res, 403, { error: 'origin_not_allowed' });
    if (cors.preflight) {
      res.writeHead(204);
      res.end();
      return;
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
            return json(res, 409, { error: (error as Error).message });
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
            const updated =
              match[2] === 'transition'
                ? sessionStore.changeSession(match[1], auth.subject, body.state as SessionState)
                : sessionStore.consentSessionVoice(match[1], auth.subject, Boolean(body.enabled));
            return updated ? json(res, 200, updated) : json(res, 404, { error: 'not_found' });
          } catch (error) {
            return json(res, 409, { error: (error as Error).message });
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
        if (!session.consent.voice) return json(res, 403, { error: 'voice_consent_required' });

        try {
          const result = pathname.endsWith('/asr')
            ? new MockAsrAdapter().transcribe(body)
            : new MockTtsAdapter().synthesize(body.text);
          return json(res, 200, result);
        } catch (error) {
          return json(res, 400, { error: (error as Error).message });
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
          const existing = taskStore.getTask(body.request_id, auth.subject) ?? started.task;
          const status = existing.status === 'FAILED' ? 503 : existing.status === 'WAITING_APPROVAL' ? 202 : 200;
          return json(res, status, { ...taskView(existing), idempotent: true });
        }

        return await execute(
          res,
          {
            requestId: body.request_id,
            subject: auth.subject,
            workspace: auth.workspace,
            capability: 'assist:mock',
            message: body.message,
            context: body.context,
            correlationId: corrId
          }
        );
      }

      const approval = pathname.match(/^\/v1\/tasks\/([^/]+)\/approvals$/);
      if (req.method === 'POST' && approval) {
        const auth = requireAuthAndCap(req, res, authenticateFn, 'tasks:approve', allowRate);
        if (!auth) return;
        if (!isSafeId(approval[1])) return json(res, 400, { error: 'invalid_task_id' });
        if (!requireJsonHeader(req, res)) return;
        const body = await parseBody(req);
        if (!isObject(body) || (body.decision !== 'approve' && body.decision !== 'reject')) {
          return json(res, 400, { error: 'invalid_decision' });
        }
        const outcome = taskStore.decideApproval(approval[1], auth.subject, body.decision);
        if (outcome.error !== undefined) {
          return json(res, outcome.error === 'not_found' ? 404 : 409, { error: outcome.error });
        }
        if (body.decision === 'reject') return json(res, 200, taskView(outcome.task));
        return await execute(res, {
          requestId: outcome.task.task_id,
          subject: auth.subject,
          workspace: outcome.task.workspace,
          capability: 'assist:mock',
          message: outcome.input.message,
          context: outcome.input.context,
          correlationId: corrId,
          approved: true
        });
      }

      return json(res, 404, { error: 'not_found' });
    } catch (error) {
      const err = error as Error;
      const status = err.message === 'payload_too_large' ? 413 : 400;
      const code =
        err.message === 'payload_too_large' || err.message === 'invalid_json' ? err.message : 'bad_request';
      if (status === 413) res.setHeader('connection', 'close');
      return json(res, status, { error: code });
    }
  });
}

const server = createAppServer();

const isMainEntry =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainEntry && process.env.NODE_ENV !== 'test') {
  server.listen(PORT, '127.0.0.1');
}

export { server };
