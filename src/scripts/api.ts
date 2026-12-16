/** Same-origin JSON calls to hw101.me's API (no auth library: ADR 0009, plan 2). */
export interface ApiResult<T> {
  ok: boolean;
  status: number;
  body: T & { code?: string; reason?: string; fields?: string[] };
}

async function call<T>(method: string, path: string, json?: unknown, headers: Record<string, string> = {}): Promise<ApiResult<T>> {
  try {
    const res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: { accept: 'application/json', ...(json === undefined ? {} : { 'content-type': 'application/json' }), ...headers },
      ...(json === undefined ? {} : { body: JSON.stringify(json) }),
    });
    const body = (await res.json().catch(() => ({}))) as ApiResult<T>['body'];
    return { ok: res.ok, status: res.status, body: body ?? ({} as ApiResult<T>['body']) };
  } catch {
    return { ok: false, status: 0, body: {} as ApiResult<T>['body'] };
  }
}

export const getJson = <T>(path: string) => call<T>('GET', path);
export const postJson = <T>(path: string, json: unknown = {}, headers?: Record<string, string>) => call<T>('POST', path, json, headers);
export const patchJson = <T>(path: string, json: unknown) => call<T>('PATCH', path, json);

/**
 * Only paths on this site are followed after signing in. The value is read the way a browser reads it
 * (which drops tabs and newlines, and takes "\\" for "/"), and anything that lands on another site, or
 * whose path a browser would read as another site ("//…"), goes home instead.
 */
export function safeNext(value: string | null): string {
  if (!value || !value.startsWith('/')) return '/';
  const base = 'https://next.invalid';
  try {
    const url = new URL(value, base);
    const path = `${url.pathname}${url.search}${url.hash}`;
    return url.origin === base && !path.startsWith('//') ? path : '/';
  } catch {
    return '/';
  }
}

/** Why a sign-in came back with an error. The server adds its own `error` after the one the page asked for. */
export function signInError(search: string): 'disabled' | 'oauth' | null {
  const errors = new URLSearchParams(search).getAll('error');
  if (errors.length === 0) return null;
  return errors.includes('BANNED_USER') ? 'disabled' : 'oauth';
}

const FRESH = 'fresh';
const pathOf = (url: URL) => `${url.pathname}${url.search}${url.hash}`;

/** The same address with a one-off query, so no cached copy can stand in for what was just written. */
export function fresh(path: string, stamp = Date.now()): string {
  const url = new URL(path, 'https://here.invalid');
  url.searchParams.set(FRESH, String(stamp));
  return pathOf(url);
}

/** The address without that query, for the address bar; null when it isn't there. */
export function withoutFresh(path: string): string | null {
  const url = new URL(path, 'https://here.invalid');
  if (!url.searchParams.has(FRESH)) return null;
  url.searchParams.delete(FRESH);
  return pathOf(url);
}

/** Whether a page is in the section a navigation link leads to. */
export const isCurrent = (href: string, path: string) => path === href || path.startsWith(`${href}/`);

export interface Member {
  handle: string;
  displayName: string;
  bio: string;
  links: string[];
  joinedAt: string;
}

/** The signed-in Member's own view: which emails they get, too. */
export interface OwnMember extends Member {
  notifyReplies: boolean;
  digest: boolean;
}

/** Who is here: signed out, signed in but not a Member yet, or a Member. Null when the server can't say. */
export async function whoIsHere(): Promise<{ kind: 'signed-out' } | { kind: 'signed-in'; member: OwnMember | null } | null> {
  const session = await getJson<{ user?: { id: string } } | null>('/api/auth/get-session');
  if (!session.ok) return null;
  if (!session.body || !(session.body as { user?: unknown }).user) return { kind: 'signed-out' };
  const me = await getJson<{ member: OwnMember | null }>('/api/community/me');
  return me.ok ? { kind: 'signed-in', member: me.body.member } : null;
}

export async function signOut(): Promise<void> {
  await postJson('/api/auth/sign-out');
}

declare global {
  interface Window {
    turnstile?: { getResponse(el?: Element): string | undefined; reset(el?: Element): void };
  }
}
