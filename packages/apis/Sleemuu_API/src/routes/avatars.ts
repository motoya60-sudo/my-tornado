import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { getAffection, getUserBySubject, upsertAffection } from '../lib/db';
import type { AppEnv } from '../lib/hono-types';
import { affectionUpdateSchema } from '../lib/schemas';
import { authMiddleware } from '../middleware/auth';

export const avatarsApp = new Hono<AppEnv>()
  .use('/*', authMiddleware)
  .get('/affection', async (c) => {
    const auth = c.get('auth');
    const user = auth?.sub ? await getUserBySubject(c, auth.sub) : null;
    if (!user) return c.json({ success: false, error: { code: 'USER_NOT_FOUND', message: 'User not found' } }, 404);
    const affection = await getAffection(c, user.id);
    return c.json({ success: true, data: { affection } });
  })
  .post('/affection', zValidator('json', affectionUpdateSchema), async (c) => {
    const body = c.req.valid('json');
    const auth = c.get('auth');
    const user = auth?.sub ? await getUserBySubject(c, auth.sub) : null;
    if (!user) return c.json({ success: false, error: { code: 'USER_NOT_FOUND', message: 'User not found' } }, 404);
    const newValue = await upsertAffection(c, user.id, body.delta, body.set);
    return c.json({ success: true, data: { affection: newValue } }, 200);
  });


