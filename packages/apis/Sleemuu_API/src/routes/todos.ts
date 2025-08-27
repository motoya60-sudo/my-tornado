import { Hono } from 'hono';
import type { AppEnv } from '../lib/hono-types';
import { authMiddleware } from '../middleware/auth';

export const todosApp = new Hono<AppEnv>()
  .use('/*', authMiddleware)
  .get('/', async (c) => {
    const rows = await c.env.DB
      .prepare('SELECT id, title, estimated_time_minutes FROM todos ORDER BY sort_order ASC, title ASC')
      .all<{ results: Array<{ id: string; title: string; estimated_time_minutes: number | null }> }>();
    const list = (rows.results ?? []).map((r: { id: string; title: string; estimated_time_minutes: number | null }) => ({ id: r.id, title: r.title, estimated_time_minutes: r.estimated_time_minutes ?? null }));
    return c.json(list);
  });


