export const API_BASE_URL = 'http://127.0.0.1:8787';

export function buildAssistPayload(message, requestId) {
  return { request_id: String(requestId), message: String(message).trim() };
}

export function formatAssistantLabel(data) {
  const agent = data?.agent || 'CARCHA';
  const taskId = data?.task_id ? ` · task ${data.task_id}` : '';
  return `RHAYA via SHARKIA/${agent} (mock)${taskId}`;
}

export function resolveApiErrorMessage(status, errorCode) {
  if (status === 401) return 'Informe um token local de desenvolvimento válido para consultar a API.';
  if (status === 403) return 'Capacidade não autorizada para esta operação.';
  if (status === 429) return 'Limite local de requisições atingido; aguarde um momento.';
  if (status === 503 || errorCode === 'sharkia_unavailable') return 'Orquestrador local SHARKIA indisponível no momento.';
  return 'Não foi possível concluir a solicitação local.';
}

if (typeof document !== 'undefined') {
  const form = document.querySelector('#chat-form');
  const input = document.querySelector('#message');
  const messages = document.querySelector('#messages');
  const statusEl = document.querySelector('#status');
  const button = form.querySelector('button');
  const tokenInput = document.querySelector('#dev-token');
  const voiceCheckbox = document.querySelector('#voice-consent');
  const sessionStateEl = document.querySelector('#session-state');

  let activeSessionId = null;

  const savedToken = localStorage.getItem('rhaya-dev-token') ?? '';
  if (savedToken) tokenInput.value = savedToken;

  tokenInput.addEventListener('change', () => {
    const val = tokenInput.value.trim();
    if (val) localStorage.setItem('rhaya-dev-token', val);
    else localStorage.removeItem('rhaya-dev-token');
  });

  function authHeaders() {
    const headers = { 'content-type': 'application/json' };
    const devToken = tokenInput.value.trim() || localStorage.getItem('rhaya-dev-token');
    if (devToken) headers['x-rhaya-dev-token'] = devToken;
    return headers;
  }

  function addMessage(text, role, label) {
    const article = document.createElement('article');
    article.className = `message ${role}`;
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = role === 'assistant' ? 'R' : 'V';

    const content = document.createElement('div');
    const body = document.createElement('p');
    body.textContent = text;
    const meta = document.createElement('small');
    meta.textContent = label;
    content.append(body, meta);
    article.append(avatar, content);
    messages.append(article);
  }

  voiceCheckbox.addEventListener('change', async () => {
    const enabled = voiceCheckbox.checked;
    const headers = authHeaders();
    try {
      if (!activeSessionId) {
        const candidateId = `web-${crypto.randomUUID()}`;
        const created = await fetch(`${API_BASE_URL}/v1/sessions`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ session_id: candidateId })
        });
        if (!created.ok) throw created;
        const activated = await fetch(`${API_BASE_URL}/v1/sessions/${candidateId}/transition`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ state: 'ACTIVE' })
        });
        if (!activated.ok) throw activated;
        activeSessionId = candidateId;
      }
      const updated = await fetch(`${API_BASE_URL}/v1/sessions/${activeSessionId}/voice-consent`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ enabled })
      });
      if (!updated.ok) throw updated;
      const session = await updated.json();
      sessionStateEl.textContent = `(sessão ${session.state} · consentimento=${String(session.consent?.voice)} · sem microfone físico)`;
    } catch (err) {
      voiceCheckbox.checked = !enabled;
      const httpStatus = typeof err?.status === 'number' ? err.status : 0;
      sessionStateEl.textContent = `(${resolveApiErrorMessage(httpStatus)})`;
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message) return;

    button.disabled = true;
    statusEl.className = 'status';
    statusEl.textContent = 'Consultando SHARKIA / mock CARCHA...';
    addMessage(message, 'user', 'Você · agora');
    input.value = '';

    try {
      const response = await fetch(`${API_BASE_URL}/v1/assist`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(buildAssistPayload(message, crypto.randomUUID()))
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        statusEl.className = 'status error';
        statusEl.textContent = resolveApiErrorMessage(response.status, data.error);
        return;
      }
      addMessage(data.result?.message ?? '', 'assistant', formatAssistantLabel(data));
      statusEl.textContent = 'Resposta mock recebida com sucesso';
    } catch {
      statusEl.className = 'status error';
      statusEl.textContent = 'Não foi possível conectar à API local em 127.0.0.1:8787.';
    } finally {
      button.disabled = false;
      input.focus();
    }
  });
}
