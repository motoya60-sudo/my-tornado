import { Hono } from 'hono';
import type { AppEnv } from '../lib/hono-types';
import { authMiddleware } from '../middleware/auth';

export const todoCompletionsApp = new Hono<AppEnv>()
  .use('/*', authMiddleware)
  .post('/', async (c) => {
    const user = c.get('user');
    if (!user) return c.json({ code: 'UNAUTHORIZED', message: 'Unauthorized' }, 401);
    const body = await c.req.json().catch(() => ({} as any));
    const todo_id: string | undefined = body?.todo_id;
    const completed_at: string | undefined = body?.completed_at;
    if (!todo_id || !completed_at) return c.json({ code: 'BAD_REQUEST', message: 'todo_id and completed_at are required' }, 400);

    const id = crypto.randomUUID();
    await c.env.DB
      .prepare('INSERT INTO todo_completions (id, user_id, todo_id, completed_at, created_at) VALUES (?, ?, ?, ?, datetime("now"))')
      .bind(id, user.id, todo_id, completed_at)
      .run();
    return c.json({ message: 'TODO completion recorded.' }, 201);
  });


