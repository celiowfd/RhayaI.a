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
  approved_by?: string;
  rejected_by?: string;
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
  approval?: { prompt: string; expires_at: string };
  audit: TaskAudit;
}

/** What has to be replayed once an approval arrives. Never exposed through the task record. */
export interface PendingInput {
  message: string;
  context?: Record<string, unknown>;
}

export type ApprovalOutcome =
  | { error: 'not_found' | 'not_waiting_approval' | 'approval_expired' }
  | { error?: undefined; task: TaskRecord; input: PendingInput };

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
export function createTaskStore({ approvalTtlMs = 5 * 60 * 1000 }: { approvalTtlMs?: number } = {}) {
  const tasks = new Map<string, TaskRecord>();
  const pending = new Map<string, PendingInput>();

  function move(task: TaskRecord, status: TaskState): void {
    task.status = status;
    task.audit.updated_at = new Date().toISOString();
    task.audit.history.push(status);
    if (status !== 'WAITING_APPROVAL') {
      delete task.approval;
      pending.delete(task.task_id);
    }
  }

  function expireApproval(task: TaskRecord): void {
    if (task.status === 'WAITING_APPROVAL' && Date.parse(task.approval?.expires_at ?? '') <= Date.now()) {
      task.error = 'approval_expired';
      move(task, 'CANCELLED');
    }
  }

  function awaitApproval(id: string, subject: string, prompt: string, input: PendingInput): TaskRecord | null {
    const task = tasks.get(id);
    if (!task || task.subject !== subject) return null;
    if (task.status !== 'RUNNING') return task;
    move(task, 'WAITING_APPROVAL');
    task.approval = { prompt, expires_at: new Date(Date.now() + approvalTtlMs).toISOString() };
    pending.set(id, input);
    return task;
  }

  /** Consume a pending approval. The state changes before returning, so it can only be used once. */
  function decideApproval(id: string, subject: string, decision: 'approve' | 'reject'): ApprovalOutcome {
    const task = tasks.get(id);
    if (!task || task.subject !== subject) return { error: 'not_found' };
    expireApproval(task);
    if (task.error === 'approval_expired') return { error: 'approval_expired' };
    const input = pending.get(id);
    if (task.status !== 'WAITING_APPROVAL' || !input) return { error: 'not_waiting_approval' };
    if (decision === 'approve') {
      task.audit.approved_by = subject;
      move(task, 'RUNNING');
    } else {
      task.audit.rejected_by = subject;
      move(task, 'CANCELLED');
    }
    return { task, input };
  }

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
    move(task, 'COMPLETED');
    task.orchestrator = orchestrator;
    task.agent = agent;
    task.result = result;
    return task;
  }

  function failTask(id: string, subject: string, errorCode: string): TaskRecord | null {
    const task = tasks.get(id);
    if (!task || task.subject !== subject) return null;
    if (TERMINAL_STATES.has(task.status)) return task;
    move(task, 'FAILED');
    task.error = errorCode;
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
    expireApproval(task);
    return task;
  }

  function cancelTask(id: string, subject: string): TaskRecord | null {
    const task = tasks.get(id);
    if (!task || task.subject !== subject || TERMINAL_STATES.has(task.status)) return null;
    move(task, 'CANCELLED');
    task.audit.cancelled_by = subject;
    return task;
  }

  return { beginTask, awaitApproval, decideApproval, completeTask, failTask, createTask, getTask, cancelTask };
}

const defaultStore = createTaskStore();

export const createTask = defaultStore.createTask;
export const getTask = defaultStore.getTask;
export const cancelTask = defaultStore.cancelTask;
