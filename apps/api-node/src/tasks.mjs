import crypto from 'node:crypto';

export const TASK_STATES = new Set([
  'PENDING',
  'VALIDATING',
  'RUNNING',
  'WAITING_APPROVAL',
  'COMPLETED',
  'FAILED',
  'CANCELLED'
]);

const TERMINAL_STATES = new Set(['COMPLETED', 'FAILED', 'CANCELLED']);

function payloadFingerprint(message, context) {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify({ message, context: context ?? null }))
    .digest('hex');
}

/** Create an isolated in-memory M2 task store with ownership and idempotency checks. */
export function createTaskStore() {
  const tasks = new Map();

  function beginTask({ requestId, subject, workspace = 'local', message, context, capability, correlationId }) {
    const hash = payloadFingerprint(message, context);
    const existing = tasks.get(requestId);
    if (existing) {
      if (existing.subject !== subject || existing.payload_hash !== hash) {
        return { conflict: 'idempotency_conflict' };
      }
      return { idempotent: true, task: existing };
    }

    const now = new Date().toISOString();
    const task = {
      task_id: requestId,
      subject,
      workspace,
      status: 'RUNNING',
      payload_hash: hash,
      orchestrator: 'SHARKIA',
      agent: null,
      result: null,
      error: null,
      audit: {
        actor: subject,
        capability,
        correlation_id: correlationId,
        created_at: now,
        updated_at: now,
        history: ['PENDING', 'VALIDATING', 'RUNNING']
      }
    };
    tasks.set(requestId, task);
    return { idempotent: false, task };
  }

  function completeTask(id, subject, { orchestrator = 'SHARKIA', agent = 'CARCHA', result }) {
    const task = tasks.get(id);
    if (!task || task.subject !== subject) return null;
    task.status = 'COMPLETED';
    task.orchestrator = orchestrator;
    task.agent = agent;
    task.result = result;
    task.audit.updated_at = new Date().toISOString();
    task.audit.history.push('COMPLETED');
    return task;
  }

  function failTask(id, subject, errorCode) {
    const task = tasks.get(id);
    if (!task || task.subject !== subject) return null;
    task.status = 'FAILED';
    task.error = errorCode;
    task.audit.updated_at = new Date().toISOString();
    task.audit.history.push('FAILED');
    return task;
  }

  function createTask({ requestId, subject, message, context, capability = 'assist:mock', correlationId = null }) {
    const started = beginTask({ requestId, subject, message, context, capability, correlationId });
    if (started.conflict) throw new Error(started.conflict);
    if (started.idempotent) return started.task;
    return completeTask(requestId, subject, { result: { status: 'mock', message } });
  }

  function getTask(id, subject) {
    const task = tasks.get(id);
    if (!task) return null;
    if (subject !== undefined && task.subject !== subject) return null;
    return task;
  }

  function cancelTask(id, subject) {
    const task = tasks.get(id);
    if (!task || task.subject !== subject || TERMINAL_STATES.has(task.status)) return null;
    task.status = 'CANCELLED';
    task.audit.cancelled_by = subject;
    task.audit.updated_at = new Date().toISOString();
    task.audit.history.push('CANCELLED');
    return task;
  }

  return { beginTask, completeTask, failTask, createTask, getTask, cancelTask };
}

const defaultStore = createTaskStore();

export const createTask = defaultStore.createTask;
export const getTask = defaultStore.getTask;
export const cancelTask = defaultStore.cancelTask;
