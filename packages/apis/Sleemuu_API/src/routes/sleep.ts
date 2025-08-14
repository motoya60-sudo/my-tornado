import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { addSleepRecord, getUserBySubject, listSleepRecords } from '../lib/db';
import type { AppEnv } from '../lib/hono-types';
import { sleepRecordSchema } from '../lib/schemas';
import { authMiddleware } from '../middleware/auth';

export const sleepApp = new Hono<AppEnv>()
  .use('/*', authMiddleware)
  .post('/records', zValidator('json', sleepRecordSchema), async (c) => {
    const sleepData = c.req.valid('json');
    const auth = c.get('auth');
    const user = auth?.sub ? await getUserBySubject(c, auth.sub) : null;
    if (!user) return c.json({ success: false, error: { code: 'USER_NOT_FOUND', message: 'User not found' } }, 404);
    const id = await addSleepRecord(c, user.id, sleepData);
    return c.json({ success: true, data: { message: 'Sleep record created', record: { id, ...sleepData } } }, 201);
  })
  .get('/records', async (c) => {
    const auth = c.get('auth');
    const user = auth?.sub ? await getUserBySubject(c, auth.sub) : null;
    if (!user) return c.json({ success: false, error: { code: 'USER_NOT_FOUND', message: 'User not found' } }, 404);
    const rows = await listSleepRecords(c, user.id);
    const records = rows.map((r) => ({ id: r.id, sleepAt: r.sleep_at, wakeupAt: r.wakeup_at }));
    return c.json({ success: true, data: records });
  })
  .get('/summary', (c) => {
    const summary = {
      averageSleepTime: '7h 30m',
      sleepScore: 85,
      cycleStability: 'good',
    };
    return c.json({ success: true, data: summary });
  });


