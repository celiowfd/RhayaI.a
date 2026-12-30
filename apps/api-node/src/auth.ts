import crypto from 'node:crypto';

export interface AuthSuccess {
  ok: true;
  subject: string;
  workspace: string;
  capabilities: string[];
}

export interface AuthFailure {
  ok: false;
  error: 'unauthorized';
}

export type AuthResult = AuthSuccess | AuthFailure;

export interface IdentityConfig {
  subject: string;
  workspace?: string;
  capabilities?: string[];
}

export interface AuthenticatorOptions {
  devToken?: string;
  identities?: Record<string, IdentityConfig>;
}

const DEFAULT_CAPABILITIES = [
  'assist:mock',
  'tasks:read',
  'tasks:cancel',
  'tasks:approve',
  'sessions:manage',
  'voice:mock'
];

function safeEqual(a: string, b: string): boolean {
  const expected = Buffer.from(a);
  const received = Buffer.from(b);
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

/** Build a server-side token authenticator for local M2 dev identities. */
export function createAuthenticator(options: AuthenticatorOptions = {}) {
  const devToken =
    options.devToken ??
    process.env.RHAYA_DEV_TOKEN ??
    (process.env.NODE_ENV === 'production' ? null : 'rhaya-local-dev');
  const identities = options.identities ?? null;

  return function authenticateHeaders(headers: Record<string, string | string[] | undefined>): AuthResult {
    const token = headers['x-rhaya-dev-token'];
    if (typeof token !== 'string' || !token) return { ok: false, error: 'unauthorized' };

    if (identities) {
      let matched: IdentityConfig | null = null;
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
    return {
      ok: true,
      subject: 'local-user',
      workspace: 'local',
      capabilities: [...DEFAULT_CAPABILITIES]
    };
  };
}

const defaultAuthenticate = createAuthenticator();

export function authenticate(headers: Record<string, string | string[] | undefined>): AuthResult {
  return defaultAuthenticate(headers);
}

export function canUse(auth: AuthResult | null | undefined, capability: string): boolean {
  return Boolean(auth?.ok && auth.capabilities.includes(capability));
}
