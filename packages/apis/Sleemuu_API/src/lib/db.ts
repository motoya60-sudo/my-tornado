import type { AppEnv } from './hono-types';

export type User = {
  id: string; // internal UUID
  provider: 'apple' | 'email';
  external_id: string; // appleSub or email
  email: string | null;
  created_at: string;
  updated_at: string;
};

export type SleepRecord = {
  id: string;
  user_id: string;
  sleep_at: string;
  wakeup_at: string;
  quality: number | null;
  source: 'manual' | 'healthkit' | 'googlefit';
  created_at: string;
};

export type Affection = {
  user_id: string;
  value: number; // 0-100
  updated_at: string;
};

export async function getOrCreateUserByAppleSub(c: Hono.Context<AppEnv>, appleSub: string, email?: string | null): Promise<User> {
  const db = c.env.DB;
  const existing = await db.prepare('SELECT * FROM users WHERE provider = ? AND external_id = ?').bind('apple', appleSub).first<User>();
  if (existing) return existing;

  const userId = crypto.randomUUID();
  await db
    .prepare('INSERT INTO users (id, provider, external_id, email, created_at, updated_at) VALUES (?, ?, ?, ?, datetime("now"), datetime("now"))')
    .bind(userId, 'apple', appleSub, email ?? null)
    .run();
  const created = await db.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first<User>();
  if (!created) throw new Error('Failed to create user');
  return created;
}

export async function getUserBySubject(c: Hono.Context<AppEnv>, sub: string): Promise<User | null> {
  // sub: appleSub or email:xxx
  if (sub.startsWith('email:')) {
    const email = sub.slice('email:'.length);
    return (await c.env.DB.prepare('SELECT * FROM users WHERE provider = ? AND external_id = ?')
      .bind('email', email)
      .first<User>()) ?? null;
  }
  return (await c.env.DB.prepare('SELECT * FROM users WHERE provider = ? AND external_id = ?')
    .bind('apple', sub)
    .first<User>()) ?? null;
}

export async function upsertAffection(c: Hono.Context<AppEnv>, userId: string, delta?: number, setValue?: number): Promise<number> {
  const row = await c.env.DB.prepare('SELECT value FROM affection WHERE user_id = ?').bind(userId).first<{ value: number }>();
  let next = 90;
  if (row) next = row.value;
  if (typeof setValue === 'number') next = setValue;
  if (typeof delta === 'number') next = next + delta;
  next = Math.max(0, Math.min(100, next));

  if (row) {
    await c.env.DB.prepare('UPDATE affection SET value = ?, updated_at = datetime("now") WHERE user_id = ?').bind(next, userId).run();
  } else {
    await c.env.DB.prepare('INSERT INTO affection (user_id, value, updated_at) VALUES (?, ?, datetime("now"))').bind(userId, next).run();
  }
  return next;
}

export async function getAffection(c: Hono.Context<AppEnv>, userId: string): Promise<number> {
  const row = await c.env.DB.prepare('SELECT value FROM affection WHERE user_id = ?').bind(userId).first<{ value: number }>();
  return row?.value ?? 90;
}

export async function addSleepRecord(c: Hono.Context<AppEnv>, userId: string, data: { sleepAt: string; wakeupAt: string; quality?: number | null; source: 'manual' | 'healthkit' | 'googlefit' }): Promise<string> {
  const id = crypto.randomUUID();
  await c.env.DB.prepare(
    'INSERT INTO sleep_records (id, user_id, sleep_at, wakeup_at, quality, source, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime("now"))'
  )
    .bind(id, userId, data.sleepAt, data.wakeupAt, data.quality ?? null, data.source)
    .run();
  return id;
}

export async function listSleepRecords(c: Hono.Context<AppEnv>, userId: string): Promise<Array<Pick<SleepRecord, 'id' | 'sleep_at' | 'wakeup_at'>>> {
  const rows = await c.env.DB.prepare('SELECT id, sleep_at, wakeup_at FROM sleep_records WHERE user_id = ? ORDER BY created_at DESC LIMIT 100').bind(userId).all<{
    results: Array<Pick<SleepRecord, 'id' | 'sleep_at' | 'wakeup_at'>>;
  }>();
  return rows.results ?? [];
}


