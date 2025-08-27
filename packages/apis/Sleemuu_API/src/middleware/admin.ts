import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../lib/hono-types';

export const adminMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const user = c.get('user');
  if (!user) return c.json({ code: 'UNAUTHORIZED', message: 'Unauthorized' }, 401);
  if (user.role !== 'admin') return c.json({ code: 'FORBIDDEN', message: 'Forbidden' }, 403);
  await next();
});


