export const API_BASE_URL = import.meta.env.VITE_RHAYA_API_URL ?? 'http://127.0.0.1:8787';

export interface AssistRequest {
  request_id: string;
  message: string;
}

export interface AssistResponse {
  request_id?: string;
  task_id?: string;
  status?: string;
  orchestrator?: string;
  agent?: string;
  result?: {
    status?: string;
    message?: string;
    provider?: string;
    fallback_reason?: string;
  } | null;
  approval?: { prompt: string; expires_at: string };
  error?: string;
}

export interface SessionResponse {
  session_id: string;
  state: string;
  consent?: {
    voice?: boolean;
  };
}

export function buildAssistPayload(message: string, requestId: string): AssistRequest {
  return { request_id: requestId, message: message.trim() };
}

export function formatAssistantLabel(data: AssistResponse): string {
  const agent = data.agent || 'CARCHA';
  const taskId = data.task_id ? ` · task ${data.task_id}` : '';
  const source =
    data.result?.status === 'llm'
      ? 'Claude'
      : data.result?.fallback_reason
        ? `mock · fallback: ${data.result.fallback_reason}`
        : 'mock';
  return `RHAYA via SHARKIA/${agent} (${source})${taskId}`;
}

export function resolveApiErrorMessage(status: number, errorCode?: string): string {
  if (errorCode === 'approval_expired') return 'A aprovação expirou. Envie a mensagem novamente.';
  if (status === 401) return 'Informe um token local de desenvolvimento válido para consultar a API.';
  if (status === 403) return 'Capacidade não autorizada para esta operação.';
  if (status === 429) return 'Limite local de requisições atingido; aguarde um momento.';
  if (status === 503 || errorCode === 'sharkia_unavailable') {
    return 'Orquestrador local SHARKIA indisponível no momento.';
  }
  return 'Não foi possível concluir a solicitação local.';
}

export function buildAuthHeaders(devToken: string): Record<string, string> {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  const trimmed = devToken.trim();
  if (trimmed) headers['x-rhaya-dev-token'] = trimmed;
  return headers;
}

export class ApiHttpError extends Error {
  status: number;
  errorCode?: string;

  constructor(status: number, errorCode?: string) {
    super(resolveApiErrorMessage(status, errorCode));
    this.status = status;
    this.errorCode = errorCode;
  }
}

export async function postAssist(message: string, devToken: string): Promise<AssistResponse> {
  const response = await fetch(`${API_BASE_URL}/v1/assist`, {
    method: 'POST',
    headers: buildAuthHeaders(devToken),
    body: JSON.stringify(buildAssistPayload(message, crypto.randomUUID()))
  });
  const data = (await response.json().catch(() => ({}))) as AssistResponse;
  if (!response.ok) throw new ApiHttpError(response.status, data.error);
  return data;
}

export async function decideApproval(
  taskId: string,
  decision: 'approve' | 'reject',
  devToken: string
): Promise<AssistResponse> {
  const response = await fetch(`${API_BASE_URL}/v1/tasks/${encodeURIComponent(taskId)}/approvals`, {
    method: 'POST',
    headers: buildAuthHeaders(devToken),
    body: JSON.stringify({ decision })
  });
  const data = (await response.json().catch(() => ({}))) as AssistResponse;
  if (!response.ok) throw new ApiHttpError(response.status, data.error);
  return data;
}

export async function ensureActiveVoiceSession(
  currentSessionId: string | null,
  enabled: boolean,
  devToken: string
): Promise<SessionResponse> {
  const headers = buildAuthHeaders(devToken);
  let sessionId = currentSessionId;

  if (!sessionId) {
    const candidateId = `web-${crypto.randomUUID()}`;
    const created = await fetch(`${API_BASE_URL}/v1/sessions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ session_id: candidateId })
    });
    if (!created.ok) throw new ApiHttpError(created.status);

    const activated = await fetch(`${API_BASE_URL}/v1/sessions/${candidateId}/transition`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ state: 'ACTIVE' })
    });
    if (!activated.ok) throw new ApiHttpError(activated.status);
    sessionId = candidateId;
  }

  const updated = await fetch(`${API_BASE_URL}/v1/sessions/${sessionId}/voice-consent`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ enabled })
  });
  if (!updated.ok) throw new ApiHttpError(updated.status);
  return (await updated.json()) as SessionResponse;
}
