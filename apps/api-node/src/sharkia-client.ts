export interface OrchestrateInput {
  requestId: string;
  subject: string;
  workspace: string;
  capability: string;
  message: string;
  context?: Record<string, unknown>;
  correlationId: string;
  /** Set only after the owner approved this exact request. */
  approved?: boolean;
}

export interface SharkiaSuccessData {
  task_id: string;
  status: string;
  orchestrator?: string;
  agent?: string;
  result: Record<string, unknown>;
  /** Present when status is WAITING_APPROVAL. */
  message?: string;
  correlation_id?: string;
}

export type SharkiaClientResult =
  | { ok: true; data: SharkiaSuccessData }
  | { ok: false; status: number; error: string };

export interface SharkiaClientOptions {
  url?: string;
  internalToken?: string;
  timeoutMs?: number;
  /** Approved executions may reach a real model, which takes much longer. */
  approvedTimeoutMs?: number;
}

/** Local HTTP client boundary from Node Application API to Python SHARKIA CORE. */
export function createSharkiaClient(options: SharkiaClientOptions = {}) {
  const url = options.url ?? process.env.SHARKIA_URL ?? 'http://127.0.0.1:8788/internal/orchestrate';
  const internalToken = options.internalToken ?? process.env.SHARKIA_INTERNAL_TOKEN ?? '';
  const timeoutMs = Number(options.timeoutMs ?? process.env.SHARKIA_TIMEOUT_MS ?? 3000);

  const approvedTimeoutMs = Number(
    options.approvedTimeoutMs ?? process.env.SHARKIA_APPROVED_TIMEOUT_MS ?? 65_000
  );

  return async function orchestrateWithSharkia({
    requestId,
    subject,
    workspace,
    capability,
    message,
    context,
    correlationId,
    approved
  }: OrchestrateInput): Promise<SharkiaClientResult> {
    const headers: Record<string, string> = {
      'content-type': 'application/json',
      'x-correlation-id': correlationId
    };
    if (internalToken) headers['x-sharkia-internal-token'] = internalToken;

    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          request_id: requestId,
          subject,
          workspace,
          capability,
          message,
          ...(context !== undefined ? { context } : {}),
          ...(approved ? { approved: true } : {})
        }),
        signal: AbortSignal.timeout(approved ? approvedTimeoutMs : timeoutMs)
      });
    } catch (error) {
      const code = error instanceof Error && error.name === 'TimeoutError'
        ? 'sharkia_timeout'
        : 'sharkia_unavailable';
      return { ok: false, status: 503, error: code };
    }

    let body: Record<string, unknown>;
    try {
      body = (await response.json()) as Record<string, unknown>;
    } catch {
      return { ok: false, status: 502, error: 'sharkia_invalid_response' };
    }

    if (!response.ok) {
      return {
        ok: false,
        status: response.status >= 400 && response.status < 500 ? response.status : 502,
        error: typeof body.error === 'string' ? body.error : 'sharkia_rejected'
      };
    }

    return { ok: true, data: body as unknown as SharkiaSuccessData };
  };
}
