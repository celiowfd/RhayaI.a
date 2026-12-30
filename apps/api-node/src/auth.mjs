import crypto from 'node:crypto';

const DEFAULT_CAPABILITIES = [
  'assist:mock',
  'tasks:read',
  'tasks:cancel',
  'sessions:manage',
  'voice:mock'
];

function safeEqual(a, b) {
  const expected = Buffer.from(String(a));
  const received = Buffer.from(String(b));
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

/** Build a server-side token authenticator for local M2 dev identities. */
export function createAuthenticator(options = {}) {
  const devToken = options.devToken ?? process.env.RHAYA_DEV_TOKEN ??
    (process.env.NODE_ENV === 'production' ? null : 'rhaya-local-dev');
  const identities = options.identities ?? null;

  return function authenticateHeaders(headers) {
    const token = headers?.['x-rhaya-dev-token'];
    if (typeof token !== 'string' || !token) return { ok: false, error: 'unauthorized' };

    if (identities) {
      let matched = null;
      for (const [configuredToken, identity] of Object.entries(identities)) {
        if (safeEqual(configuredToken, token)) matched = identity;
      }
      if (!matched) return { ok: false, error: 'unauthorized' };
      return {
        ok: true,
        subject: matched.subject,
        workspace: matched.workspace ?? 'local',
        capabilities: [...(matched.capabilities ?? [])]
      };
    }

    if (!devToken || !safeEqual(devToken, token)) return { ok: false, error: 'unauthorized' };
    return { ok: true, subject: 'local-user', workspace: 'local', capabilities: [...DEFAULT_CAPABILITIES] };
  };
}

const defaultAuthenticate = createAuthenticator();

export function authenticate(headers) {
  return defaultAuthenticate(headers);
}

export function canUse(auth, capability) {
  return Boolean(auth?.ok && Array.isArray(auth.capabilities) && auth.capabilities.includes(capability));
}
