/** Local HTTP client boundary from Node Application API to Python SHARKIA CORE. */
export function createSharkiaClient(options = {}) {
  const url = options.url ?? process.env.SHARKIA_URL ?? 'http://127.0.0.1:8788/internal/orchestrate';
  const internalToken = options.internalToken ?? process.env.SHARKIA_INTERNAL_TOKEN ?? '';
  const timeoutMs = Number(options.timeoutMs ?? process.env.SHARKIA_TIMEOUT_MS ?? 3000);

  return async function orchestrateWithSharkia({
    requestId,
    subject,
    workspace,
    capability,
    message,
    context,
    correlationId
  }) {
    const headers = {
      'content-type': 'application/json',
      'x-correlation-id': correlationId
    };
    if (internalToken) headers['x-sharkia-internal-token'] = internalToken;

    let response;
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
          ...(context !== undefined ? { context } : {})
        }),
        signal: AbortSignal.timeout(timeoutMs)
      });
    } catch (error) {
      const code = error?.name === 'TimeoutError' ? 'sharkia_timeout' : 'sharkia_unavailable';
      return { ok: false, status: 503, error: code };
    }

    let body;
    try {
      body = await response.json();
    } catch {
      return { ok: false, status: 502, error: 'sharkia_invalid_response' };
    }

    if (!response.ok) {
      return {
        ok: false,
        status: response.status >= 400 && response.status < 500 ? response.status : 502,
        error: typeof body?.error === 'string' ? body.error : 'sharkia_rejected'
      };
    }

    return { ok: true, data: body };
  };
}
