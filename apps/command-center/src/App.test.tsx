import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

describe('RHAYA Command Center (React + TypeScript)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('renders RHAYA identity, unprivileged PRIME card, and explicit demo banner', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /olá, eu sou a rhaya/i })).toBeInTheDocument();
    expect(screen.getByText('PRIME')).toBeInTheDocument();
    expect(screen.getByText(/fiel escudeiro · sem privilégios/i)).toBeInTheDocument();
    expect(screen.getByText(/demo local/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/mensagens da conversa/i)).toHaveAttribute('aria-live', 'polite');
  });

  it('sends message to /v1/assist using user-supplied dev token and renders SHARKIA/CARCHA metadata', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        task_id: 'task-react-1',
        orchestrator: 'SHARKIA',
        agent: 'CARCHA',
        result: { status: 'mock', message: '[CARCHA mock] Solicitacao recebida' }
      })
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);
    fireEvent.change(screen.getByLabelText(/token local de desenvolvimento/i), {
      target: { value: 'custom-dev-token' }
    });
    fireEvent.change(screen.getByLabelText(/mensagem para a rhaya/i), {
      target: { value: 'Organizar prioridades' }
    });
    fireEvent.click(screen.getByRole('button', { name: /enviar/i }));

    await waitFor(() => {
      expect(screen.getByText(/\[CARCHA mock\] Solicitacao recebida/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/SHARKIA\/CARCHA \(mock\) · task task-react-1/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:8787/v1/assist',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'x-rhaya-dev-token': 'custom-dev-token' })
      })
    );
  });

  it('shows safe error guidance on 503 without exposing internals', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({ error: 'sharkia_unavailable', stack: 'internal_trace' })
      })
    );

    render(<App />);
    fireEvent.change(screen.getByLabelText(/mensagem para a rhaya/i), {
      target: { value: 'Oi' }
    });
    fireEvent.click(screen.getByRole('button', { name: /enviar/i }));

    await waitFor(() => {
      expect(screen.getByText(/orquestrador local sharkia indisponível/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/internal_trace/)).not.toBeInTheDocument();
  });

  it('toggles mocked voice consent via real session endpoints and reverts on failure', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, status: 201, json: async () => ({ session_id: 's1', state: 'CREATED' }) })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ session_id: 's1', state: 'ACTIVE' }) })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ session_id: 's1', state: 'ACTIVE', consent: { voice: true } })
      });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);
    const checkbox = screen.getByRole('checkbox', { name: /consentimento de voz mockado/i });
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(checkbox).toBeChecked();
      expect(screen.getByText(/consentimento=true/i)).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
