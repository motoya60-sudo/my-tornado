import { Hono } from 'hono';
import type { AppEnv } from '../lib/hono-types';
import { authMiddleware } from '../middleware/auth';

export const sleepRecordsApp = new Hono<AppEnv>()
  .use('/*', authMiddleware)
  .post('/', async (c) => {
    const user = c.get('user');
    if (!user) return c.json({ code: 'UNAUTHORIZED', message: 'Unauthorized' }, 401);
    const body = await c.req.json().catch(() => ({} as any));
    const startIntentAt: string | undefined = body?.start_intent_at;
    if (!startIntentAt) return c.json({ code: 'BAD_REQUEST', message: 'start_intent_at is required' }, 400);

    const id = crypto.randomUUID();
    await c.env.DB
      .prepare(
        'INSERT INTO sleep_records (id, user_id, start_intent_at, created_at, updated_at) VALUES (?, ?, ?, datetime("now"), datetime("now"))'
      )
      .bind(id, user.id, startIntentAt)
      .run();
    return c.json({ record_id: id }, 201);
  })
  .put('/:id', async (c) => {
    const user = c.get('user');
    if (!user) return c.json({ code: 'UNAUTHORIZED', message: 'Unauthorized' }, 401);
    const id = c.req.param('id');
    const current = await c.env.DB
      .prepare('SELECT id, user_id FROM sleep_records WHERE id = ?')
      .bind(id)
      .first<{ id: string; user_id: string }>();
    if (!current) return c.json({ code: 'NOT_FOUND', message: 'Record not found' }, 404);
    if (current.user_id !== user.id) return c.json({ code: 'FORBIDDEN', message: 'Forbidden' }, 403);

    const body = await c.req.json().catch(() => ({} as any));
    const phone_locked_at = body?.phone_locked_at ?? null;
    const phone_unlocked_at = body?.phone_unlocked_at ?? null;
    const end_intent_at = body?.end_intent_at ?? null;
    const health = body?.healthkit_data ?? null;

    // フィールド名を仕様書に合わせて修正
    await c.env.DB
      .prepare(
        'UPDATE sleep_records SET phone_locked_at = ?, phone_unlocked_at = ?, end_intent_at = ?, in_bed_start = ?, in_bed_end = ?, deep_sleep_minutes = ?, rem_sleep_minutes = ?, updated_at = datetime("now") WHERE id = ?'
      )
      .bind(
        phone_locked_at,
        phone_unlocked_at,
        end_intent_at,
        health?.in_bed_start ?? null,
        health?.in_bed_end ?? null,
        health?.deep_sleep_minutes ?? null,
        health?.rem_sleep_minutes ?? null,
        id
      )
      .run();

    return c.json({ message: 'Sleep record updated successfully.' });
  });


