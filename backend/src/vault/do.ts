import { DurableObject } from 'cloudflare:workers';

/**
 * VaultDO — single-owner private vault, stored in a SQLite-backed Durable Object.
 *
 * Everything sensitive lives here: passkey credentials, sessions, recovery codes,
 * automation API keys, rate-limit counters, an audit log, and records.
 * Record payloads are AES-256-GCM encrypted by the Worker before they reach this
 * object, so the stored rows are ciphertext.
 */

export type StoredCredential = {
  id: string;
  publicKey: string; // base64url
  counter: number;
  transports: string | null;
  name: string;
  createdAt: number;
  lastUsed: number | null;
};

export type EncryptedRecord = {
  id: string;
  kind: string;
  iv: string;
  data: string;
  createdAt: number;
  updatedAt: number;
};

const now = () => Date.now();

export class VaultDO extends DurableObject {
  private sql: SqlStorage;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  constructor(ctx: DurableObjectState, env: any) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT);
      CREATE TABLE IF NOT EXISTS credentials (
        id TEXT PRIMARY KEY, public_key TEXT NOT NULL, counter INTEGER NOT NULL DEFAULT 0,
        transports TEXT, name TEXT NOT NULL, created_at INTEGER NOT NULL, last_used INTEGER);
      CREATE TABLE IF NOT EXISTS challenges (
        id TEXT PRIMARY KEY, challenge TEXT NOT NULL, purpose TEXT NOT NULL, expires INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY, created INTEGER NOT NULL, expires INTEGER NOT NULL,
        last_seen INTEGER NOT NULL, ua TEXT, ip TEXT, via TEXT);
      CREATE TABLE IF NOT EXISTS recovery (code_hash TEXT PRIMARY KEY, used INTEGER);
      CREATE TABLE IF NOT EXISTS api_keys (
        id TEXT PRIMARY KEY, key_hash TEXT NOT NULL UNIQUE, name TEXT NOT NULL, scope TEXT NOT NULL,
        created INTEGER NOT NULL, last_used INTEGER);
      CREATE TABLE IF NOT EXISTS attempts (bucket TEXT NOT NULL, ts INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS attempts_bucket ON attempts(bucket, ts);
      CREATE TABLE IF NOT EXISTS records (
        id TEXT PRIMARY KEY, kind TEXT NOT NULL, iv TEXT NOT NULL, data TEXT NOT NULL,
        created INTEGER NOT NULL, updated INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS records_kind ON records(kind, updated);
      CREATE TABLE IF NOT EXISTS audit (ts INTEGER NOT NULL, event TEXT NOT NULL, ip TEXT, detail TEXT);
    `);
  }

  /* ---------------- meta / setup ---------------- */

  async isSetupOpen(): Promise<boolean> {
    const row = this.sql.exec(`SELECT v FROM meta WHERE k='setup_done'`).toArray()[0];
    const creds = this.sql.exec(`SELECT COUNT(*) AS n FROM credentials`).one().n as number;
    return !row && creds === 0;
  }

  /* ---------------- rate limiting ---------------- */

  /** Records one attempt and returns true if the bucket is still under `max` within `windowMs`. */
  async hit(bucket: string, max: number, windowMs: number): Promise<boolean> {
    const t = now();
    this.sql.exec(`DELETE FROM attempts WHERE ts < ?`, t - 24 * 3600_000);
    const n = this.sql.exec(`SELECT COUNT(*) AS n FROM attempts WHERE bucket=? AND ts > ?`, bucket, t - windowMs).one()
      .n as number;
    if (n >= max) return false;
    this.sql.exec(`INSERT INTO attempts (bucket, ts) VALUES (?, ?)`, bucket, t);
    return true;
  }

  async clearBucket(bucket: string): Promise<void> {
    this.sql.exec(`DELETE FROM attempts WHERE bucket=?`, bucket);
  }

  /* ---------------- challenges ---------------- */

  async putChallenge(id: string, challenge: string, purpose: string, ttlMs = 5 * 60_000): Promise<void> {
    const t = now();
    this.sql.exec(`DELETE FROM challenges WHERE expires < ?`, t);
    this.sql.exec(`INSERT INTO challenges (id, challenge, purpose, expires) VALUES (?, ?, ?, ?)`, id, challenge, purpose, t + ttlMs);
  }

  /** One-time: returns and deletes the challenge if it exists, matches purpose and hasn't expired. */
  async takeChallenge(id: string, purpose: string): Promise<string | null> {
    const row = this.sql.exec(`SELECT challenge, purpose, expires FROM challenges WHERE id=?`, id).toArray()[0];
    this.sql.exec(`DELETE FROM challenges WHERE id=?`, id);
    if (!row || row.purpose !== purpose || (row.expires as number) < now()) return null;
    return row.challenge as string;
  }

  /* ---------------- credentials ---------------- */

  async listCredentials(): Promise<StoredCredential[]> {
    return this.sql
      .exec(`SELECT * FROM credentials ORDER BY created_at`)
      .toArray()
      .map((r) => ({
        id: r.id as string,
        publicKey: r.public_key as string,
        counter: r.counter as number,
        transports: (r.transports as string) ?? null,
        name: r.name as string,
        createdAt: r.created_at as number,
        lastUsed: (r.last_used as number) ?? null,
      }));
  }

  async getCredential(id: string): Promise<StoredCredential | null> {
    return (await this.listCredentials()).find((c) => c.id === id) ?? null;
  }

  /** Adds a credential. When `isSetup`, atomically refuses if setup has already been completed. */
  async addCredential(c: Omit<StoredCredential, 'createdAt' | 'lastUsed'>, isSetup: boolean): Promise<boolean> {
    if (isSetup && !(await this.isSetupOpen())) return false;
    this.sql.exec(
      `INSERT INTO credentials (id, public_key, counter, transports, name, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
      c.id, c.publicKey, c.counter, c.transports, c.name, now(),
    );
    if (isSetup) this.sql.exec(`INSERT OR REPLACE INTO meta (k, v) VALUES ('setup_done', ?)`, String(now()));
    return true;
  }

  async touchCredential(id: string, counter: number): Promise<void> {
    this.sql.exec(`UPDATE credentials SET counter=?, last_used=? WHERE id=?`, counter, now(), id);
  }

  async renameCredential(id: string, name: string): Promise<void> {
    this.sql.exec(`UPDATE credentials SET name=? WHERE id=?`, name, id);
  }

  async deleteCredential(id: string): Promise<'ok' | 'last' | 'missing'> {
    const n = this.sql.exec(`SELECT COUNT(*) AS n FROM credentials`).one().n as number;
    if (n <= 1) return 'last';
    const res = this.sql.exec(`DELETE FROM credentials WHERE id=?`, id);
    return res.rowsWritten > 0 ? 'ok' : 'missing';
  }

  /* ---------------- sessions ---------------- */

  async createSession(tokenHash: string, ttlMs: number, ua: string, ip: string, via: string): Promise<void> {
    const t = now();
    this.sql.exec(`DELETE FROM sessions WHERE expires < ?`, t);
    this.sql.exec(
      `INSERT INTO sessions (token_hash, created, expires, last_seen, ua, ip, via) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      tokenHash, t, t + ttlMs, t, ua.slice(0, 200), ip, via,
    );
  }

  /** Returns how the session signed in ('passkey' | 'recovery') if valid; slides last_seen. */
  async checkSession(tokenHash: string, idleMs: number): Promise<string | null> {
    const t = now();
    const row = this.sql.exec(`SELECT expires, last_seen, via FROM sessions WHERE token_hash=?`, tokenHash).toArray()[0];
    if (!row) return null;
    if ((row.expires as number) < t || (row.last_seen as number) < t - idleMs) {
      this.sql.exec(`DELETE FROM sessions WHERE token_hash=?`, tokenHash);
      return null;
    }
    this.sql.exec(`UPDATE sessions SET last_seen=? WHERE token_hash=?`, t, tokenHash);
    return (row.via as string) || 'passkey';
  }

  async deleteSession(tokenHash: string): Promise<void> {
    this.sql.exec(`DELETE FROM sessions WHERE token_hash=?`, tokenHash);
  }

  async listSessions(currentHash: string) {
    return this.sql
      .exec(`SELECT token_hash, created, expires, last_seen, ua, ip, via FROM sessions WHERE expires > ? ORDER BY last_seen DESC`, now())
      .toArray()
      .map((r) => ({
        id: (r.token_hash as string).slice(0, 12),
        current: r.token_hash === currentHash,
        created: r.created, lastSeen: r.last_seen, expires: r.expires, ua: r.ua, ip: r.ip, via: r.via,
      }));
  }

  async revokeOtherSessions(currentHash: string): Promise<number> {
    return this.sql.exec(`DELETE FROM sessions WHERE token_hash != ?`, currentHash).rowsWritten;
  }

  /* ---------------- recovery codes ---------------- */

  async setRecoveryCodes(hashes: string[]): Promise<void> {
    this.sql.exec(`DELETE FROM recovery`);
    for (const h of hashes) this.sql.exec(`INSERT INTO recovery (code_hash, used) VALUES (?, NULL)`, h);
  }

  async useRecoveryCode(hash: string): Promise<boolean> {
    const res = this.sql.exec(`UPDATE recovery SET used=? WHERE code_hash=? AND used IS NULL`, now(), hash);
    return res.rowsWritten > 0;
  }

  async recoveryRemaining(): Promise<number> {
    return this.sql.exec(`SELECT COUNT(*) AS n FROM recovery WHERE used IS NULL`).one().n as number;
  }

  /* ---------------- api keys ---------------- */

  async addApiKey(id: string, keyHash: string, name: string, scope: string): Promise<void> {
    this.sql.exec(`INSERT INTO api_keys (id, key_hash, name, scope, created) VALUES (?, ?, ?, ?, ?)`, id, keyHash, name, scope, now());
  }

  async checkApiKey(keyHash: string, scope: string): Promise<boolean> {
    const row = this.sql.exec(`SELECT id, scope FROM api_keys WHERE key_hash=?`, keyHash).toArray()[0];
    if (!row || row.scope !== scope) return false;
    this.sql.exec(`UPDATE api_keys SET last_used=? WHERE id=?`, now(), row.id);
    return true;
  }

  async listApiKeys() {
    return this.sql.exec(`SELECT id, name, scope, created, last_used FROM api_keys ORDER BY created`).toArray();
  }

  async deleteApiKey(id: string): Promise<boolean> {
    return this.sql.exec(`DELETE FROM api_keys WHERE id=?`, id).rowsWritten > 0;
  }

  /* ---------------- records (ciphertext only) ---------------- */

  async listRecords(kind: string): Promise<EncryptedRecord[]> {
    return this.sql
      .exec(`SELECT * FROM records WHERE kind=? ORDER BY updated DESC LIMIT 2000`, kind)
      .toArray()
      .map((r) => ({
        id: r.id as string, kind: r.kind as string, iv: r.iv as string, data: r.data as string,
        createdAt: r.created as number, updatedAt: r.updated as number,
      }));
  }

  async getRecord(id: string): Promise<EncryptedRecord | null> {
    const r = this.sql.exec(`SELECT * FROM records WHERE id=?`, id).toArray()[0];
    if (!r) return null;
    return { id: r.id as string, kind: r.kind as string, iv: r.iv as string, data: r.data as string, createdAt: r.created as number, updatedAt: r.updated as number };
  }

  async putRecord(id: string, kind: string, iv: string, data: string): Promise<void> {
    const t = now();
    this.sql.exec(
      `INSERT INTO records (id, kind, iv, data, created, updated) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET iv=excluded.iv, data=excluded.data, updated=excluded.updated`,
      id, kind, iv, data, t, t,
    );
  }

  async deleteRecord(id: string): Promise<boolean> {
    return this.sql.exec(`DELETE FROM records WHERE id=?`, id).rowsWritten > 0;
  }

  async countRecords(kind: string): Promise<number> {
    return this.sql.exec(`SELECT COUNT(*) AS n FROM records WHERE kind=?`, kind).one().n as number;
  }

  /* ---------------- audit ---------------- */

  async audit(event: string, ip: string, detail = ''): Promise<void> {
    this.sql.exec(`INSERT INTO audit (ts, event, ip, detail) VALUES (?, ?, ?, ?)`, now(), event, ip, detail.slice(0, 300));
    this.sql.exec(`DELETE FROM audit WHERE ts < ?`, now() - 180 * 24 * 3600_000);
  }

  async listAudit(limit = 50) {
    return this.sql.exec(`SELECT ts, event, ip, detail FROM audit ORDER BY ts DESC LIMIT ?`, limit).toArray();
  }
}
