import { Hono, type Context } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from '@simplewebauthn/server';
import type { AuthenticatorTransportFuture } from '@simplewebauthn/server';
import type { VaultDO } from './do';
import {
  b64url, fromB64url, randomToken, randomId, sha256hex, safeEqual,
  recoveryCode, normalizeRecovery, encryptJSON, decryptJSON,
} from './crypto';

export type VaultBindings = {
  VAULT: DurableObjectNamespace<VaultDO>;
  VAULT_KEY?: string;
  RP_ID: string;
  RP_ORIGINS: string; // comma-separated, e.g. "https://predix.vip,https://www.predix.vip"
  SETUP_CODE_SHA256: string;
  FLY_ORIGINS: string; // comma-separated pages allowed to post the drone inquiry form
};

type Env = { Bindings: VaultBindings; Variables: { sessionHash?: string; via?: string } };

const COOKIE = '__Host-vault';
const SESSION_TTL = 12 * 3600_000; // absolute lifetime
const RECOVERY_SESSION_TTL = 30 * 60_000;
const IDLE_TTL = 2 * 3600_000; // idle timeout
const KINDS = new Set(['job', 'finance', 'inquiry', 'note']);
const MAX_RECORD_BYTES = 64 * 1024;
const USER_ID = new Uint8Array(new TextEncoder().encode('predix-vault-owner')) as Uint8Array<ArrayBuffer>;

const vault = () => (c: Context<Env>) => c.env.VAULT.get(c.env.VAULT.idFromName('owner'));
const stubOf = vault();
const ipOf = (c: Context<Env>) => c.req.header('CF-Connecting-IP') ?? c.req.header('X-Forwarded-For')?.split(',')[0]?.trim() ?? 'local';
const origins = (c: Context<Env>) => c.env.RP_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean);
const flyOrigins = (c: Context<Env>) => (c.env.FLY_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
/** Rate-limit key for an address: IPv6 is grouped by its /64 so one host can't rotate addresses. */
const ipKey = (ip: string) => (ip.includes(':') ? ip.split(':').slice(0, 4).join(':') + '::/64' : ip);

function noStore(c: Context<Env>) {
  c.header('Cache-Control', 'no-store');
  c.header('X-Content-Type-Options', 'nosniff');
}

async function startSession(c: Context<Env>, via: string, ttl = SESSION_TTL) {
  const token = randomToken(32);
  await stubOf(c).createSession(await sha256hex(token), ttl, c.req.header('User-Agent') ?? '', ipOf(c), via);
  setCookie(c, COOKIE, token, { path: '/', secure: true, httpOnly: true, sameSite: 'Strict', maxAge: Math.floor(ttl / 1000) });
}

/* =========================================================
   Vault routes (mounted at /vault)
   ========================================================= */
export const vaultRoute = new Hono<Env>();

// Every vault response: no caching. Every state change: same-origin + custom header (CSRF).
vaultRoute.use('*', async (c, next) => {
  noStore(c);
  const m = c.req.method;
  if (m !== 'GET' && m !== 'HEAD' && m !== 'OPTIONS' && !c.req.path.startsWith('/vault/ingest/')) {
    const origin = c.req.header('Origin') ?? '';
    if (!origins(c).includes(origin) || c.req.header('X-Vault') !== '1') {
      return c.json({ error: 'Request blocked' }, 403);
    }
  }
  await next();
});

// Authenticated-only guard
const requireSession = async (c: Context<Env>, next: () => Promise<void>) => {
  const token = getCookie(c, COOKIE);
  if (!token) return c.json({ error: 'Not signed in' }, 401);
  const h = await sha256hex(token);
  const via = await stubOf(c).checkSession(h, IDLE_TTL);
  if (!via) {
    deleteCookie(c, COOKIE, { path: '/', secure: true });
    return c.json({ error: 'Session expired' }, 401);
  }
  // A recovery-code session may only view security info and add a new passkey.
  if (via === 'recovery') {
    const allowed = (c.req.method === 'GET' && c.req.path === '/vault/security') ||
      (c.req.method === 'POST' && (c.req.path === '/vault/passkeys/options' || c.req.path === '/vault/passkeys/verify'));
    if (!allowed) return c.json({ error: 'Signed in with a recovery code: add a new passkey, then sign in with it.' }, 403);
  }
  c.set('sessionHash', h);
  c.set('via', via);
  await next();
};

async function authLimit(c: Context<Env>, global = false): Promise<Response | null> {
  const s = stubOf(c);
  const tooMany = () => c.json({ error: 'Too many attempts. Wait 15 minutes and try again.' }, 429);
  if (!(await s.hit(`auth:${ipKey(ipOf(c))}`, 20, 15 * 60_000))) return tooMany();
  // A global cap only where a secret can be guessed (setup and recovery codes); passkey sign-in
  // has nothing to guess, so it never shares a bucket an attacker could fill to lock the owner out.
  if (global && !(await s.hit('guess:all', 60, 3600_000))) return tooMany();
  return null;
}

/* ---------- status ---------- */
vaultRoute.get('/me', async (c) => {
  const s = stubOf(c);
  const token = getCookie(c, COOKIE);
  const via = token ? await s.checkSession(await sha256hex(token), IDLE_TTL) : null;
  return c.json({ authed: Boolean(via), via, setupOpen: await s.isSetupOpen() });
});

/* ---------- first-time setup (one passkey, guarded by a one-time setup code) ---------- */
async function checkSetupCode(c: Context<Env>, code: unknown): Promise<boolean> {
  if (typeof code !== 'string' || code.length < 10 || code.length > 100) return false;
  return safeEqual(await sha256hex(code.trim()), c.env.SETUP_CODE_SHA256.toLowerCase());
}

vaultRoute.post('/setup/options', async (c) => {
  const limited = await authLimit(c, true); if (limited) return limited;
  const s = stubOf(c);
  const body = await c.req.json().catch(() => ({}));
  if (!(await s.isSetupOpen())) return c.json({ error: 'Setup is already complete.' }, 409);
  if (!(await checkSetupCode(c, body.code))) {
    await s.audit('setup_code_wrong', ipOf(c));
    return c.json({ error: 'That setup code is not right.' }, 403);
  }
  const opts = await generateRegistrationOptions({
    rpName: 'Lantern', rpID: c.env.RP_ID, userName: 'Doctor', userDisplayName: 'Doctor', userID: USER_ID,
    attestationType: 'none',
    authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
  });
  const cid = randomToken(16);
  await s.putChallenge(cid, opts.challenge, 'setup');
  return c.json({ cid, options: opts });
});

vaultRoute.post('/setup/verify', async (c) => {
  const limited = await authLimit(c, true); if (limited) return limited;
  const s = stubOf(c);
  const body = await c.req.json().catch(() => ({}));
  if (!(await checkSetupCode(c, body.code))) return c.json({ error: 'That setup code is not right.' }, 403);
  const expected = await s.takeChallenge(String(body.cid ?? ''), 'setup');
  if (!expected) return c.json({ error: 'Setup timed out. Start again.' }, 400);
  let v;
  try {
    v = await verifyRegistrationResponse({
      response: body.response, expectedChallenge: expected, expectedOrigin: origins(c),
      expectedRPID: c.env.RP_ID, requireUserVerification: true,
    });
  } catch {
    return c.json({ error: 'The passkey could not be verified.' }, 400);
  }
  if (!v.verified || !v.registrationInfo) return c.json({ error: 'The passkey could not be verified.' }, 400);
  const cred = v.registrationInfo.credential;
  const added = await s.addCredential({
    id: cred.id, publicKey: b64url(cred.publicKey), counter: cred.counter,
    transports: cred.transports ? JSON.stringify(cred.transports) : null,
    name: String(body.name || 'First passkey').slice(0, 60),
  }, true);
  if (!added) return c.json({ error: 'Setup is already complete.' }, 409);
  const codes = Array.from({ length: 8 }, recoveryCode);
  await s.setRecoveryCodes(await Promise.all(codes.map((k) => sha256hex(normalizeRecovery(k)))));
  await s.audit('setup_complete', ipOf(c));
  await startSession(c, 'passkey');
  return c.json({ ok: true, recoveryCodes: codes });
});

/* ---------- passkey sign-in ---------- */
vaultRoute.post('/login/options', async (c) => {
  const limited = await authLimit(c); if (limited) return limited;
  const s = stubOf(c);
  const opts = await generateAuthenticationOptions({ rpID: c.env.RP_ID, userVerification: 'required' });
  const cid = randomToken(16);
  await s.putChallenge(cid, opts.challenge, 'login');
  return c.json({ cid, options: opts });
});

vaultRoute.post('/login/verify', async (c) => {
  const limited = await authLimit(c); if (limited) return limited;
  const s = stubOf(c);
  const body = await c.req.json().catch(() => ({}));
  const expected = await s.takeChallenge(String(body.cid ?? ''), 'login');
  if (!expected) return c.json({ error: 'Sign-in timed out. Try again.' }, 400);
  const cred = await s.getCredential(String(body.response?.id ?? ''));
  if (!cred) {
    await s.audit('login_unknown_passkey', ipOf(c));
    return c.json({ error: 'That passkey is not registered here.' }, 403);
  }
  let v;
  try {
    v = await verifyAuthenticationResponse({
      response: body.response, expectedChallenge: expected, expectedOrigin: origins(c), expectedRPID: c.env.RP_ID,
      requireUserVerification: true,
      credential: {
        id: cred.id, publicKey: fromB64url(cred.publicKey), counter: cred.counter,
        transports: cred.transports ? (JSON.parse(cred.transports) as AuthenticatorTransportFuture[]) : undefined,
      },
    });
  } catch {
    v = { verified: false } as { verified: false };
  }
  if (!v.verified) {
    await s.audit('login_failed', ipOf(c), cred.name);
    return c.json({ error: 'Sign-in failed.' }, 403);
  }
  await s.touchCredential(cred.id, v.authenticationInfo.newCounter);
  await s.clearBucket(`auth:${ipKey(ipOf(c))}`);
  await s.audit('login', ipOf(c), cred.name);
  await startSession(c, 'passkey');
  return c.json({ ok: true });
});

/* ---------- recovery code sign-in (short session, to add a new passkey) ---------- */
vaultRoute.post('/recover', async (c) => {
  const limited = await authLimit(c, true); if (limited) return limited;
  const s = stubOf(c);
  if (!(await s.hit(`rec:${ipKey(ipOf(c))}`, 5, 3600_000))) return c.json({ error: 'Too many attempts. Wait an hour and try again.' }, 429);
  const body = await c.req.json().catch(() => ({}));
  const code = normalizeRecovery(String(body.code ?? ''));
  if (code.length !== 20 || !(await s.useRecoveryCode(await sha256hex(code)))) {
    await s.audit('recovery_failed', ipOf(c));
    return c.json({ error: 'That recovery code is not valid or was already used.' }, 403);
  }
  await s.audit('recovery_used', ipOf(c), `${await s.recoveryRemaining()} left`);
  await startSession(c, 'recovery', RECOVERY_SESSION_TTL);
  return c.json({ ok: true });
});

vaultRoute.post('/logout', async (c) => {
  const token = getCookie(c, COOKIE);
  if (token) await stubOf(c).deleteSession(await sha256hex(token));
  deleteCookie(c, COOKIE, { path: '/', secure: true });
  return c.json({ ok: true });
});

/* ---------- everything below requires a session ---------- */
const priv = new Hono<Env>();
priv.use('*', requireSession);

priv.get('/security', async (c) => {
  const s = stubOf(c);
  const creds = (await s.listCredentials()).map(({ id, name, createdAt, lastUsed }) => ({ id, name, createdAt, lastUsed }));
  return c.json({
    passkeys: creds,
    sessions: await s.listSessions(c.get('sessionHash')!),
    apiKeys: await s.listApiKeys(),
    recoveryRemaining: await s.recoveryRemaining(),
    audit: await s.listAudit(40),
    encryption: Boolean(c.env.VAULT_KEY),
  });
});

priv.post('/passkeys/options', async (c) => {
  const s = stubOf(c);
  const existing = await s.listCredentials();
  const opts = await generateRegistrationOptions({
    rpName: 'Lantern', rpID: c.env.RP_ID, userName: 'Doctor', userDisplayName: 'Doctor', userID: USER_ID,
    attestationType: 'none',
    authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
    excludeCredentials: existing.map((e) => ({
      id: e.id, transports: e.transports ? (JSON.parse(e.transports) as AuthenticatorTransportFuture[]) : undefined,
    })),
  });
  const cid = randomToken(16);
  await s.putChallenge(cid, opts.challenge, 'add');
  return c.json({ cid, options: opts });
});

priv.post('/passkeys/verify', async (c) => {
  const s = stubOf(c);
  const body = await c.req.json().catch(() => ({}));
  const expected = await s.takeChallenge(String(body.cid ?? ''), 'add');
  if (!expected) return c.json({ error: 'Timed out. Try again.' }, 400);
  let v;
  try {
    v = await verifyRegistrationResponse({
      response: body.response, expectedChallenge: expected, expectedOrigin: origins(c),
      expectedRPID: c.env.RP_ID, requireUserVerification: true,
    });
  } catch {
    return c.json({ error: 'The passkey could not be verified.' }, 400);
  }
  if (!v.verified || !v.registrationInfo) return c.json({ error: 'The passkey could not be verified.' }, 400);
  const cred = v.registrationInfo.credential;
  await s.addCredential({
    id: cred.id, publicKey: b64url(cred.publicKey), counter: cred.counter,
    transports: cred.transports ? JSON.stringify(cred.transports) : null,
    name: String(body.name || 'Passkey').slice(0, 60),
  }, false);
  await s.audit('passkey_added', ipOf(c), String(body.name || ''));
  return c.json({ ok: true });
});

priv.patch('/passkeys/:id', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  await stubOf(c).renameCredential(c.req.param('id'), String(body.name || 'Passkey').slice(0, 60));
  return c.json({ ok: true });
});

priv.delete('/passkeys/:id', async (c) => {
  const s = stubOf(c);
  const r = await s.deleteCredential(c.req.param('id'));
  if (r === 'last') return c.json({ error: 'You cannot remove your only passkey.' }, 409);
  if (r === 'missing') return c.json({ error: 'Passkey not found.' }, 404);
  await s.revokeOtherSessions(c.get('sessionHash')!);
  await s.audit('passkey_removed', ipOf(c), 'other sessions signed out');
  return c.json({ ok: true });
});

priv.post('/sessions/revoke-others', async (c) => {
  const s = stubOf(c);
  const n = await s.revokeOtherSessions(c.get('sessionHash')!);
  await s.audit('sessions_revoked', ipOf(c), String(n));
  return c.json({ ok: true, revoked: n });
});

priv.post('/recovery/regenerate', async (c) => {
  const s = stubOf(c);
  const codes = Array.from({ length: 8 }, recoveryCode);
  await s.setRecoveryCodes(await Promise.all(codes.map((k) => sha256hex(normalizeRecovery(k)))));
  await s.revokeOtherSessions(c.get('sessionHash')!);
  await s.audit('recovery_regenerated', ipOf(c), 'other sessions signed out');
  return c.json({ ok: true, recoveryCodes: codes });
});

priv.post('/apikeys', async (c) => {
  const s = stubOf(c);
  const body = await c.req.json().catch(() => ({}));
  const key = `pvk_${randomToken(32)}`;
  const id = randomId('key');
  await s.addApiKey(id, await sha256hex(key), String(body.name || 'Automation').slice(0, 60), 'jobs:write');
  await s.audit('apikey_created', ipOf(c), String(body.name || ''));
  return c.json({ ok: true, id, key });
});

priv.delete('/apikeys/:id', async (c) => {
  const s = stubOf(c);
  const ok = await s.deleteApiKey(c.req.param('id'));
  await s.audit('apikey_deleted', ipOf(c));
  return c.json({ ok });
});

/* ---------- encrypted records ---------- */
function needKey(c: Context<Env>): string | Response {
  const k = c.env.VAULT_KEY;
  if (!k) return c.json({ error: 'Vault encryption key is not configured.' }, 503);
  return k;
}

priv.get('/records', async (c) => {
  const key = needKey(c); if (key instanceof Response) return key;
  const kind = c.req.query('kind') ?? '';
  if (!KINDS.has(kind)) return c.json({ error: 'Unknown kind' }, 400);
  const rows = await stubOf(c).listRecords(kind);
  const out = [];
  for (const r of rows) {
    try {
      out.push({ id: r.id, kind: r.kind, createdAt: r.createdAt, updatedAt: r.updatedAt, data: await decryptJSON(key, r.iv, r.data, `${r.id}|${r.kind}`) });
    } catch {
      out.push({ id: r.id, kind: r.kind, createdAt: r.createdAt, updatedAt: r.updatedAt, data: null, error: 'undecryptable' });
    }
  }
  return c.json({ records: out });
});

priv.get('/counts', async (c) => {
  const s = stubOf(c);
  const counts: Record<string, number> = {};
  for (const k of KINDS) counts[k] = await s.countRecords(k);
  return c.json({ counts });
});

async function saveRecord(c: Context<Env>, id: string, kind: string, data: unknown) {
  const key = needKey(c); if (key instanceof Response) return key;
  if (!KINDS.has(kind)) return c.json({ error: 'Unknown kind' }, 400);
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return c.json({ error: 'Record must be an object' }, 400);
  if (JSON.stringify(data).length > MAX_RECORD_BYTES) return c.json({ error: 'Record too large' }, 413);
  const enc = await encryptJSON(key, data, `${id}|${kind}`);
  await stubOf(c).putRecord(id, kind, enc.iv, enc.data);
  return c.json({ ok: true, id });
}

priv.post('/records', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  return saveRecord(c, randomId(String(body.kind || 'rec')), String(body.kind || ''), body.data);
});

priv.put('/records/:id', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const existing = await stubOf(c).getRecord(c.req.param('id'));
  if (!existing) return c.json({ error: 'Not found' }, 404);
  return saveRecord(c, existing.id, existing.kind, body.data);
});

priv.delete('/records/:id', async (c) => {
  return c.json({ ok: await stubOf(c).deleteRecord(c.req.param('id')) });
});

/** Fill blanks; replace existing values only when the incoming item is dated later. */
export function mergeFinance(old: Record<string, unknown>, inc: Record<string, unknown>): Record<string, unknown> {
  const blank = (v: unknown) => v === '' || v === null || v === undefined;
  const newer = String(inc.asOf ?? '') > String(old.asOf ?? '');
  const out = { ...old };
  for (const [k, v] of Object.entries(inc)) if (!blank(v) && (blank(old[k]) || newer)) out[k] = v;
  return out;
}

/** Bulk import: [{kind, data}].
 * Finance items with the same type and name are updated, not duplicated: blanks are filled in,
 * and filled fields change only when the imported item has a newer "as of" date. */
priv.post('/import', async (c) => {
  const key = needKey(c); if (key instanceof Response) return key;
  const body = await c.req.json().catch(() => ({}));
  const items = Array.isArray(body.records) ? body.records.slice(0, 500) : [];
  let added = 0, updated = 0;
  const nameKey = (d: Record<string, unknown>) => `${d.type}|${String(d.name ?? '').trim().toLowerCase()}`;
  const known = new Map<string, { id: string; data: Record<string, unknown> }>();
  if (items.some((it: any) => it?.kind === 'finance')) {
    for (const r of await stubOf(c).listRecords('finance')) {
      try {
        const data = await decryptJSON(key, r.iv, r.data, `${r.id}|${r.kind}`) as Record<string, unknown>;
        if (!known.has(nameKey(data))) known.set(nameKey(data), { id: r.id, data });
      } catch { /* unreadable record: leave it alone */ }
    }
  }
  for (const it of items) {
    if (!KINDS.has(it?.kind) || typeof it?.data !== 'object' || !it.data || Array.isArray(it.data)) continue;
    const match = it.kind === 'finance' ? known.get(nameKey(it.data)) : undefined;
    const data = match ? mergeFinance(match.data, it.data) : it.data;
    if (match && JSON.stringify(data) === JSON.stringify(match.data)) continue;
    const id = match?.id ?? randomId(it.kind);
    const enc = await encryptJSON(key, data, `${id}|${it.kind}`);
    await stubOf(c).putRecord(id, it.kind, enc.iv, enc.data);
    if (it.kind === 'finance') known.set(nameKey(data), { id, data });
    if (match) updated++; else added++;
  }
  await stubOf(c).audit('import', ipOf(c), `${added} added, ${updated} updated`);
  return c.json({ ok: true, imported: added + updated, added, updated });
});

/* ---------- automation: job ingest with an API key (no cookie) ---------- */
vaultRoute.post('/ingest/job', async (c) => {
  const key = needKey(c); if (key instanceof Response) return key;
  const s = stubOf(c);
  if (!(await s.hit(`ingest:${ipKey(ipOf(c))}`, 300, 3600_000))) return c.json({ error: 'Rate limited' }, 429);
  const auth = c.req.header('Authorization') ?? '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token.startsWith('pvk_') || !(await s.checkApiKey(await sha256hex(token), 'jobs:write'))) {
    if (await s.hit(`ingestlog:${ipKey(ipOf(c))}`, 1, 3600_000)) await s.audit('ingest_denied', ipOf(c));
    return c.json({ error: 'Invalid API key' }, 401);
  }
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== 'object') return c.json({ error: 'JSON body required' }, 400);
  const str = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : '');
  const incoming = {
    company: str(body.company, 120), role: str(body.role, 160), url: str(body.url, 500),
    source: str(body.source, 60), location: str(body.location, 120), status: str(body.status, 30) || 'applied',
    appliedOn: str(body.appliedOn, 30) || new Date().toISOString().slice(0, 10), notes: str(body.notes, 2000),
    salary: str(body.salary, 60),
  };
  if (!incoming.company || !incoming.role) return c.json({ error: 'company and role are required' }, 400);
  const id = incoming.url ? `job_${(await sha256hex(incoming.url)).slice(0, 24)}` : randomId('job');
  const prev = await s.getRecord(id);
  let data: Record<string, unknown> = incoming;
  if (prev) {
    // Keep anything edited by hand (status, notes) when the automation re-sends the same job.
    const old = await decryptJSON<Record<string, unknown>>(key, prev.iv, prev.data, `${prev.id}|${prev.kind}`).catch(() => ({}));
    data = { ...incoming, ...old, url: incoming.url };
  }
  const enc = await encryptJSON(key, data, `${id}|job`);
  await s.putRecord(id, 'job', enc.iv, enc.data);
  return c.json({ ok: true, id, updated: Boolean(prev) });
});

// Must stay after the ingest route: priv's session check applies to every path below /vault.
vaultRoute.route('/', priv);


/* =========================================================
   Public drone inquiry form (mounted at /fly)
   ========================================================= */
export const flyRoute = new Hono<Env>();

flyRoute.post('/inquiry', async (c) => {
  noStore(c);
  const origin = c.req.header('Origin') ?? '';
  if (!flyOrigins(c).includes(origin)) return c.json({ error: 'Request blocked' }, 403);
  const key = needKey(c); if (key instanceof Response) return key;
  const s = stubOf(c);
  if (!(await s.hit(`fly:${ipKey(ipOf(c))}`, 5, 3600_000)) || !(await s.hit('fly:all', 150, 24 * 3600_000))) {
    return c.json({ error: 'Too many requests' }, 429);
  }
  const b = await c.req.json().catch(() => null);
  if (!b || typeof b !== 'object') return c.json({ error: 'Invalid form' }, 400);
  // Bots: honeypot filled, or form submitted impossibly fast. Pretend success.
  const t = Number(b.t);
  if ((typeof b.website === 'string' && b.website.trim() !== '') || !Number.isFinite(t) || Date.now() - t < 3000) {
    return c.json({ ok: true });
  }
  const str = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
  const data = {
    name: str(b.name, 100), email: str(b.email, 200), phone: str(b.phone, 40), service: str(b.service, 80),
    date: str(b.date, 40), location: str(b.location, 200), message: str(b.message, 4000),
    status: 'new', receivedAt: new Date().toISOString(),
  };
  if (!data.name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email) || !data.message) {
    return c.json({ error: 'Name, a valid email and a message are required.' }, 400);
  }
  const id = randomId('inquiry');
  const enc = await encryptJSON(key, data, `${id}|inquiry`);
  await s.putRecord(id, 'inquiry', enc.iv, enc.data);
  return c.json({ ok: true });
});
