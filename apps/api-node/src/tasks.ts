import crypto from 'node:crypto';

export type TaskState =
  | 'PENDING'
  | 'VALIDATING'
  | 'RUNNING'
  | 'WAITING_APPROVAL'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export const TASK_STATES = new Set<TaskState>([
  'PENDING',
  'VALIDATING',
  'RUNNING',
  'WAITING_APPROVAL',
  'COMPLETED',
  'FAILED',
  'CANCELLED'
]);

const TERMINAL_STATES = new Set<TaskState>(['COMPLETED', 'FAILED', 'CANCELLED']);

export interface TaskAudit {
  actor: string;
  capability: string;
  correlation_id: string | null;
  created_at: string;
  updated_at: string;
  history: TaskState[];
  cancelled_by?: string;
}

export interface TaskRecord {
  task_id: string;
  subject: string;
  workspace: string;
  status: TaskState;
  payload_hash: string;
  orchestrator: string;
  agent: string | null;
  result: Record<string, unknown> | null;
  error: string | null;
  audit: TaskAudit;
}

export interface BeginTaskInput {
  requestId: string;
  subject: string;
  workspace?: string;
  message: string;
  context?: Record<string, unknown>;
  capability: string;
  correlationId: string | null;
}

export type BeginTaskResult =
  | { conflict: 'idempotency_conflict' }
  | { conflict?: undefined; idempotent: boolean; task: TaskRecord };

function payloadFingerprint(message: string, context?: Record<string, unknown>): string {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify({ message, context: context ?? null }))
    .digest('hex');
}

/** Create an isolated in-memory M2 task store with ownership and idempotency checks. */
export function createTaskStore() {
  const tasks = new Map<string, TaskRecord>();

  function beginTask({
    requestId,
    subject,
    workspace = 'local',
    message,
    context,
    capability,
    correlationId
  }: BeginTaskInput): BeginTaskResult {
    const hash = payloadFingerprint(message, context);
    const existing = tasks.get(requestId);
    if (existing) {
      if (existing.subject !== subject || existing.payload_hash !== hash) {
        return { conflict: 'idempotency_conflict' };
      }
      return { idempotent: true, task: existing };
    }

    const now = new Date().toISOString();
    const task: TaskRecord = {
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

  function completeTask(
    id: string,
    subject: string,
    {
      orchestrator = 'SHARKIA',
      agent = 'CARCHA',
      result
    }: { orchestrator?: string; agent?: string; result: Record<string, unknown> }
  ): TaskRecord | null {
    const task = tasks.get(id);
    if (!task || task.subject !== subject) return null;
    if (TERMINAL_STATES.has(task.status)) return task;
    task.status = 'COMPLETED';
    task.orchestrator = orchestrator;
    task.agent = agent;
    task.result = result;
    task.audit.updated_at = new Date().toISOString();
    task.audit.history.push('COMPLETED');
    return task;
  }

  function failTask(id: string, subject: string, errorCode: string): TaskRecord | null {
    const task = tasks.get(id);
    if (!task || task.subject !== subject) return null;
    if (TERMINAL_STATES.has(task.status)) return task;
    task.status = 'FAILED';
    task.error = errorCode;
    task.audit.updated_at = new Date().toISOString();
    task.audit.history.push('FAILED');
    return task;
  }

  function createTask({
    requestId,
    subject,
    message,
    context,
    capability = 'assist:mock',
    correlationId = null
  }: {
    requestId: string;
    subject: string;
    message: string;
    context?: Record<string, unknown>;
    capability?: string;
    correlationId?: string | null;
  }): TaskRecord {
    const started = beginTask({ requestId, subject, message, context, capability, correlationId });
    if (started.conflict) throw new Error(started.conflict);
    if (started.idempotent) return started.task;
    return completeTask(requestId, subject, { result: { status: 'mock', message } }) as TaskRecord;
  }

  function getTask(id: string, subject?: string): TaskRecord | null {
    const task = tasks.get(id);
    if (!task) return null;
    if (subject !== undefined && task.subject !== subject) return null;
    return task;
  }

  function cancelTask(id: string, subject: string): TaskRecord | null {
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
