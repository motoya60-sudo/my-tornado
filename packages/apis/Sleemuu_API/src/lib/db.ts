import type { Context } from 'hono';
import type { AppEnv } from './hono-types';

export async function getAffection(c: Context<AppEnv>, userId: string): Promise<number> {
  const row = await c.env.DB.prepare('SELECT value FROM affection WHERE user_id = ?').bind(userId).first<{ value: number }>();
  return row?.value ?? 90;
}

export async function upsertAffection(c: Context<AppEnv>, userId: string, delta?: number, setValue?: number): Promise<number> {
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


