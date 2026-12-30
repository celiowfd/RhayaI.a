import { FormEvent, useState } from 'react';
import {
  ApiHttpError,
  decideApproval,
  ensureActiveVoiceSession,
  formatAssistantLabel,
  postAssist,
  resolveApiErrorMessage,
  type AssistResponse
} from './api';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  label: string;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome',
    role: 'assistant',
    text: 'Olá! Eu sou RHAYA. Como posso ajudar?',
    label: 'RHAYA · pronta'
  }
];

function readStoredToken(): string {
  try {
    return typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function'
      ? (localStorage.getItem('rhaya-dev-token') ?? '')
      : '';
  } catch {
    return '';
  }
}

function writeStoredToken(value: string): void {
  try {
    if (typeof localStorage === 'undefined' || typeof localStorage.setItem !== 'function') return;
    if (value) localStorage.setItem('rhaya-dev-token', value);
    else localStorage.removeItem('rhaya-dev-token');
  } catch {
    // Ignore storage quota/restriction errors in restricted environments.
  }
}

export function App() {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [draft, setDraft] = useState('');
  const [devToken, setDevToken] = useState(readStoredToken);
  const [statusText, setStatusText] = useState('Pronta para conversar');
  const [statusIsError, setStatusIsError] = useState(false);
  const [sending, setSending] = useState(false);
  const [pendingApproval, setPendingApproval] = useState<{ taskId: string; prompt: string } | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [voiceConsent, setVoiceConsent] = useState(false);
  const [sessionLabel, setSessionLabel] = useState('(sessão não iniciada · sem microfone físico)');

  function handleTokenChange(value: string) {
    setDevToken(value);
    writeStoredToken(value.trim());
  }

  async function handleVoiceConsentChange(nextEnabled: boolean) {
    setVoiceConsent(nextEnabled);
    try {
      const session = await ensureActiveVoiceSession(sessionId, nextEnabled, devToken);
      setSessionId(session.session_id);
      setSessionLabel(
        `(sessão ${session.state} · consentimento=${String(Boolean(session.consent?.voice))} · sem microfone físico)`
      );
    } catch (error) {
      setVoiceConsent(!nextEnabled);
      const code = error instanceof ApiHttpError ? error.status : 0;
      setSessionLabel(`(${resolveApiErrorMessage(code)})`);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending || pendingApproval) return;

    setSending(true);
    setStatusIsError(false);
    setStatusText('Consultando SHARKIA...');
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: 'user', text, label: 'Você · agora' }
    ]);
    setDraft('');

    try {
      showReply(await postAssist(text, devToken));
    } catch (error) {
      showError(error);
    } finally {
      setSending(false);
    }
  }

  function showReply(data: AssistResponse) {
    if (data.status === 'WAITING_APPROVAL' && data.task_id && data.approval) {
      setPendingApproval({ taskId: data.task_id, prompt: data.approval.prompt });
      setStatusText('Aguardando sua aprovação');
      return;
    }
    if (data.status === 'CANCELLED') {
      setStatusText('Solicitação cancelada; nada foi executado');
      return;
    }
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: data.result?.message ?? '',
        label: formatAssistantLabel(data)
      }
    ]);
    setStatusText('Resposta recebida com sucesso');
  }

  function showError(error: unknown) {
    setStatusIsError(true);
    setStatusText(
      error instanceof ApiHttpError ? error.message : 'Não foi possível conectar à API local em 127.0.0.1:8787.'
    );
  }

  async function handleApproval(decision: 'approve' | 'reject') {
    if (!pendingApproval || sending) return;
    setSending(true);
    setStatusIsError(false);
    setStatusText(decision === 'approve' ? 'Executando...' : 'Cancelando...');
    try {
      showReply(await decideApproval(pendingApproval.taskId, decision, devToken));
      setPendingApproval(null);
    } catch (error) {
      showError(error);
      // A conflict means this approval can no longer be used; other errors may be retried.
      if (error instanceof ApiHttpError && error.status !== 401 && error.status !== 429) {
        setPendingApproval(null);
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand-lockup">
          <img src="/brand/logos/rhaya-mark.svg" alt="" width={32} height={32} />
          <span>NEEXUS / RHAYA</span>
        </div>
        <span id="connection-badge" className="connection" aria-label="Status da conexão">
          <i aria-hidden="true" /> Local M0–M2
        </span>
      </header>

      <section className="hero" aria-labelledby="page-title">
        <div className="hero-copy">
          <h1 id="page-title">Olá, eu sou a RHAYA.</h1>
          <p className="subtitle">
            Inteligência que entende. Presença que transforma. Assistente local conectada ao
            orquestrador SHARKIA e ao mock CARCHA com transparência e controle humano.
          </p>
        </div>
        <div className="personas">
          <figure className="rhaya-portrait">
            <img
              src="/brand/characters/rhaya-official.jpg"
              alt="Retrato oficial da assistente RHAYA"
              width={56}
              height={56}
            />
            <figcaption>
              <strong>RHAYA</strong>
              <span>Assistente principal</span>
            </figcaption>
          </figure>
          <aside className="prime-card" aria-label="PRIME, fiel escudeiro da RHAYA">
            <img
              src="/brand/logos/prime-mark.svg"
              alt="Emblema do escudeiro PRIME"
              width={44}
              height={44}
            />
            <div>
              <strong>PRIME</strong>
              <span>Fiel escudeiro · sem privilégios</span>
            </div>
          </aside>
        </div>
      </section>

      <section className="workspace" aria-label="Conversa com RHAYA">
        <div className="demo-banner" role="status">
          <span>DEMO LOCAL</span>
          Esta interface consulta a API Node (127.0.0.1:8787) e o SHARKIA FastAPI (127.0.0.1:8788).
          O padrão é o mock CARCHA; um modelo externo só recebe uma mensagem depois da sua aprovação.
        </div>

        <div className="session-bar">
          <div className="token-field">
            <label htmlFor="dev-token">Token local de desenvolvimento</label>
            <input
              id="dev-token"
              name="dev-token"
              type="password"
              autoComplete="off"
              value={devToken}
              onChange={(event) => handleTokenChange(event.target.value)}
              placeholder="Informe o token local (ex.: rhaya-local-dev)"
            />
          </div>
          <label className="voice-consent" htmlFor="voice-consent">
            <input
              id="voice-consent"
              type="checkbox"
              checked={voiceConsent}
              onChange={(event) => void handleVoiceConsentChange(event.target.checked)}
            />
            Consentimento de voz mockado na sessão <span id="session-state">{sessionLabel}</span>
          </label>
        </div>

        <div id="messages" className="messages" aria-live="polite" aria-label="Mensagens da conversa">
          {messages.map((item) => (
            <article key={item.id} className={`message ${item.role}`}>
              <div className="avatar" aria-hidden="true">
                {item.role === 'assistant' ? 'R' : 'V'}
              </div>
              <div>
                <p>{item.text}</p>
                <small>{item.label}</small>
              </div>
            </article>
          ))}
        </div>

        {pendingApproval && (
          <div className="approval" role="group" aria-labelledby="approval-prompt">
            <p id="approval-prompt">{pendingApproval.prompt}</p>
            <div className="approval-actions">
              <button type="button" disabled={sending} onClick={() => void handleApproval('approve')}>
                Aprovar
              </button>
              <button type="button" disabled={sending} onClick={() => void handleApproval('reject')}>
                Recusar
              </button>
            </div>
          </div>
        )}

        <form id="chat-form" className="composer" onSubmit={(event) => void handleSubmit(event)}>
          <label className="sr-only" htmlFor="message">
            Mensagem para a RHAYA
          </label>
          <textarea
            id="message"
            name="message"
            rows={2}
            maxLength={10000}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Escreva uma mensagem para a RHAYA..."
            required
          />
          <div className="composer-footer">
            <span id="status" className={`status${statusIsError ? ' error' : ''}`} role="status">
              {statusText}
            </span>
            <button type="submit" disabled={sending || pendingApproval !== null}>
              Enviar <span aria-hidden="true">-&gt;</span>
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
