/**
 * Storage + identity abstraction. In production this is Devvit's Redis and
 * request context; with FEED_LOCAL=1 it is an in-memory store and a fake
 * user, so the whole game can be exercised on a laptop without the Devvit
 * runtime.
 */

export const LOCAL = process.env.FEED_LOCAL === '1';

export interface KV {
  get(key: string): Promise<string | undefined>;
  set(key: string, value: string, opts?: { nx?: boolean; expiration?: Date }): Promise<string>;
  del(...keys: string[]): Promise<void>;
  hGet(key: string, field: string): Promise<string | undefined>;
  hSet(key: string, fieldValues: Record<string, string>): Promise<void>;
  hGetAll(key: string): Promise<Record<string, string>>;
  hDel(key: string, fields: string[]): Promise<void>;
}

class MemoryKV implements KV {
  strings = new Map<string, { value: string; expiresAt?: number }>();
  hashes = new Map<string, Map<string, string>>();

  async get(key: string): Promise<string | undefined> {
    const e = this.strings.get(key);
    if (!e) return undefined;
    if (e.expiresAt && Date.now() > e.expiresAt) {
      this.strings.delete(key);
      return undefined;
    }
    return e.value;
  }

  async set(key: string, value: string, opts?: { nx?: boolean; expiration?: Date }): Promise<string> {
    if (opts?.nx && (await this.get(key)) !== undefined) return '';
    this.strings.set(key, { value, expiresAt: opts?.expiration?.getTime() });
    return 'OK';
  }

  async del(...keys: string[]): Promise<void> {
    for (const k of keys) {
      this.strings.delete(k);
      this.hashes.delete(k);
    }
  }

  async hGet(key: string, field: string): Promise<string | undefined> {
    return this.hashes.get(key)?.get(field);
  }

  async hSet(key: string, fieldValues: Record<string, string>): Promise<void> {
    let h = this.hashes.get(key);
    if (!h) {
      h = new Map();
      this.hashes.set(key, h);
    }
    for (const [f, v] of Object.entries(fieldValues)) h.set(f, v);
  }

  async hGetAll(key: string): Promise<Record<string, string>> {
    const h = this.hashes.get(key);
    if (!h) return {};
    return Object.fromEntries(h.entries());
  }

  async hDel(key: string, fields: string[]): Promise<void> {
    const h = this.hashes.get(key);
    if (h) for (const f of fields) h.delete(f);
  }
}

class DevvitKV implements KV {
  private async redis() {
    const mod = await import('@devvit/web/server');
    return mod.redis;
  }

  async get(key: string) {
    return (await this.redis()).get(key);
  }
  async set(key: string, value: string, opts?: { nx?: boolean; expiration?: Date }) {
    return (await this.redis()).set(key, value, opts);
  }
  async del(...keys: string[]) {
    await (await this.redis()).del(...keys);
  }
  async hGet(key: string, field: string) {
    return (await this.redis()).hGet(key, field);
  }
  async hSet(key: string, fieldValues: Record<string, string>) {
    await (await this.redis()).hSet(key, fieldValues);
  }
  async hGetAll(key: string) {
    return (await this.redis()).hGetAll(key);
  }
  async hDel(key: string, fields: string[]) {
    await (await this.redis()).hDel(key, fields);
  }
}

export const kv: KV = LOCAL ? new MemoryKV() : new DevvitKV();

/**
 * The current requester's identity (undefined when logged out). In local mode
 * the user can be overridden per-request with an `x-local-user` header so
 * tests can simulate multiple voters.
 */
export async function identity(
  headers?: Record<string, string | string[] | undefined>
): Promise<{ userId?: string; username?: string }> {
  if (LOCAL) {
    const raw = headers?.['x-local-user'];
    const name = (Array.isArray(raw) ? raw[0] : raw) || 'demo_citizen';
    return { userId: `t2_local_${name}`, username: name };
  }
  const { context } = await import('@devvit/web/server');
  return { userId: context.userId, username: context.username };
}
